// 滑雪者的动作。每个部位都是一根弹簧:先动雪板,再动胯,最后动肩和手,重心跟着速度、坡面和离心力走。
// 这里只算姿势,不碰滑行规则。坐标都在「腰」这一层:原点在雪板上方 0.84 米,-z 朝前,+x 朝右
import {clamp,lerp} from './physics-m26.mjs'
const BASE=.84,{sin,cos,abs,sign,min,max,atan2,exp,PI}=Math
const ease=t=>{t=clamp(t);return t*t*(3-2*t)}
// 摔倒:时刻, 前翻, 转身, 侧倒, 腰高, 手脚甩开
const FALL=[[0,0,0,0,.84,0],[.13,-.75,.12,.2,.76,.6],[.32,-2.7,.45,.42,.62,1],[.54,-5,.95,.8,.45,1],[.72,-5.95,1.25,1.14,.3,.5],[.94,-6.12,1.3,1.2,.27,.2],[1.16,-6.05,.72,.6,.5,.05],[1.36,-6.5,.2,.1,.72,0],[1.62,-6.2832,0,0,.84,0]]
function track(t,keys){
 let i=keys.findIndex(k=>k[0]>=t);if(i<0)return keys.at(-1);if(!i)return keys[0]
 let a=keys[i-1],b=keys[i],f=(t-a[0])/(b[0]-a[0]);f=f*.45+ease(f)*.55
 return a.map((v,j)=>lerp(v,b[j],f))
}
const LYING=FALL.slice(0,6).concat([[1.5,-6.05,1.32,1.12,.29,.05],[2.3,-5.93,1.3,1.02,.31,0]])
// 抓板:短跳一上去就抓;长跳晚一点抓,最多大半秒就松开
const held=S=>{let a=clamp(S.hang*.5-.4,.16,.55),b=Math.min(S.hang*.62,a+.75);return ease((S.air-a)/.2)*ease((b-S.air)/.22)}
export function skier(ghost=false){
 let S=null
 const fresh=()=>({t:-1,x:{},v:{},y:null,vref:0,hv:0,h:0,air:0,hang:0,fall:-1,bump:9,bumps:0,falls:0,plant:[9,9],side:1,grab:0,last:0,acc:0,v0:null,jumps:0,out:{}})
 function spring(k,to,w,z,dt){
  let x=S.x[k],v=S.v[k]||0
  if(x===undefined){S.x[k]=to;S.v[k]=0;return to}
  v+=(-w*w*(x-to)-2*z*w*v)*dt;x+=v*dt;S.x[k]=x;S.v[k]=v;return x
 }
 const kick=(k,v)=>{S.v[k]=(S.v[k]||0)+v}
 // q: x d h v vx lean rot m t phase 等,和 p 一样;now 是连着走的时间
 return function(p,now,menu){
  let {x,d,h,m,vx,v,lean,rot}=p
  if(!S||now<S.t-1e-6||now>S.t+.4){S=fresh();S.t=now-1;S.bumps=p.bumps||0;S.falls=p.falls||0;S.fresh=true}
  const span=now-S.t,n=S.fresh?60:Math.ceil(span*120-1e-6),dt=n?span/n:0;S.t=now
  const heading=atan2(vx,v),floor=m.ground(x,d),slope=atan2(m.ground(x+vx/v*.65,d+.65)-m.ground(x-vx/v*.65,d-.65),1.3)
  const yr=floor+h,down=!ghost&&p.down>0,over=!ghost&&!['run','win','incomplete'].includes(p.phase),won=!ghost&&(p.phase==='win'||p.phase==='incomplete')
  let vy=S.y===null||!span||S.fresh?-m.s*v:(yr-S.y)/span,hv=S.fresh||!span?0:(h-S.h)/span
  if(S.fresh||S.y===null)S.vref=vy
  if(span&&!S.fresh){let a=clamp((v-S.v0)/span,-40,30);S.acc+=(a-S.acc)*min(1,span*6)}
  S.v0=v
  const flying=h>.02&&!down&&!over
  // 落地、起跳、撞、摔:给弹簧一脚
  if(flying&&!S.air){S.air=1e-4;S.hang=.4;S.grab=0;kick('H',1.7)}
  if(flying&&S.air<.14){S.hang=max(S.hang,S.air+left({hv},h));if(S.air>.07&&S.hang>.95)S.grab=S.side>0?1:-1}
  if(!flying&&S.air){
   let hit=clamp(-S.hv,1.5,16);S.air=0
   if(!down&&!over){kick('H',-1.5-.3*hit);kick('bend',1.5+.3*hit);for(let s of [-1,1]){kick('hy'+s,-1.2-.17*hit);kick('hx'+s,s*.9)};S.vref=vy}
  }
  if(!ghost&&(p.bumps||0)>S.bumps){let g=p.slip?.dir||1;S.bump=0;S.bumpSide=g;kick('tilt',g*5.5);kick('H',-2.4);kick('twist',-g*7);for(let s of [-1,1]){kick('hy'+s,3.4);kick('hx'+s,g*2+s*2)}}
  S.bumps=p.bumps||0
  if(!ghost&&(down&&S.fall<0||over&&S.fall<0)){S.fall=over&&rot>.7?.45:0;S.spun=rot;S.side=p.hit?.dir||S.side}
  if(!down&&!over&&S.fall>1.62)S.fall=-1
  if(ghost)S.fall=-1
  const fast=clamp((v-11)/34),pushed=!menu&&p.t<1.7&&!down&&!over&&!won?1:0
  for(let i=0;i<n;i++){
   if(S.air)S.air+=dt
   if(S.fall>=0)S.fall+=dt
   S.bump+=dt;S.plant[0]+=dt;S.plant[1]+=dt
   // 雪板先切、胯跟上、肩最后
   const to=menu?0:lean*(won||down||over?0:1),was=S.x.edge||0
   const edge=spring('edge',to*(.5+.42*fast),17,.82,dt),de=S.v.edge||0
   if(!menu&&!flying&&abs(de)>1.5&&sign(de)!==S.last&&edge*de<.22*abs(de)){S.last=sign(de);S.side=S.last;S.plant[S.last>0?1:0]=0}
   const lie=spring('lie',edge+.03*de,10.5,.62,dt),roll=spring('roll',edge,7.6,.55,dt)
   spring('head',lean,9,.8,dt)
   const brk=spring('brk',menu?0:won?exp(-(p.after||0)*1.4):(p.brk&&!flying?1:0),8,.75,dt)
   spring('slope',flying?lerp(slope,atan2(vy,v),.45):slope,flying?6:15,.85,dt)
   const cur=spring('curl',rot>0&&!down&&!over?max(0,sin(.5*rot))**.6:0,16,.9,dt)
   // 蹲多低:直冲越快越低,压弯被压下去,换边时站起来,半空收腿,落地前伸直
   const straight=1-min(1,abs(edge)*2.3),fold=flying?ease(S.air/.24)*ease((left(S,h)-.04)/.32):0
   let H=menu?.845:.9-.2*fast*straight-.1*fast-.17*min(1,abs(lie)*1.5)+.07*(1-min(1,abs(lie)*3))*min(1,abs(de)/2.4)-.1*brk
   if(flying)H=.98-(.34+.12*clamp((S.hang-.7)*1.6))*fold
   if(won)H=.86+.03*sin((p.after||0)*9)*exp(-(p.after||0))
   if(S.fall>=0)H=.6+.22*ease((S.fall-1.1)/.5)
   H-=.28*cur
   // 地面起伏:人有惯性,坡面顶上来腿就缩
   let w=flying||menu||won?0:clamp(vy-S.vref,-3.2,3.2);S.vref+=(vy-S.vref)*min(1,dt*3.4)
   let u=spring('H',H,flying?13:11.5,.52,dt);S.x.H=clamp(u-w*dt*.82,.46,1.0)
   // 上身前倾:快就趴下去,转弯和刹车就抬起来
   let bend=menu?.34:.36+.86*fast*straight+.34*fast+.12*min(1,abs(lie)*1.6)-.4*brk+clamp(S.acc*.012,-.25,.2)
   if(flying)bend=.42+.42*fold+(S.grab&&!rot?.22*fold:0)
   if(won)bend=.22
   if(S.fall>=0)bend=lerp(1.05,.5,ease((S.fall-.7)/.7))
   if(pushed)bend+=.42*push(p.t)[1]
   spring('bend',bend+.75*cur,flying?9:8.4,.6,dt)
   spring('tilt',flying&&S.grab&&!rot?S.grab*.3*fold*held(S):0,9,.38,dt);spring('twist',0,8,.42,dt)
   for(let s of [-1,1])arm(s,dt,{fast,straight,fold,cur,flying,menu,won,pushed,brk,lie,p,h})
  }
  S.fresh=false
  if(span){S.y=yr;S.h=h;S.hv=hv}
  const X=S.x,out=S.out,jump=flying?1:0,fall=S.fall>=0?track(S.fall,over?LYING:FALL):null
  const lift=S.air?clamp(h*3)*(.9-X.H)*.82:0
  out.slope=X.slope;out.H=X.H;out.edge=X.edge;out.lie=X.lie+X.tilt*.5;out.roll=X.roll+X.tilt;out.twist=X.twist;out.bend=X.bend
  out.curl=X.curl;out.brk=X.brk*S.side;out.heading=heading;out.lift=lift;out.fall=fall;out.spun=S.fall>=0&&S.spun>.7?lerp(S.spun,S.spun>PI?2*PI:0,ease((S.fall-.45)/.3)):null
  out.hop=S.bump<.6?sin(S.bump/.6*PI)*.26:0;out.hopSide=S.bumpSide;out.air=jump;out.fold=S.air?ease(S.air/.24)*ease((left(S,h)-.04)/.32):0
  out.hand=s=>[X['hx'+s],X['hy'+s],X['hz'+s]];out.pole=s=>[X['px'+s],X['py'+s],X['pz'+s]]
  out.fast=fast;out.look=X.head;out.straight=1-min(1,abs(X.edge)*2.3);out.after=p.after||0;out.lying=over
  // 双脚各踩各的地
  let c=cos(heading),q=sin(heading);out.bed=s=>flying||fall?0:clamp(m.ground(x+c*s*.2,d-q*s*.2)-floor,-.16,.16)
  return out
 }
 function left(S,h){let v=S.hv;return (v+Math.sqrt(max(0,v*v+32.8*h)))/16.4}
 // 出发时两手撑两下。返回 [前后, 压下去多少]
 function push(t){let f=(t+.1)/.78%1,on=clamp((1.62-t)*4);return [f<.55?lerp(-1,1,ease(f/.55)):lerp(1,-1,ease((f-.55)/.45)),on*sin(PI*clamp(f/.75))]}
 // 手的位置(离胯多远)和雪杖方向
 function arm(s,dt,{fast,straight,fold,cur,flying,menu,won,pushed,brk,lie,p,h}){
  const inner=s*lie>0?1:-1,L=min(1,abs(lie)*1.7),tuck=fast*straight*straight
  let a=[s*.43,.2,-.36],b=[s*.13,-.5,.9],w=11,z=.55
  const mix=(k,q,r)=>{for(let j=0;j<3;j++){a[j]=lerp(a[j],q[j],k);if(r)b[j]=lerp(b[j],r[j],k)}}
  mix(fast*.4,[s*.42,.2,-.44],[s*.14,-.28,1])
  mix(tuck,[s*.13,.13,-.66],[s*.16,.12,1])
  // 压弯:外手压向坡下,里手抬到前面
  mix(L,inner>0?[s*.42,.3,-.42]:[s*.56,.04,-.3],inner>0?[s*.34,-.3,.9]:[s*.3,-.3,.95])
  let t=S.plant[s>0?1:0];if(!flying&&!menu&&t<.42){let f=sin(PI*t/.42);mix(f*.85*(.45+.55*fast),[s*.36,.2,-.62],[s*.12,-1,-.3+t*3])}
  mix(brk*.9,[s*.6,.34,-.3],[s*.5,-.4,.8])
  if(pushed){let [f,k]=push(p.t),on=clamp((1.62-p.t)*3);mix(on,[s*.3,.3-.42*clamp(f*.5+.5),-.5+.72*clamp(f*.5+.5)],[s*.08,-.8+.3*f,.35+.6*(f+1)*.5]);w=16}
  if(flying){
   let sway=S.air*7;mix(ease(S.air/.18),[s*.6,.24+.13*sin(sway*.8+s*1.2),-.24+.14*cos(sway*.8+s*1.6)],[s*.42,-.22,.9])
   mix((1-fold)*ease((S.air-.2)/.2),[s*.52,.2,-.4],[s*.3,-.4,.9])
   const hold=fold*held(S)
   if(S.grab===s&&!p.rot)mix(hold,[s*.31,-.36,-.26],[s*.5,.3,.9])
   if(S.grab===-s&&!p.rot)mix(hold,[s*.64,.5+.05*sin(S.air*5),.1],[s*.6,.1,.6])
  }
  if(cur>.01)mix(cur,[s*.24,-.12,-.42],[s*.3,.1,1])
  if(menu)a=[s*.44,.13+.008*sin(p.t*1.3+s),-.26],b=[s*.12,-.78,.6]
  if(won){let u=ease(((p.after||0)-.35)*2.6);mix(u,[s*.42,.98+.05*sin((p.after||0)*8),-.1],[s*.35,.75,.55])}
  if(S.bump<.7){let f=1-S.bump/.7;mix(f*.8,[s*.66,.5+.25*sin(S.bump*17+s*1.6),-.1+.35*cos(S.bump*17+s*1.6)],[s*.7,0,.7])}
  if(S.fall>=0){
   let f=track(S.fall,FALL)[5],r=S.fall*15+s*1.9
   mix(1,[s*(.34+.3*f),.22+.34*f*sin(r),-.34+.45*f*cos(r)],[s*(.2+.7*f),-.3+.7*f*sin(r*.8),.8])
   if(S.fall>.8&&s===S.side)mix(ease((S.fall-.8)/.2)*ease((1.6-S.fall)/.3),[s*.34,-.18,-.36],[s*.5,-.2,.8]);w=17;z=.6
  }
  for(let [j,k] of ['hx','hy','hz'].entries())spring(k+s,a[j],w,z,dt)
  for(let [j,k] of ['px','py','pz'].entries())spring(k+s,b[j],w*.95,.62,dt)
 }
}
