// 开场:旧线断了一截,火车停在缺口前。接上、开过海面、买货车、装信号,然后交给第一章。
import * as S from './sim.js'
import {view,spot,reset,clearSteam} from './world-savea14513e2e0.js'
import {gapSpan,PIECES} from './models.js'
const LINE='24',GAP=[10,13],ease=u=>u*u*(3-2*u),clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
export let on=false
let s,l,phase,at,clock,sound,L,finish,laid,want,shot,shotAt,idle,drag,cash,shown,pops,axis,brand,touched
const A=()=>S.stations[l.a],dir=()=>[(S.stations[l.b][2]-A()[2])/l.len,(S.stations[l.b][3]-A()[3])/l.len]
// d metres along the line, h above the water, r metres to its right
const W=(d,h,r)=>{let [x,z]=dir();return [A()[2]+x*d-z*r,h,A()[3]+z*d+x*r]}
const where=t=>34+(l.len-68)*t.p
export function begin(o){
 ({sound,L,finish}=o);on=true
 S.chart(8);view.chart=8;s=S.fresh(8);s.cash=1000;S.build(s,LINE);S.order(s,s.lines[0],0);l=s.lines[0]
 s.cash=120;s.next=0;s.old=true;s.burst=[];s.notice=[];s.time=37
 l.gap=GAP;l.broken=true;l.interval=3;l.laid=Array(PIECES).fill(0)
 Object.assign(l.trains[0],{p:.333,run:true,load:20,v:0})
 phase='gap';at=0;clock=0;laid=0;want=0;idle=0;drag=null;shown=cash=s.cash;pops=[];brand=0;touched=false;clearSteam()
 view.cam='film';view.film=film;reset(s);cut('gap')
 return s
}
export function end(){on=false;view.film=null;view.cam='map';clearSteam();hand.style.display='none';for(let p of pops)p.el.remove();pops=[]}
function cut(k){shot=k;shotAt=clock}
function go(k){phase=k;at=clock}
// ---------- 镜头
const tall=()=>clamp((1.25-innerWidth/innerHeight)/.7)
const mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u)
const shots={
 gap:(u,T)=>{let k=tall(),e=u*.12;return [mix([91-e,13.5,30],[90,21,15],k),mix([137,.2,-4],[139,-3,-1],k),mix([46],[62],k)[0]]},
 pass:(u,T)=>{let k=tall();return [mix([160,2.6,14.5],[166,3.4,13],k),mix([T+9,3.5,0],[T+8,4,0],k),mix([39],[56],k)[0]]},
 chase:(u,T)=>{let k=tall(),v=ease(clamp(u/5));return [mix([T-36+v*8,9.5+v*3.5,17-v*3],[T-38,14,11],k),mix([T+22,4.2,-3],[T+16,4,-1],k),mix([42],[60],k)[0]]},
 arrive:(u,T)=>{let k=tall(),E=l.len-34;return [mix([E+17,3.7,15.5],[E+16,4.8,15],k),mix([E-3,3,-1],[Math.max(E-6,T+6),3.4,-.6],k),mix([43],[58],k)[0]]},
 buy:(u,T)=>{let k=tall(),E=l.len-34,e=Math.min(u,8)*.22;return [mix([E-30-e,5.6,-22],[E-31-e,8,-13],k),mix([E-3,2.6,-1],[E-3,2.8,-1.5],k),mix([38],[56],k)[0]]},
 leave:(u,T)=>{let k=tall(),E=l.len-34;return [mix([E-47,3.1,12],[E-52,4,7.5],k),mix([T-9,3.4,0],[T-8,3.6,0],k),mix([42],[60],k)[0]]},
 lamp:(u,T)=>{let k=tall(),E=l.len-34,e=Math.min(u,6)*.16;return [mix([E-35-e,4.3,8.6],[E-36-e,4.6,7.4],k),mix([E-13,3.9,.7],[E-14,3.7,1.4],k),mix([39],[57],k)[0]]},
 duo:(u,T)=>{let k=tall(),v=ease(clamp(u/7));let F=where(l.trains[0]),Q=where(l.trains[1]),M=(F+Math.max(Q,F))/2;return [mix([F-34-v*4,3.4+v*9.5,14+v*9],[F-44,8+v*9,9+v*3],k),mix([M+4,4.4-v*.6,-1],[M,3.5,0],k),mix([44],[60],k)[0]]}
}
let eye=[],look=[]
function film(cam,chosen,delta){
 let u=clock-shotAt,T=where(l.trains[0]),[e,k,f]=shots[shot](u,T),sway=view.calm?0:1
 eye=W(e[0],e[1]+Math.sin(clock*.7)*.06*sway,e[2]);look=W(...k)
 cam.fov=f;cam.position.set(...eye);cam.up.set(0,1,0);cam.lookAt(...look)
}
// ---------- 铺轨:按在哪里都算,往前滑就往前铺,只进不退
const ends=()=>gapSpan({...l,gap:GAP})
function lineOnScreen(){let [a,b]=ends(),p=spot(...W(a,1.3,0)),q=spot(...W(b,1.3,0));return {p,q,x:q[0]-p[0],y:q[1]-p[1]}}
const hand=document.createElement('div');hand.id='hand'
hand.innerHTML='<svg viewBox="0 0 48 60"><path d="M17 57C13 49 6 42 4 36c-1-4 4-6 7-3l5 5V9c0-6 8-6 8 0v16c1-4 7-4 8 0 1-3 7-3 8 1 1-3 6-2 6 2v13c0 7-3 11-5 16z" fill="#fff9e9" stroke="#073c40" stroke-width="2.4" stroke-linejoin="round"/></svg>'
document.body.append(hand)
function progress(e){
 let g=lineOnScreen(),len=g.x*g.x+g.y*g.y,free=((e.clientX-drag.x)*g.x+(e.clientY-drag.y)*g.y)/len,abs=((e.clientX-g.p[0])*g.x+(e.clientY-g.p[1])*g.y)/len
 let u=Math.max(drag.base+Math.max(0,free),drag.near?abs:0)
 want=Math.max(want,clamp(u*PIECES*1.06,0,PIECES))
}
addEventListener('pointerdown',e=>{
 if(!on||phase!=='gap'||e.target.closest?.('button'))return
 let g=lineOnScreen(),len=Math.hypot(g.x,g.y),nx=-g.y/len,ny=g.x/len
 drag={x:e.clientX,y:e.clientY,base:want/PIECES,near:Math.abs((e.clientX-g.p[0])*nx+(e.clientY-g.p[1])*ny)<120,id:e.pointerId};touched=true;idle=0;progress(e);want=Math.max(want,1)
})
addEventListener('pointermove',e=>{if(on&&drag&&drag.id===e.pointerId){idle=0;progress(e)}})
for(let k of ['pointerup','pointercancel'])addEventListener(k,e=>{
 if(!on||!drag||drag.id!==e.pointerId)return
 if(want>PIECES*.55)want=PIECES
 drag=null
})
addEventListener('keydown',e=>{if(on&&phase==='gap'&&document.activeElement===document.body&&['Enter',' ','ArrowRight','ArrowUp','d','w'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();step()}},true)
export function step(){if(phase==='gap'){touched=true;idle=0;want=Math.min(PIECES,want+3)}}
// ---------- 走时
const puff=(d,h,r,v,more)=>s.burst.push({p:W(d,h,r),v,a:.6,life:1.5,r:.5,grow:1.1,...more})
function joined(){
 l.gap=null;l.broken=false;go('ride');sound('build')
 let [a,b]=ends()
 for(let k=0;k<54;k++){let d=k%2?b:a+(b-a)*Math.random(),r=(Math.random()-.5)*2.6;s.burst.push({p:W(d,1.4,r),v:[(Math.random()-.5)*9,3+Math.random()*7,(Math.random()-.5)*9],spark:1,a:1,life:.5+Math.random()*.7,r:.05+Math.random()*.07,grow:0})}
 for(let k=0;k<14;k++)puff(a+(b-a)*k/13,1.2,(k%2?1:-1)*1.7,[(Math.random()-.5)*2,1.2,(Math.random()-.5)*2],{a:.42})
}
const whistle=t=>{sound('whistle');let d=where(t)+(t.to?1:-1)*4.6;for(let k=0;k<12;k++)puff(d,5,0,[(Math.random()-.5),4+k*.35,(Math.random()-.5)],{r:.16,grow:.55,life:.8+k*.09,a:.8})}
let blown=0,tooted=0
function pop(text,t){
 let el=document.createElement('div');el.className='pop';el.textContent=text;document.body.append(el);pops.push({el,d:where(t),age:0});sound('cash')
}
export function update(delta){
 clock+=delta;let u=clock-at,[P,C]=l.trains
 if(phase==='gap'){
  idle+=delta
  let was=Math.floor(laid);laid=Math.min(want,laid+delta*Math.max(9,(want-laid)*9))
  if(Math.floor(laid)>was){sound('clack');for(let k=was;k<Math.floor(laid);k++){let [a,b]=ends(),d=a+(k+.5)*(b-a)/PIECES;puff(d,.9,2,[.5,.7,.8],{a:.3,life:.7,r:.3});puff(d,.9,-2,[-.5,.7,-.8],{a:.3,life:.7,r:.3})}}
  if(laid>=PIECES&&l.laid[PIECES-1]>=1)joined()
 }
 for(let i=0;i<PIECES;i++)if(i<Math.floor(laid)&&l.laid[i]<2)l.laid[i]=Math.min(2,l.laid[i]+delta*6.5)
 if(phase==='ride'){
  if(u>.35&&blown!==1){blown=1;whistle(P)}
  P.hold=true
  if(u>.9&&shot==='gap')cut('pass')
  if(where(P)>170&&shot==='pass'){cut('chase');brand=clock}
  if(P.p>.86&&shot==='chase')cut('arrive')
  if(!P.run&&P.trips){go('paid');sound('steam');for(let k of [-1,1])for(let j=0;j<8;j++)puff(where(P)+9,.9,k*1.5,[(Math.random()-.5)*2,.4,k*2.4],{a:.5,life:1.7,r:.35})}
 }
 if(phase==='paid'&&u>1.5){go('buy');cut('buy');s.fish=true;s.arm=0}
 if(phase==='bought'){
  if(u>.25&&blown!==2){blown=2;whistle(P);P.hold=false;P.wait=0}
  if(u>.8&&shot==='buy')cut('leave')
  if(C.away&&u>3.7&&P.run){C.away=false;cut('lamp');go('red')}
 }
 // 前车在半路放慢,等后车跟上来,两列车才同框
 if((phase==='red'||phase==='green')&&where(P)<l.len-100)P.v=Math.min(P.v,Math.max(0,(where(P)-196)*.22))
 if(phase==='duo'&&where(C)-where(P)>64&&P.run)P.v=Math.min(P.v,8)
 if(phase==='green'){
  if(u>.55&&blown!==3){blown=3;whistle(C);C.hold=false}
  if(C.run&&shot==='lamp'&&where(C)<l.len-46)cut('duo'),go('duo')
 }
 if(phase==='duo'&&(P.trips>1&&!P.run&&u>5||u>16))return finish()
 for(let [k,id,v] of s.notice.splice(0))if(v>0&&(k==='p'||k==='c')){pop('+¥'+v,k==='p'?P:C)}
 shown+=(s.cash-shown)*Math.min(1,delta*7)
 for(let p of pops){p.age+=delta;let [x,y]=spot(...W(p.d,7.5+p.age*2.4,0));x=clamp(x,70,innerWidth-70);y=clamp(y,90,innerHeight*.7);p.el.style.transform=`translate(${x|0}px,${y|0}px) translate(-50%,-50%) scale(${Math.min(1,.4+p.age*5)*(1+.14*Math.max(0,1-Math.abs(p.age-.2)*9))})`;p.el.style.opacity=clamp((2.4-p.age)*2)}
 pops=pops.filter(p=>p.age<2.4||(p.el.remove(),false))
 // 手:沿缺口滑过去给人看;玩家一碰就让开,停下 2.5 秒再出来
 let show=phase==='gap'&&!drag&&(!touched||idle>2.5)&&want<PIECES
 hand.style.display=show?'block':'none'
 if(show){let g=lineOnScreen(),u0=laid/PIECES,c=(clock%2.1)/2.1,k=ease(clamp((c-.12)/.62)),v=u0+(1-u0)*k;hand.style.transform=`translate(${(g.p[0]+g.x*v)|0}px,${(g.p[1]+g.y*v)|0}px) scale(${c<.12?1.16-c*1.3:1})`;hand.style.opacity=clamp(Math.min(c*12,(1-c)*7))}
}
// 第一章里再借这只手指一次路
export function guide(pts,time){
 if(on)return
 hand.style.display=pts?'block':'none';if(!pts)return
 let [p,q]=pts,c=(time%2.3)/2.3,k=ease(clamp((c-.14)/.6));hand.style.transform=`translate(${(p[0]+(q[0]-p[0])*k)|0}px,${(p[1]+(q[1]-p[1])*k)|0}px)`;hand.style.opacity=clamp(Math.min(c*12,(1-c)*7))
}
export function act(k){
 if(k==='skip'){finish(true);return true}
 if(k==='horn'&&phase==='ride'){if(clock-tooted>.9){tooted=clock;whistle(l.trains[0])}return true}
 if(k==='buyc'&&phase==='buy'){
  S.order(s,l,1);Object.assign(l.trains[1],{to:0,p:1,wait:0,hold:true,away:true});s.fish=false;sound('order');go('bought');return true
 }
 if(k==='lamp'&&phase==='red'){S.improve(s,l,'signal');s.arm=1;sound('signal');go('green');return true}
 if(k==='ownline'){finish();return true}
}
export const running=()=>phase
export function html(btn,money){
 let u=clock-at,cue=''
 const card=(t,b='')=>'<div class="cue'+(b?' buy':'')+'"><p>'+t+'</p>'+b+'</div>'
 if(phase==='gap'&&laid<PIECES)cue=card(L('拖动铁轨，接上缺口','Drag the track across the gap'))
 if(phase==='ride'&&u>1.4&&u<11)cue='<div class="cue horn">'+btn('horn',L('拉汽笛','Blow the whistle'))+'</div>'
 if(phase==='buy')cue=card(L('码头还有鲜鱼要运','Fresh fish is waiting on the pier'),btn('buyc',L('买一列货车','Buy a freight train')+'<b>¥95</b>','go'))
 if(phase==='red')cue=card(L('前车还没走远，后车只能等红灯','The train ahead is still on the line, so this one waits'),btn('lamp',L('装自动信号，跟着发车','Add signals and follow it')+'<b>¥80</b>','go'))
 if(phase==='duo'&&u>3.2)cue='<div class="cue buy last">'+btn('ownline',L('铺一条自己的线','Build my own line')+'<b>›</b>','go')+'</div>'
 let t=clock-brand,title=brand&&t<4.6?'<section class="brand'+(t>3.8?' out':'')+'"><h1>'+L('逐潮铁道','Tidebound')+'</h1></section>':''
 return '<header class="intro">'+btn('lang',L('EN','中'))+btn('skip',L('跳过 ›','Skip ›'))+'</header>'+(phase==='gap'||phase==='ride'?'':'<section class="purse">'+money(shown)+'</section>')+title+cue
}
