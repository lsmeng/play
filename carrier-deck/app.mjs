import {duty,blocked} from './duty.mjs'
import {start,by,issue,tick,dt,stations,at} from './sim.mjs'
import {hud,tr} from './hud.mjs'
import {makeWorld} from './world.mjs'
import {blank,report,names,dailyOrder,brief,keyName} from './routes.mjs'
import {unlock,score,play} from './audio.mjs'
import {render,actions,shortcuts} from './menu.mjs'
import {prologue,advance,act,rate,proHud} from './first.mjs'
const el=document.querySelector('#menu'),cv=document.querySelector('#flight'),sea=document.querySelector('#sea')
const params=new URLSearchParams(location.search),storage='rv27.v1'
let cfg={en:!!window.startEnglish,vol:.5,slot:0,low:Math.min(innerWidth,innerHeight)<550,keys:[...shortcuts],tutor:true,cb:false,still:false,large:false}
let g={clock:0,s:start(),sel:0,level:0,pick:0,mode:0,seed:0,perk:0,menu:'title',cfg,slots:[blank(),blank(),blank()],title:names[0],cam:0,speed:1,mute:params.has('mute'),angle:0,pad:-1}
try{let v=JSON.parse(localStorage[storage]||'null');if(v)Object.assign(g,v)}catch{}
if(g.cfg.keys.length===16)g.cfg.keys.push(['KeyW','KeyT','KeyI',...shortcuts].find(k=>!g.cfg.keys.includes(k)))
let world=await makeWorld(sea)
function size(){
 cv.width=cv.clientWidth||Math.max(innerWidth,innerHeight)
 cv.height=cv.clientHeight||Math.min(innerWidth,innerHeight)
}
onresize=size
const slot=()=>g.slots[g.cfg.slot]
function save(){
 if(!g.s.end&&g.playing)slot().run=g.s
 try{localStorage[storage]=JSON.stringify({cfg:g.cfg,slots:g.slots})}catch{notice('存档空间不足|Storage unavailable')}
}
function open(m){
 g.info=brief(g.s.l,g.cfg);g.dutyKey=keyName(g.cfg,13);g.windKey=keyName(g.cfg,16)
 g.menu=m;g.pad=-1;g.binding=null;g.over=null;render(g);size()
 if(m)save()
}
let prev='title'
function launch(s){
 g.s=s;g.level=s.l;g.pick=s.w;g.mode=s.m;g.seed=s.seed;g.perk=s.perk
 g.extra=ui=>duty(g,ui);g.blocked=k=>blocked(s,k);g.title=names[s.l];g.sel=s.planes[0]?.i??-1;g.cam=0;g.angle=0;g.speed=1;g.freeze=false;g.playing=true;g.notice=g.toast=null
 // A slot with no wins on the opening watch gets its panels a few at a time.
 g.first=!s.l&&!s.w&&!s.m&&g.cfg.met&&g.cfg.tutor&&!g.cfg.paced&&!s.pro&&!Object.keys(slot().wins).length
 g.watched=g.lift=false
 if(s.pro)g.playing=false
 open('');if(!s.pro)save()
}
function greet(){launch(prologue())}
function handover(){g.cfg.met=true;launch(start(0,0,0,0,0))}
function begin(){launch(start(g.level,g.pick,g.mode,g.seed,g.perk))}
function menu(k){
 let n=parseInt(k.match(/\d+/)?.[0]||'0'),m=g.menu,cfg=g.cfg
 if(k==='back')return open(({pause:'',settings:prev,help:prev,keys:'settings',intro:'select',replace:'select',end:'title'})[m]??'title')
 if(k==='continue')return open('')
 if(k==='resume')return launch(slot().run)
 if((k==='start'||k==='begin'||k==='select')&&g.mode===3){
  const today=dailyOrder()
  if(today.seed!==g.seed){Object.assign(g,today);return open('select')}
 }
 if(k==='start')return slot().run?open('replace'):!g.level&&!g.pick&&!g.mode?open('intro'):begin()
 if(k==='begin')return begin()
 if(k==='play')return handover()
 if(k==='restart')return launch(start(g.s.l,g.s.w,g.s.m,g.s.seed,g.s.perk))
 if(k==='next'){
  g.pick=(g.s.w+1)%3;g.level=g.s.l+(g.pick?0:1);g.mode=g.s.m;g.seed=0;g.perk=g.s.perk
  return begin()
 }
 if(k==='title'){save();g.playing=false;return open('title')}
 if(['help','settings'].includes(k)){prev=m;return open(k)}
 if(k==='default')cfg.keys=[...shortcuts]
 else if(k.startsWith('bind')){g.binding=n;render(g);return}
 else if(k.startsWith('file')){cfg.slot=n;g.perk=0;return open('title')}
 else if(g.mode===3&&/^(level|watch)/.test(k))return
 else if(k.startsWith('level')){g.level=n;g.pick=0}
 else if(k.startsWith('watch'))g.pick=n
 else if(k.startsWith('perk'))g.perk=n
 else if(k.startsWith('mode')){
  g.mode=n
  if(n===3)Object.assign(g,dailyOrder())
  else g.seed=0
 }
 else if(k==='vol'){cfg.vol=(cfg.vol+.25)%1.25;g.mute=false}
 else if(['en','cb','large','low','still','tutor'].includes(k))cfg[k]=!cfg[k]
 else return open(k)
 open(m)
}
function notice(text){g.notice={txt:tr(text,g.cfg.en),until:g.clock+1650}}
function press(k){
 if(!k)return
 if(g.menu){menu(k);return}
 let s=g.s
 if(s.pro){
  if(k==='skip'||k==='pause')handover()
  else if(k==='en'){g.cfg.en=!g.cfg.en;document.documentElement.lang=g.cfg.en?'en':'zh-CN'}
  else act(s)
  return
 }
 if(/^p\d/.test(k)){g.sel=+k.slice(1);return}
 if(k==='speed'){g.speed=g.speed===1?2:g.speed===2?4:1;return}
 if(k==='freeze'){g.freeze=!g.freeze;return}
 if(k==='pause'||k==='help'){prev='';open(k);return}
 if(k==='cam'){g.lift=false;g.cam=1-g.cam;g.angle=0;return}
 if(k==='sound'){g.mute=false;g.cfg.vol=g.cfg.vol?0:.5;unlock(g);return}
 if(['ice','blaze'].includes(blocked(s,k)))k='work'+k
 let err=issue(s,g.sel,k)
 if(err)notice(err)
}
function hit(e){
 let portrait=innerWidth<innerHeight,scale=1440/cv.clientWidth,x=(portrait?e.clientY:e.clientX)*scale,y=(portrait?innerWidth-e.clientX:e.clientY)*scale
 return g.buttons?.slice().reverse().find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)?.k
}
let down,dragX=0
cv.onpointerdown=e=>{unlock(g);g.pad=-1;down=hit(e);dragX=innerWidth<innerHeight?e.clientY:e.clientX;if(/^p\d/.test(down))press(down)}
cv.onpointerup=e=>{let k=hit(e);if(k===down||/^p\d/.test(down))press(k);down=null;if(e.pointerType==='touch')g.over=null}
cv.onpointermove=e=>{
 let x=innerWidth<innerHeight?e.clientY:e.clientX
 if(!down&&g.cam&&e.buttons===1){g.angle+=(x-dragX)*.008;dragX=x}
 let k=hit(e);if(k!==g.over){g.over=k;g.hoverAt=performance.now();cv.style.cursor=k?'pointer':'default'}}
