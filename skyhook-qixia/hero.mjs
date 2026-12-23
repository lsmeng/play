// 主角:40 根骨由代码摆姿势(两段反算手脚 + 每个数值一根弹簧),披风、衣摆、腰巾跟着惯性走,绳子是一根真绳。
// 坐标:H = 只随主角平移的坐标,−Z 朝前、+X 朝右、脚底为 0。绕 X 正转 = 后仰。
import * as T from './vendor/three.webgpu.js'
import {texture,attribute,vec3,float,mix as mixn,normalMap,normalView,positionViewDirection,uniform,uv,sin,smoothstep} from './vendor/three.tsl.js'
import {clamp,mix,sweet} from './sim.mjs'
import {A} from './assets.mjs'
import {map} from './city.mjs'
import {Cloak} from './cloak.mjs'
const PI=Math.PI,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion,ease=x=>x*x*(3-2*x),ss=(a,b,x)=>ease(clamp((x-a)/(b-a),0,1))
const AX=V(1,0,0),AY=V(0,1,0),AZ=V(0,0,1),e0=new T.Euler,rx=a=>Q().setFromAxisAngle(AX,a),ry=a=>Q().setFromAxisAngle(AY,a),rz=a=>Q().setFromAxisAngle(AZ,a)
const eul=(x,y,z)=>Q().setFromEuler(e0.set(x,y,z,'YXZ'))
// ---------- 姿势:42 个数。手 = 相对肩(胸坐标),脚踝 = 相对髋关节(髋坐标) ----------
const F={hp:0,he:3,ce:6,hd:9,wL:12,wR:15,eL:18,eR:21,aL:24,aR:27,kL:30,kR:33,f:36,g:38,c:40},SZ=42
const base={hp:[0,.955,0],he:[0,0,0],ce:[0,0,0],hd:[0,0,0],wL:[-.12,-.48,-.06],wR:[.12,-.48,-.06],eL:[-.30,-.15,1],eR:[.30,-.15,1],aL:[-.03,-.82,.02],aR:[.03,-.82,.02],kL:[-.13,0,-1],kR:[.13,0,-1],f:[0,0],g:[0,0],c:[.25,.25]}
const make=o=>{const p=new Float32Array(SZ);for(const k in F)p.set(o[k]||base[k],F[k]);return p}
const lerp=(a,b,t,o=a)=>{for(let i=0;i<SZ;i++)o[i]=a[i]+(b[i]-a[i])*t;return o}
// 贴地的脚用朝向坐标给,换算到髋坐标
function plant(p,L,R){const q=eul(p[3],p[4],p[5]),iq=q.clone().invert();for(const [k,j,a] of [['aL',-1,L],['aR',1,R]]){const h=V(j*.096,-.04,0).applyQuaternion(q).add(V(p[0],p[1],p[2]));p.set(V(...a).sub(h).applyQuaternion(iq).toArray(),F[k])}return p}
const pose={
 idle:plant(make({hp:[.015,.945,.01],he:[.02,-.10,.02],ce:[.05,.16,-.03],hd:[-.02,.10,0],wL:[-.075,-.33,-.03],eL:[-1,-.05,.55],wR:[.17,-.46,-.02],f:[0,0],g:[1,1],c:[.7,.35]}),[-.16,.092,-.10],[.17,.092,.12]),
 rise:make({he:[-.30,0,0],ce:[-.06,.10,0],hd:[.22,0,0],wL:[-.42,.02,.10],wR:[.30,.20,-.30],aL:[-.10,-.62,.40],aR:[.10,-.40,-.34],f:[-.75,-.35]}),
 fall:make({he:[-.12,0,0],ce:[.10,-.06,0],hd:[-.12,0,0],wL:[-.43,.20,-.02],wR:[.43,.16,.02],aL:[-.15,-.70,-.10],aR:[.13,-.60,.26],f:[-.35,-.65]}),
 glide:make({hp:[0,1.02,0],he:[-1.36,0,0],ce:[.14,0,0],hd:[.92,0,0],wL:[-.50,.06,-.02],wR:[.50,.06,-.02],eL:[-.1,-1,.35],eR:[.1,-1,.35],aL:[-.05,-.80,.10],aR:[.06,-.77,.20],f:[-.85,-.85],c:[.55,.55]}),
 dash:make({hp:[0,1.02,0],he:[-1.24,0,0],ce:[.06,0,0],hd:[.85,0,0],wL:[-.20,-.44,.18],wR:[.20,-.44,.18],aL:[-.05,-.81,.12],aR:[.06,-.66,.30],f:[-.9,-.9],c:[1,1]}),
 sw0:make({ce:[.20,-.22,.04],hd:[.10,.10,0],wL:[-.02,.16,-.46],aL:[-.11,-.66,.38],aR:[.10,-.76,.20],f:[-.8,-.8],c:[.45,1]}),
 sw1:make({ce:[-.05,-.12,.06],hd:[.02,.05,0],wL:[-.42,-.16,.10],aL:[-.12,-.70,.10],aR:[.10,-.46,-.26],f:[-.6,-.3],c:[.3,1]}),
 sw2:make({ce:[-.42,-.06,.06],hd:[-.12,0,0],wL:[-.40,.08,.24],aL:[-.10,-.60,-.50],aR:[.09,-.50,-.62],f:[-.45,-.45],c:[.2,1]}),
 tuck:make({ce:[-.78,0,0],hd:[-.42,0,0],wL:[.02,-.34,-.38],wR:[-.02,-.34,-.38],eL:[-1,-.2,.5],eR:[1,-.2,.5],aL:[-.10,-.38,-.24],aR:[.10,-.36,-.26],kL:[-.25,.4,-1],kR:[.25,.4,-1],f:[-.5,-.5],c:[.8,.8]}),
 curl:make({he:[.10,0,0],ce:[-.30,.10,0],hd:[-.10,0,0],wL:[-.40,-.05,-.10],wR:[.34,.28,-.18],aL:[-.12,-.52,-.18],aR:[.10,-.44,-.34],f:[-.5,-.4],c:[.3,.4]}),
 land:plant(make({hp:[0,.60,.02],he:[-.42,.12,0],ce:[-.34,-.18,.10],hd:[.62,.05,0],wL:[-.40,-.02,.28],wR:[.10,-.50,-.12],f:[0,-.55],g:[1,1],c:[.25,.2]}),[-.15,.10,-.36],[.17,.17,.46])
}
// 跑:一条腿一圈的踝位置、抬高、脚面角
const PH=[0,.1,.2,.32,.45,.6,.75,.88],TZ=[-.42,0,.46,.62,.38,-.02,-.40,-.56],TY=[.10,.09,.17,.50,.66,.58,.50,.30],TF=[.1,0,-.7,-1,-.6,-.2,0,.1]
function cyc(t,a){a-=Math.floor(a);const n=8;let i=7;while(i&&PH[i]>a)i--;const x=k=>PH[(k+n)%n]+Math.floor(k/n),y=k=>t[(k+n)%n],h=x(i+1)-x(i),s=(a-x(i))/h,m=k=>(y(k+1)-y(k-1))/(x(k+1)-x(k-1))*h,s2=s*s,s3=s2*s;return (2*s3-3*s2+1)*y(i)+(s3-2*s2+s)*m(i)+(3*s2-2*s3)*y(i+1)+(s3-s2)*m(i+1)}
function run(a,v,o){
 const L=Math.cos(2*PI*(a-.38)),fast=clamp((v-9)/16,0,1),hy=.880-.05*Math.cos(4*PI*(a-.1))
 o.set(make({hp:[0,hy,0],he:[-.20-.16*fast,.12*L,.05*Math.sin(2*PI*(a+.1))],ce:[-.10-.10*fast,-.34*L,-.04*Math.sin(2*PI*(a+.1))],hd:[.26+.2*fast,.18*L,0],
  wL:[mix(-.12,.05,(1+L)/2),mix(-.38,-.16,(1+L)/2),mix(.24,-.36,(1+L)/2)],wR:[mix(.12,-.05,(1-L)/2),mix(-.38,-.16,(1-L)/2),mix(.24,-.36,(1-L)/2)],
  f:[cyc(TF,a),cyc(TF,a+.5)],g:[1,1],c:[.8,.8]}))
 return plant(o,[-.075,cyc(TY,a),cyc(TZ,a)],[.075,cyc(TY,a+.5),cyc(TZ,a+.5)])
}
// ---------- 反算 ----------
const M4=new T.Matrix4,bx=V(),bz=V()
const basis=(d,ax,o)=>{bx.copy(ax).addScaledVector(d,-ax.dot(d)).normalize();bz.crossVectors(bx,d);M4.makeBasis(bx,d,bz);return o.setFromRotationMatrix(M4)}
const T1=V(),T2=V(),T3=V(),T4=V(),T5=V(),TQ=Q()
function limb(S,E,pole,a,b,rA,rB,qA,qB,mid){ // S 根,E 目标;写 qA、qB(整体旋转)和 mid(肘/膝)
 T1.subVectors(E,S);let L=T1.length();T1.divideScalar(L||1);L=clamp(L,Math.abs(a-b)+.03,(a+b)*.998)
 T2.copy(pole).addScaledVector(T1,-pole.dot(T1));if(T2.lengthSq()<1e-6)T2.set(1,0,0);T2.normalize();T3.crossVectors(T1,T2).normalize()
 const c=(a*a+L*L-b*b)/(2*a*L),s=Math.sqrt(Math.max(0,1-c*c));mid.copy(S).addScaledVector(T1,a*c).addScaledVector(T2,a*s)
 T4.subVectors(mid,S).normalize();T5.copy(S).addScaledVector(T1,L).sub(mid).normalize()
 basis(T4,T3,qA).multiply(rA);basis(T5,T3,qB).multiply(rB)
}
export function actor(root,ghost=false){
 const bones=A.meta.hero.bones,N=bones.length,id=Object.fromEntries(bones.map((b,i)=>[b[0],i])),par=bones.map(b=>b[1]),rest=bones.map(b=>V(...b[2])),off=rest.map((r,i)=>par[i]<0?r.clone():r.clone().sub(rest[par[i]]))
 const GQ=bones.map(Q),GP=rest.map(r=>r.clone()),I=id
 const restBasis=(i,j,pole)=>{const d=rest[j].clone().sub(rest[i]).normalize(),ax=V().crossVectors(d,pole).normalize();return basis(d,ax,Q()).invert()}
 const arm=['L','R'].map(s=>({s,j:s==='L'?-1:1,cl:I['clav'+s],a:I['arm'+s],b:I['fore'+s],h:I['hand'+s],f:I['fing'+s],t:I['tips'+s],th:I['thumb'+s],la:rest[I['fore'+s]].distanceTo(rest[I['arm'+s]]),lb:rest[I['hand'+s]].distanceTo(rest[I['fore'+s]]),ra:restBasis(I['arm'+s],I['fore'+s],AZ),rb:restBasis(I['fore'+s],I['hand'+s],AZ)}))
 const K=V(0,0,-1),leg=['L','R'].map(s=>({s,j:s==='L'?-1:1,a:I['thigh'+s],b:I['shin'+s],h:I['foot'+s],t:I['toe'+s],la:rest[I['shin'+s]].distanceTo(rest[I['thigh'+s]]),lb:rest[I['foot'+s]].distanceTo(rest[I['shin'+s]]),ra:restBasis(I['thigh'+s],I['shin'+s],K),rb:restBasis(I['shin'+s],I['foot'+s],K)}))
 // 小件:单摆粒子。[骨,长度,回弹,最大偏角,跟哪条腿]
 const chain=[['tail1',.10,9,1.2],['tail2',.20,3,1.9],['skF',.34,16,1.5,'f'],['skB',.34,14,1.2,'b'],['skR',.34,16,1.0,'r'],['skL',.34,16,1.0,'l'],['sashA1',.17,9,1.5,'f'],['sashA2',.22,3,2],['sashB1',.14,9,1.5,'f'],['sashB2',.24,3,2],['coil',.26,12,.7],['tubeB',.24,26,.35]].map(([n,len,k,lim,leg])=>{
  const b=I[n],kid=par.findIndex(p=>p===b),d=kid>0?rest[kid].clone().sub(rest[b]).normalize():n==='tail2'?V(0,-.75,.55).normalize():n[0]==='s'&&n[1]==='k'?V(rest[b].x*.5,-1,(rest[b].z||0)*.6).normalize():V(0,-1,0);return {b,p:par[b],d,len,k,lim,leg,tip:rest[b].clone().addScaledVector(d,len),old:V()}})
 const skel=new T.Skeleton(bones.map(()=>{const b=new T.Bone;b.matrixAutoUpdate=b.matrixWorldAutoUpdate=false;return b}),rest.map(r=>new T.Matrix4().makeTranslation(-r.x,-r.y,-r.z)))
 let m
 if(ghost)m=new T.MeshBasicMaterial({color:0x77fff5,transparent:true,opacity:.295,depthWrite:false})
 else{
  m=new T.MeshStandardNodeMaterial({metalness:0});const c=texture(A.tex.hero_c),k=texture(A.tex.hero_m),v=attribute('col','vec4'),oc=v.r.mul(k.r)
  const edge=float(1).sub(normalView.dot(positionViewDirection).clamp(0,1)).pow(3.2)
  m.colorNode=c.rgb.mul(mixn(.35,1,oc)).mul(vec3(1.06,1.0,.93)).mul(edge.mul(.9).add(1));m.roughnessNode=k.g.clamp(.3,1);m.normalNode=normalMap(texture(A.tex.hero_n));m.aoNode=oc
 }
 const hero=new T.Group;root.add(hero)
 const body=new T.SkinnedMesh(A.geo['hero@0'],m);body.bindMode=T.DetachedBindMode;body.bind(skel,new T.Matrix4);body.frustumCulled=false;body.castShadow=body.receiveShadow=!ghost;hero.add(body)
 const cloak=new Cloak(hero,ghost,map('silk')),caps=Array.from({length:11},()=>new Float32Array(7))
 // 绳:28 段 6 边,绞纹在着色器里画
 const RN=28,RS=6,cord=(()=>{
  const n=(RN+1)*(RS+1),g=new T.BufferGeometry,u=new Float32Array(n*2),ix=[];for(let i=0;i<=RN;i++)for(let k=0;k<=RS;k++){const q=i*(RS+1)+k;u[q*2]=k/RS;u[q*2+1]=i/RN;if(i<RN&&k<RS)ix.push(q,q+1,q+RS+1,q+1,q+RS+2,q+RS+1)}
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setIndex(ix)
  const len=uniform(10),gold=uniform(0),mm=new T.MeshStandardNodeMaterial({roughness:.8}),tw=sin(uv().x.mul(2*PI*2).add(uv().y.mul(len).mul(26))).mul(.5).add(.5)
  const col=mixn(vec3(.62,.47,.27),vec3(1,.62,.10),gold);mm.colorNode=col.mul(mixn(.45,1.1,tw));mm.emissiveNode=mixn(vec3(.26,.20,.11),vec3(.95,.60,.07),gold).mul(mixn(.5,1,tw))
  const o=new T.Mesh(g,mm);o.frustumCulled=false;o.visible=false;o.castShadow=true;if(!ghost)root.add(o);return Object.assign(o,{len,gold})})()
 const P=make({}),vel=new Float32Array(SZ),goal=make({}),R=make({}),O=make({}),wrist=[V(),V()],hold=V(0,1.9,-.3)
 let air=0,pull=0,glide=0,phase=0,still=0,cast=0,lastA,bank=0,yaw=0,oldRoute,previous=0,dye=-1,U=V(),push=V(),wind=[0,0,0],stamp=0,hatP=0,hatV=0
 const set=(i,q)=>{GQ[i].copy(q);if(par[i]>=0)GP[i].copy(off[i]).applyQuaternion(GQ[par[i]]).add(GP[par[i]])}
 return Object.assign(function(p,dt,fabric=0,calm=false,intro=false){
  if(!ghost&&dye!==fabric){dye=fabric;cloak.color(map('silk'+(dye||'')))}
  const t=p.t,a=p.anchor,cut=p.route!==oldRoute||t<previous||t-previous>.15;previous=t;oldRoute=p.route
  dt=clamp(dt||1/60,1/240,1/24);const ex=r=>cut?1:1-Math.exp(-r*dt)
  // 惯性:速度突变的反方向推布和小件
  const now=V(p.u,p.w,-p.v);if(intro)now.set(0,0,-2.2);push.copy(now).sub(U).divideScalar(-dt).clampLength(0,cut?0:46).multiplyScalar(.45);push.y*=.35;U.copy(now)
  const sp=now.length()||1,eff=19*(1-Math.exp(-sp/15))/sp;wind=[-now.x*eff+(intro?.5*Math.sin(t*.7):0),-now.y*eff,-now.z*eff]
  const tilt=clamp(p.u/19,-1,1),roll=p.roll&&!calm,f=a?1:clamp((t-(p.released??-9))/.47,0,1)
  air=mix(air,p.ground?0:1,ex(16));glide=mix(glide,p.glide?1:0,ex(p.glide?22:6));pull=mix(pull,a?1:0,ex(a?24:15));still=mix(still,intro?1:0,ex(8))
  const im=clamp((t-(p.stamp??-9))/.42,0,1),land=im<1?Math.min(1,im*7)*(1-ease(clamp((im-.18)/.82,0,1)))*(1-.7*pull)*clamp(1-still,0,1):0
  // --- 目标姿势(空中的都过弹簧,跑步直接叠上去) ---
  const hips=GP[0].lengthSq()?GP[2]:rest[2],d=a?V(a.x-p.x,a.y-p.y,-(a.s-p.s)).sub(hips):V(0,1,0),dl=d.length()||1
  lerp(pose.fall,pose.rise,ss(-7,7,p.w),goal)
  goal[F.wL+1]+=.05*Math.sin(t*7.3);goal[F.wR+1]+=.05*Math.sin(t*7.3+2.2);goal[F.aL+2]+=.07*Math.sin(t*5.2);goal[F.aR+2]-=.07*Math.sin(t*5.2)
  if(p.glide){lerp(goal,pose.glide,1);goal[4]=0;goal[3]+=clamp(-p.w*.02,-.2,.3);goal[F.aL+2]+=.03*Math.sin(t*6);goal[F.aR+2]-=.03*Math.sin(t*6)}
  if(p.dash>0)lerp(goal,pose.dash,1)
  if(a){
   const q=(p.s-a.s)/13;lerp(pose.sw0,pose.sw1,ss(-1.25,-.12,q),goal);lerp(goal,pose.sw2,ss(-.02,.68,q))
   goal[3]-=.80*Math.atan2(-d.z,Math.max(d.y,3))*(q>0?1:.92);goal[5]+=-.62*Math.atan2(d.x,Math.hypot(d.y,d.z))+.24
  }else if(f<1){const w=Math.sin(Math.min(1,f*1.12)*PI);lerp(goal,roll?pose.tuck:pose.curl,(roll?1:p.glide?.15:.8)*ss(0,.6,w));if(roll)goal[3]*=.2}
  if(p.wait>0){goal[3]-=.5;goal[F.aL+2]+=.2*Math.sin(t*16);goal[F.wL+1]+=.2*Math.sin(t*19);goal[F.wR+1]-=.2*Math.sin(t*17)}
  const om=a?21:roll&&f<1?30:19,z=.66,sub=Math.ceil(dt/.009);for(let i=0;i<SZ;i++){if(cut){P[i]=goal[i];vel[i]=0;continue}const h=dt/sub;for(let s=0;s<sub;s++){vel[i]+=(om*om*(goal[i]-P[i])-2*z*om*vel[i])*h;P[i]+=vel[i]*h}}
  phase+=intro?0:p.v*dt/clamp(p.v/2.35,3.4,9);if(cut)phase=.05
  if(air<.999||cut){run(phase,p.v,R);if(still>.001){lerp(R,pose.idle,still);R[F.ce]+=.015*Math.sin(t*1.7)*still;R[F.hd+1]+=.10*Math.sin(t*.31)*still}lerp(R,P,air,O)}else O.set(P)
  if(land>.001)lerp(O,pose.land,land)
  // --- 身体朝向 ---
  const sign=p.turn||1;yaw=mix(yaw,-tilt*.50*(1-still)-(a?clamp(d.x*.03,-.3,.3):0),ex(11));bank=mix(bank,-tilt*(.40+.25*glide)*(1-.6*pull)*(1-still)*mix(.35,1,air),ex(9))
  const flip=roll&&!a&&f<1?2*PI*(f*f*f*(f*(f*6-15)+10)*.35+f*.65):0,cy=1.02*air,C=V(0,cy,0)
  const qB=ry(yaw+(flip?sign*.35*Math.sin(f*PI):0)).multiply(rz(bank+(flip?sign*.30*Math.sin(f*PI):0))).multiply(rx(flip))
  const at=i=>V(O[i],O[i+1],O[i+2])
  GP[0].copy(at(0)).sub(C).applyQuaternion(qB).add(C);GQ[0].copy(qB).multiply(eul(O[3],O[4],O[5]))
  if(!p.ground&&!a){GP[0].y+=.03*Math.sin(t*2)*(1-flip/7)}
  set(1,TQ.copy(GQ[0]).multiply(eul(O[6]*.45,O[7]*.45,O[8]*.45)));set(2,TQ.copy(GQ[1]).multiply(eul(O[6]*.55,O[7]*.55,O[8]*.55)))
  // 头:尽量看前方,不超过脖子能转的角度
  const look=ry(yaw*.6).multiply(rx(a?.16:p.glide?.02:clamp(p.w*.012,-.28,.22))),own=GQ[2].clone().multiply(eul(O[9],O[10],O[11]));let hq=own.clone()
  if(!flip&&!still){const an=GQ[2].angleTo(look),w=.8*(an>1.05?1.05/an:1);hq=GQ[2].clone().slerp(look,w).slerp(own,.25)}
  set(3,TQ.copy(GQ[2]).slerp(hq,.42));set(4,hq)
  const hv=(push.y*.004+push.z*.003)-hatP*150-hatV*14;hatV=cut?0:hatV+hv*dt*60*.35;hatP=cut?0:clamp(hatP+hatV*dt,-.12,.12);set(5,TQ.copy(hq).multiply(rx(hatP)))
  // --- 手 ---
  const elb=V(),qa=Q(),qb=Q()
  for(const r of arm){
   const k=r.s==='L'?0:1,W=at(k?F.wR:F.wL),E=at(k?F.eR:F.eL),up=clamp((W.y+.10)*.75,0,.42)+(k?.12*pull:0)
   set(r.cl,TQ.copy(GQ[2]).multiply(rz(r.j*up)).multiply(ry(clamp(W.z*.5,-.25,.2)*r.j)));set(r.a,GQ[r.cl]);const S=GP[r.a]
   W.applyQuaternion(GQ[2]);E.applyQuaternion(GQ[2])
   if(k&&pull>.001){ // 右手顺着绳抓,手腕绕开帽檐
    if(a)hold.set(a.x-p.x,a.y-p.y,-(a.s-p.s));const g=hold.clone().sub(S).normalize(),qi=GQ[4].clone().invert();g.applyQuaternion(qi);const flat=Math.hypot(g.x,g.z);if(g.y>.35){const need=.66;if(g.x<need){g.x=need;const s=Math.sqrt(Math.max(.05,1-need*need))/Math.hypot(g.y,g.z);g.y*=s;g.z*=s}}g.applyQuaternion(GQ[4]).multiplyScalar(.515)
    W.lerp(g,pull);E.lerp(V(.55,-.75,.35).applyQuaternion(GQ[2]),pull)
   }
   const tgt=W.add(S);limb(S,tgt,E,r.la,r.lb,r.ra,r.rb,qa,qb,elb);set(r.a,qa);set(r.b,qb)
   const g=mix(O[F.c+k],k?1:O[F.c+k],k?pull:0);set(r.h,TQ.copy(qb).multiply(rx(-.12)));set(r.f,TQ.copy(GQ[r.h]).multiply(rz(-r.j*(.15+1.15*g))));set(r.t,TQ.copy(GQ[r.f]).multiply(rz(-r.j*(.10+1.25*g))));set(r.th,TQ.copy(GQ[r.h]).multiply(rz(-r.j*.55*g)))
   wrist[k].copy(GP[r.h]).lerp(GP[r.f],.55)
  }
  // --- 腿 ---
  const lift=[0,0],flat=ry(yaw)
  for(const r of leg){
   const k=r.s==='L'?0:1;set(r.a,GQ[0]);const S=GP[r.a],W=at(k?F.aR:F.aL).applyQuaternion(GQ[0]).add(S),E=at(k?F.kR:F.kL).applyQuaternion(GQ[0])
   if(p.ground&&W.y<.092)W.y=.092
   limb(S,W,E,r.la,r.lb,r.ra,r.rb,qa,qb,elb);set(r.a,qa);set(r.b,qb)
   const g=O[F.g+k]*(1-air),fa=O[F.f+k];set(r.h,TQ.copy(qb).multiply(rx(fa)).slerp(flat.clone().multiply(ry(-r.j*.10)).multiply(rx(fa)),g));set(r.t,TQ.copy(GQ[r.h]).multiply(rx(g*clamp(-fa*.8,0,.7))))
   const dn=V(0,-1,0).applyQuaternion(qa).applyQuaternion(GQ[0].clone().invert());lift[k]=Math.atan2(-dn.z,-dn.y)
  }
  // --- 小件 ---
  const h=dt/2,wx=wind[0]*.8,wy=wind[1]*.8,wz=wind[2]*.8
  for(const c of chain){
   const q=GQ[c.p],D=c.d.clone();set(c.b,q);const B=GP[c.b]
   if(c.leg){const l=c.leg==='f'?Math.max(lift[0],lift[1])*.80:c.leg==='b'?Math.min(lift[0],lift[1])*.75:(c.leg==='l'?lift[0]:lift[1])*.45;D.applyQuaternion(rx(c.leg==='b'?Math.min(0,l)+.05:c.leg==='f'?Math.max(0,l):l))}
   D.applyQuaternion(q)
   for(let s=0;s<2;s++){
    if(cut){c.tip.copy(B).addScaledVector(D,c.len);c.old.copy(c.tip);break}
    const x=c.tip,v0=(x.x-c.old.x)/h,v1=(x.y-c.old.y)/h,v2=(x.z-c.old.z)/h,fl=1.5*Math.sin(t*17+c.b*1.9)*Math.min(1,sp/12),dr=3.2;c.old.copy(x)
    x.x+=v0*h*.96+((wx-v0)*dr+push.x+fl*6)*h*h;x.y+=v1*h*.96+((wy-v1)*dr-8+push.y+fl*3)*h*h;x.z+=v2*h*.96+((wz-v2)*dr+push.z)*h*h
    x.lerp(T1.copy(B).addScaledVector(D,c.len),1-Math.exp(-c.k*h));T1.copy(x).sub(B).normalize();const an=T1.angleTo(D);if(an>c.lim)T1.lerp(D,1-c.lim/an).normalize();x.copy(B).addScaledVector(T1,c.len)
   }
   T1.copy(c.tip).sub(B).normalize();set(c.b,Q().setFromUnitVectors(D,T1).multiply(q))
  }
  for(let i=0;i<N;i++)skel.bones[i].matrixWorld.compose(GP[i],GQ[i],T5.set(1,1,1))
  hero.position.set(p.x,p.y,-p.s)
  // --- 披风 ---
  const cap=(i,A_,B_,r,oy=0)=>{const c=caps[i];c[0]=A_.x;c[1]=A_.y+oy;c[2]=A_.z;c[3]=B_.x;c[4]=B_.y+oy;c[5]=B_.z;c[6]=r}
  cap(0,GP[0],GP[2],.158);cap(1,GP[2],GP[3],.150);cap(2,GP[arm[0].a],GP[arm[1].a],.092);arm.forEach((r,k)=>{cap(3+k,GP[r.a],GP[r.b],.074)});leg.forEach((r,k)=>{cap(5+k,GP[r.a],GP[r.b],.112);cap(7+k,GP[r.b],GP[r.h],.082)});cap(9,GP[1],GP[0],.172);T4.set(0,.14,0).applyQuaternion(GQ[5]).add(GP[5]);cap(10,T4,GP[5],.30)
  const qc=GQ[2],pc=GP[2],rc=rest[2],bk=V(0,0,1).applyQuaternion(TQ.copy(GQ[0]).slerp(qc,.6)),bu=V(0,1,0).applyQuaternion(TQ)
  const w3=glide*(1-pull)*(flip?ss(.5,.9,f):1),ax=V().subVectors(GP[arm[1].h],GP[arm[0].h]).normalize(),wb=V(0,0,1).lerp(bk,.35);wb.addScaledVector(ax,-wb.dot(ax)).normalize();const wu=V().crossVectors(wb,ax)
  const lift_=Math.min(wind[1],Math.hypot(wind[0],wind[2])*.15+.5) // 下坠时披风往后飘,不翻过头顶
  cloak.step(dt,(i,x,y,z,out)=>{
   T1.set(x,y,z);const w=clamp((Math.abs(x)-.07)/.13,0,1)*.75;T2.copy(T1).sub(rc).applyQuaternion(qc).add(pc)
   if(w>0){const c=x<0?arm[0].cl:arm[1].cl;T3.copy(T1).sub(rest[c]).applyQuaternion(GQ[c]).add(GP[c]);T2.lerp(T3,w)}
   out[i*3]=T2.x;out[i*3+1]=T2.y;out[i*3+2]=T2.z
  },caps,[wind[0],lift_,wind[2]],[push.x,push.y,push.z],{w:w3,ax:ax.toArray(),bk:wb.toArray(),up:wu.toArray(),c:[pc.x,pc.y,pc.z]},cut,calm,[bk.x,bk.y,bk.z,pc.x,pc.y,pc.z,bu.x,bu.y,bu.z])
  if(ghost)return
  // --- 绳 ---
  cord.visible=!!a
  if(a){
   cast=a.i===lastA?cast+dt:0
   const S=wrist[1].clone().add(hero.position),E=V(a.x,a.y,-a.s),g=clamp((cast+.025)*16,0,1),dist=S.distanceTo(E),slack=Math.max(0,p.len-dist),gold=sweet(p)?1:0,pos=cord.geometry.attributes.position,nor=cord.geometry.attributes.normal
   E.lerpVectors(S,E,g);const dir=E.clone().sub(S).normalize(),s1=V().crossVectors(dir,Math.abs(dir.y)>.9?AZ:AY).normalize(),s2=V().crossVectors(s1,dir),rad=gold?.030:.024,sagM=Math.min(3,slack*.43+.10+(1-g)*1.2)
   for(let i=0;i<=RN;i++){const u=i/RN,sag=Math.sin(u*PI)*sagM,wob=sag*.18*Math.cos(u*6+t*9);for(let k=0;k<=RS;k++){const an=k/RS*2*PI,c=Math.cos(an),s=Math.sin(an),q=i*(RS+1)+k,n0=s1.x*c+s2.x*s,n1=s1.y*c+s2.y*s,n2=s1.z*c+s2.z*s;pos.setXYZ(q,mix(S.x,E.x,u)+n0*rad+wob,mix(S.y,E.y,u)+n1*rad-sag,mix(S.z,E.z,u)+n2*rad);nor.setXYZ(q,n0,n1,n2)}}
   pos.needsUpdate=nor.needsUpdate=true;cord.len.value=dist;cord.gold.value=mix(cord.gold.value,gold,.5)
  }
  lastA=a?.i
 },{hero,body,cloak,cord,GP,GQ,O,id:I})
}
