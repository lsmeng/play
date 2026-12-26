// The first half minute for a new player. One plane is parked on the landing strip, another
// is on final. One tap tows the first to the catapult, the second takes the wire, one more
// tap fires the catapult. It runs on the normal deck simulation, is never saved or scored,
// cannot be lost (an unanswered approach goes around again) and hands over to watch 1.
import {start,issue,by} from './sim.mjs'
import {strip,taxi,delay} from './traffic.mjs'
import {tr} from './hud.mjs'
export const A=40,B=41
export function prologue(){
 const s=start(),plane=(i,more)=>({i,at:0,f:true,a:true,home:false,due:1e6,budget:1e6,job:null,queue:'',bad:false,...more})
 Object.assign(s,{plan:[],relief:[],call:1e9,total:9,fx:[],stats:{},pro:{step:'clear',at:0,loops:0}})
 s.planes=[plane(A,{loc:'R',type:0}),plane(B,{loc:'air',air:true,home:true,type:1,a:false,tt:12.2})]
 return s
}
// Seconds to touchdown to a place on the glide path. Inside six seconds it is the same curve
// the simulation uses for a trap, so the hand-over is seamless.
export function approach(p){
 const f=n=>n<=6?(n/6)**1.88:1+(n-6)*1.88/6,d=f(p.tt),o=p.over||0
 const x=-9-219*d+64*o+6*o*o
 return [x,.06+Math.max(0,d-.31)*23+1.2*o+4*o*o,strip(-9-219*d)-(64*o+6*o*o)*.112,o?Math.min(.3,o*.3):Math.min(.13,d*.2)]
}
const go=(s,step)=>{s.pro.step=step;s.pro.at=s.t}
export function advance(s,dt){
 const q=s.pro,a=by(s,A),b=by(s,B),since=s.t-q.at
 if(q.step==='clear'||q.step==='land'){
  if(b.over!=null){
   b.over+=dt
   if(b.over>4){delete b.over;b.tt=q.step==='land'?7:11.5;q.loops++}
  }else if(b.tt!=null){
   b.tt-=dt*(q.step==='land'&&b.tt>6.4?1.9:1)
   const free=!a||q.step==='land'&&delay(s,a)<b.tt-.9
   if(b.tt<=6&&free){b.job={kind:'land',to:'R',left:b.tt,dur:6,path:null};b.bank=1;delete b.tt}
   else if(b.tt<=4.2)b.over=0
  }
  if(b.loc==='R'){b.due=1e6;go(s,'hooked')}
 }
 else if(q.step==='hooked'&&since>1.5)go(s,'fire')
 else if(q.step==='away'&&!a){go(s,'over');issue(s,B,'E')}
 else if(q.step==='over'&&since>2.6)q.done=true
}
export function act(s){
 const q=s.pro
 if(q.step==='clear'){
  if(issue(s,A,'D'))return
  const j=by(s,A).job;j.left=j.dur=3.7;go(s,'land')
 }else if(q.step==='fire'&&s.t-q.at>.25){if(!issue(s,A,'go'))go(s,'away')}
}
// Slow the last metres of the trap so the wire can be seen stretching.
export function rate(s){
 const j=by(s,B)?.job
 return j?.kind==='land'&&j.left<.75&&j.left>.06?.4:1
}
export function shot(s,pos){
 const q=s.pro,b=by(s,B),j=b?.job
 if(q.step==='over')return null
 if(q.step==='fire'||q.step==='away'){
  const p=pos[A]||q.last||[55,12,1];q.last=p
  return {id:'cat',from:[43.5,4.4,32],to:[Math.max(60,p[0]),Math.max(2.6,p[2]*.9),Math.min(9,p[1]-2)],fov:42}
 }
 if(q.step==='hooked'||j?.kind==='land'&&j.left<2.5){
  const p=pos[B]||[-9,-6,1]
  return {id:'wire',from:[11,4.6,13],to:[p[0]*.92,2.6+p[2]*.5,p[1]+1],fov:41}
 }
 const k=Math.min(1,s.t/14)
 return {id:'wide',from:[98-8*k,26-3*k,41-4*k],to:[-8,1,6],fov:38}
}
const lines={
 clear:'跑道被占了！点 141 号，让它挪开|Plane coming in! Tap 141 to clear the runway',
 again:'没地方落，它又绕了一圈。点 141 号|No room to land. It\'s coming around. Tap 141',
 land:'142 号进场|142 on final',hooked:'拦住了！|HOOKED!',fire:'141 号上了弹射器，点一下放飞|141 is on the catapult. Tap to launch',
 away:'',over:'第一更 · 11 架飞机，听你调度|Watch 1 · Eleven planes. Your deck.'
}
export function proHud(cv,g,world){
 const c=cv.getContext('2d'),s=g.s,q=s.pro,en=g.cfg.en,W=1440,h=cv.height*W/cv.width,T=v=>tr(v,en)
 const small=Math.min(innerWidth,innerHeight)<500,fs=small?1.35:1,hi=g.cfg.cb?'#ffdb26':'#78ebcb',ink='#0b171be8',fg='#edf2ef',warn='#efbc4b',beat=.5+.5*Math.sin(g.clock*.006)
 c.setTransform(cv.width/W,0,0,cv.width/W,0,0);c.clearRect(0,0,W,h);c.setLineDash([])
 const ui=g.buttons=[],font=(b,n)=>c.font=b+' '+n+'px Arial,"Noto Sans CJK SC","PingFang SC",sans-serif'
 const text=(v,x,y,n,col=fg,al='center',b=800)=>{font(b,n);c.textAlign=al;c.textBaseline='middle';c.fillStyle=col;c.fillText(v,x,y)}
 const pt=(x,z,y=.2)=>world.project([x,z,y],W,h)
 const path=(pts,col,w,dash)=>{c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash||[]);c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke();c.setLineDash([])}
 const active=q.step==='clear'||q.step==='fire'
 g.want=active?'act':''
 // name in the corner, two quiet buttons opposite
 c.save();c.transform(1,0,-.14,1,0,0)
 c.shadowColor='#071319';c.shadowBlur=12
 if(en){text('RETURN VECTOR',42,46,31*fs,fg,'left',1000)}else text('归航线',42,48,39*fs,fg,'left',1000)
 c.restore()
 const wide=s.pro.step==='clear'||s.pro.step==='land'&&by(s,B)?.job?.left>2.5||s.pro.step==='land'&&by(s,B)?.tt!=null
 const a=by(s,A),b=by(s,B)
 if(wide){
  const ap=g.airPos?.[A],bp=g.airPos?.[B]
  if(q.step==='clear'&&ap){
   // the strip itself, flagged as blocked; the way out; the free catapult
   const edge=n=>[-108,96].map(x=>pt(x,strip(x)+n))
   for(const n of [-10.5,10.5])path(edge(n),'#ff5b45'+(beat>.5?'ff':'a0'),4,[22,12])
   const way=Array.from({length:31},(_,i)=>{const [x,z]=taxi(s.layout,'R','D',i/30);return pt(x,z)})
   c.lineDashOffset=-g.clock*.05;path(way,hi,7,[20,13]);c.lineDashOffset=0
   const e=way.at(-1),f=way.at(-3),an=Math.atan2(e[1]-f[1],e[0]-f[0])
   c.save();c.translate(...e);c.rotate(an);c.fillStyle=hi;c.beginPath();c.moveTo(30,0);c.lineTo(-7,-17);c.lineTo(-7,17);c.fill();c.restore()
   const [u,v]=pt(ap[0],ap[1],2)
   c.strokeStyle=hi;c.lineWidth=5;c.beginPath();c.ellipse(u,v,92+12*beat,55+8*beat,0,0,7);c.stroke()
   tag('141',u,v-74,hi,'#112025')
   if(s.t>.9)hand(u+30,v+24-9*beat)
  }
  if(bp){
   const [u,v]=pt(bp[0],bp[1],bp[2]),near=b.over!=null?0:Math.ceil(b.tt??b.job?.left??0)
   if(u>-40&&u<W+40&&v>-20){
    const r=15+Math.min(60,900/(4+(b.tt??b.job?.left??6)**1.5)),gl=c.createRadialGradient(u,v,0,u,v,r)
    gl.addColorStop(0,'#fff7d8');gl.addColorStop(.25,'#ffe9a0b0');gl.addColorStop(1,'#ffe9a000');c.fillStyle=gl;c.fillRect(u-r,v-r,r*2,r*2)
    const m=34;for(const [i,k] of [[-1,-1],[1,-1],[1,1],[-1,1]])path([[u+i*m,v+k*m*.4],[u+i*m,v+k*m*.8],[u+i*m*.6,v+k*m*.8]],warn,3)
    if(near)tag('142   '+near+'s',u,v<118?v+54:v-52,warn,'#112025')
   }
  }
 }
 if(q.step==='fire'&&g.airPos?.[A]){
  const [x,z]=g.airPos[A],[u,v]=pt(x,z,1.5)
  c.strokeStyle=hi;c.lineWidth=5;c.beginPath();c.ellipse(u,v,190+14*beat,96+9*beat,0,0,7);c.stroke()
  hand(u+44,v+32-10*beat)
 }
 function tag(v,x,y,bg,col){font(900,23*fs);const w=c.measureText(v).width+26;c.fillStyle=bg;c.fillRect(x-w/2,y-18*fs,w,36*fs);text(v,x,y+1,23*fs,col,'center',900)}
 function hand(x,y){
  c.save();c.translate(x,y);c.scale(1.5*fs,1.5*fs);c.rotate(-.28);c.beginPath()
  c.moveTo(-4,0);c.quadraticCurveTo(0,-6,4,0);c.lineTo(4,16);c.quadraticCurveTo(9,13,11,18);c.quadraticCurveTo(16,16,17,21);c.quadraticCurveTo(22,20,22,26);c.lineTo(20,40);c.lineTo(17,47);c.lineTo(0,47);c.quadraticCurveTo(-13,33,-14,27);c.quadraticCurveTo(-11,22,-4,29);c.closePath()
  c.fillStyle='#fff';c.fill();c.strokeStyle='#112025';c.lineWidth=2.4;c.stroke();c.restore()
 }
 const line=T(lines[q.step==='clear'&&(q.loops||b?.over!=null)?'again':q.step])
 const stop=b?.job?.kind==='land'?Math.max(0,.42-b.job.left):q.step==='hooked'?1:0
 if(stop){
  const k=Math.min(1,stop/.1),line=T(lines.hooked);c.save();c.translate(W/2,h*.235);c.transform(1.35-.35*k,0,-.14,1.35-.35*k,0,0);c.globalAlpha=k
  font(1000,en?104:112);c.lineJoin='round';c.strokeStyle='#0b171bcc';c.lineWidth=16;c.textAlign='center';c.textBaseline='middle';c.strokeText(line,0,0);text(line,0,0,en?104:112,hi,'center',1000);c.restore()
 }else if(line&&q.step!=='land'){
  const n=28*fs;font(800,n);const w=Math.min(W-60,c.measureText(line).width+64),y=h-(small?58:112),H=62*fs
  c.fillStyle=active?hi:ink;c.fillRect(W/2-w/2,y-H/2,w,H);text(line,W/2,y+1,n,active?'#112025':fg)
  if(active)ui.push({k:'act',x:W/2-w/2,y:y-H/2,w,h:H})
 }
 if(active)ui.push({k:'act',x:0,y:0,w:W,h})
 const quiet=(k,v,x,w)=>{const H=46*fs;c.fillStyle=g.over===k?fg:'#0b171b9c';c.fillRect(x,24,w,H);text(v,x+w/2,24+H/2,18*fs,g.over===k?'#112025':fg,'center',700);ui.push({k,x:x-8,y:8,w:w+16,h:H+32})}
 if(q.step!=='over'){quiet('skip',T('跳过|Skip'),W-34-96*fs,96*fs);quiet('en',en?'中文':'English',W-52-208*fs,112*fs)}
}