el.onclick=e=>{let b=e.target.closest('button');if(b){unlock(g);play('tap');press(b.dataset.cmd)}}
function pad(n){
 let a=g.menu?[...el.querySelectorAll('button:enabled')]:g.buttons||[]
 if(n===1||n===-1){
  g.pad=(Math.max(-1,g.pad)+n+a.length)%a.length
  if(g.menu){a[g.pad]?.focus();a[g.pad]?.scrollIntoView({block:'nearest'})}
  else g.over=a[g.pad]?.k
 }else if(n==='A'){
  unlock(g)
  if(g.menu)(a[Math.max(0,g.pad)])?.click()
  else press(g.s.pro?'act':a[g.pad]?.k)
 }else if(n==='B')press(g.menu?'back':'pause')
 else if(g.s.pro)return
 else if(!g.menu){
  if(n==='Y')press('cam')
  else if(n==='X')press('go')
  else if(n==='start')press('pause')
  else{let p=g.s.planes;g.sel=p[(p.findIndex(q=>q.i===g.sel)+(n==='L'?-1:1)+p.length)%p.length]?.i}
 }
}
let buttons=[]
function poll(){
 let gp=navigator.getGamepads?.()?.[0];if(!gp)return
 let now=gp.buttons.map(b=>b.pressed)
 for(let [i,n] of ['A','B','X','Y','L','R',null,null,null,'start',null,null,-1,1,-1,1].entries())if(n&&now[i]&&!buttons[i])pad(n)
 buttons=now
}
onkeydown=e=>{
 if(e.repeat)return
 unlock(g)
 if(g.binding!=null){
  e.preventDefault()
  let a=g.cfg.keys,i=a.indexOf(e.code)
  if(e.code!=='Escape'&&!/^(Digit|Numpad|Arrow|Meta|Alt|Control|Shift)/.test(e.code)){if(i>=0)a[i]=a[g.binding];a[g.binding]=e.code}
  return open('keys')
 }
 if(g.menu){
  if(e.code==='Escape')press('back')
  else if(g.menu==='end'&&e.code==='KeyR')press('restart')
  else if(e.key.startsWith('Arrow')){e.preventDefault();pad(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)}
  else if(e.code==='Enter'&&document.activeElement===document.body)pad('A')
  return
 }
 e.preventDefault()
 let k=actions[g.cfg.keys.indexOf(e.code)]
 if(g.s.pro)return press(e.code==='Escape'?'skip':'act')
 if(!k&&['ArrowLeft','ArrowRight'].includes(e.code)){g.angle+=e.code==='ArrowLeft'?-.48:.48;return}
 press(g.s.planes[+e.key-1]?'p'+g.s.planes[+e.key-1].i:e.code==='Escape'?'pause':k)
}
addEventListener('pagehide',save)
document.addEventListener('visibilitychange',()=>{if(!g.menu&&!g.s.pro&&document.hidden)open('pause')})
function update(){
 if(g.freeze||g.menu)return
 let s=g.s;tick(s)
 if(s.pro){advance(s,dt);if(s.pro.done)handover();return}
 if(!by(s,g.sel))g.sel=s.planes[0]?.i??-1
 if(g.first&&s.t>=75)g.cfg.paced=true
 // The first shot fired by hand is watched from the deck, then the view goes back up.
 const shotAway=g.first&&by(s,0)?.job?.kind==='launch'
 if(shotAway&&!g.watched){g.watched=g.lift=true;g.sel=0;g.cam=1}
 else if(!shotAway&&g.lift){g.lift=false;g.cam=0}
 if(s.end){
  g.playing=false;g.result=report(s,slot());play(s.end);open('end')
 }else if(s.t%5===0)save()
}
let fx
function draw(delta=.016,substep=0){
 g.clock+=delta*1000
 world.draw(g,delta,g.freeze||g.menu?0:substep)
 if(!g.menu){
  const s0=g.s
  let v=s0.fx.at(-1)
  if(v&&v!==fx){
   fx=v;play(v.msg)
   if(!s0.pro&&['dry','late','perfect','reject','fire','alarm','twin','lifeline','blockedLane','waveOff','approach'].includes(v.msg))notice(v.msg)
   if(!s0.pro&&['safe','away','caught'].includes(v.msg)){
    let extra=g.s.fx.find(e=>e.t===v.t&&e.i===v.i&&e.msg==='bonus')
    if(extra)notice(tr('接应成功|Rescued',g.cfg.en)+' +'+extra.k)
    let txt=String(101+v.i)+'   '+tr(v.msg,g.cfg.en)
    g.toast={txt,until:g.clock+1930}
   }
  }
  ;(s0.pro?proHud:hud)(cv,g,world)
 }
}
let last=performance.now(),acc=0
function frame(t){
 let d=Math.min((t-last)*.001,.2);last=t
 if(!g.manual){
  poll();score(g)
  const s=g.s,p=s.planes[0]
  g.rush=!g.menu&&!g.freeze&&!s.plan.length&&!s.offer&&!s.relief?.length&&s.planes.length===1&&p.job&&
    (['lower','launch','land'].includes(p.job.kind)||p.due-s.t>p.job.left+12)&&!s.fire.length
  // First watch only: with one plane aboard and its next move already booked, skip the wait.
  g.brisk=g.first&&s.t<23&&s.planes.length===1&&p.job&&(p.queue||p.job.kind==='taxi'&&['C','D'].includes(p.job.to))
  acc+=d*(s.pro?rate(s):g.rush?4:g.brisk?2.5:g.speed)
  while(acc>=dt){update();acc-=dt}
  draw(d,acc)
 }
 requestAnimationFrame(frame)
}
const fresh=!g.cfg.met&&g.slots.every(v=>!v.run&&!v.score&&!v.ach.length&&!Object.keys(v.wins).length)
if(fresh&&!params.has('dev')&&!params.has('menu'))greet();else open('title')
draw(0);document.querySelector('#boot').remove()
if(params.has('dev'))begin()
if(params.has('dev')||params.has('qa'))window.test={g,draw,press,open,update,world,begin,launch,save,greet,ready:true}
requestAnimationFrame(frame)
