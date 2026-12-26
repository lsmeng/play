// The first minute. One hotel, one open ground floor, two earthquakes.
// The numbers come from the same solver as every other site.
import {run,motion,collapseLimit,blank,dt,end} from './sim.mjs'
import {mission} from './routes.mjs'
import {landing} from './fracture.mjs'
export const fresh=v=>!v.pro&&![v.draft,v.best,v.attempts,v.field].some(o=>o&&Object.keys(o).length)
const quakes=[{kits:1,over:{}},{kits:3,over:{M:7.7,P:1}}]
const brace=2,auto=1.5,lead=1.3
export function site(q){return {...mission(6,0),...quakes[q].over,topple:true}}
// Stop once the building has clearly ridden out the strongest shaking.
export function settle(r,n){
 let last=0
 for(let t=0;t<r.paths.length/n;t++)for(let i=0;i<n;i++)if(r.paths[t*n+i]>r.peak*.6){last=t;break}
 return Math.min(end,last*dt+.7)
}
export function intro(s,{btn,tr,save,sound,view,post,leave}){
 const ui=document.querySelector('#ui'),$=a=>ui.querySelector(a)
 let e
 const used=()=>s.p.b.filter(Boolean).length,left=()=>quakes[e.q].kits-used()
 function stage(q,p){
  e.q=q;s.l=site(q);s.p=p;s.ag=motion(s.l);s.pga=Math.max(...s.ag.map(Math.abs))
 }
 function begin(){
  e=s.pro={q:0,step:'card',at:s.clock,fails:0,mark:0}
  Object.assign(s,{i:6,mode:0,lab:false,reverse:null,inspect:false,inquest:false,batch:1,range:false,floor:0,r:null,t:0,pause:false,old:null,phase:'edit',conditions:[]})
  stage(0,blank(site(0)));view.build(s,true);view.stand();draw()
 }
 function shake(){
  s.r=run(s.l,s.p,s.ag);s.t=lead;s.phase='run';s.pause=false
  s.len=s.r.hit<0?settle(s.r,s.l.n):s.r.hit*dt+2.95
  e.step='run';e.broke=false;e.first=!e.runs;e.runs=(e.runs||0)+1;e.worst=Array(s.l.n).fill(0);e.seen=0
  e.top=s.r.hit<0?s.r.frames.find(f=>f.peak===s.r.peak).t*dt:s.r.hit*dt
  sound('start');draw()
 }
 function rewind(){e.step='back';e.from=s.t;e.at=s.clock;view.near(-1);sound('rewind');draw()}
 function fix(){
  s.phase='edit';s.r=null;s.t=0;e.step='fix';view.near(-1);draw()
 }
 function won(){
  s.phase='report';s.t=s.len;e.step='won';e.at=s.clock;e.mark=s.r.worst.indexOf(Math.max(...s.r.worst.filter((_,i)=>!s.p.b[i])))
  view.near(-1);sound('win');draw()
 }
 function pick(i){
  if(e.step!=='fix'){hurry();return}
  if(i<0||i>=s.l.n)return
  const b=s.p.b.slice()
  if(b[i])b[i]=0
  else{
   if(left()<1){
    // Out of kits: one tap moves the highest brace over.
    b[b.findLastIndex(Boolean)]=0
   }
   b[i]=brace
  }
  s.p={...s.p,b};s.floor=i;view.build(s);if(b[i])view.pop(i)
  sound('build');draw()
 }
 // Any tap during the show moves it along.
 function hurry(){
  if(e.step==='card')shake()
  else if(e.step==='run'&&s.r.hit>=0&&s.t>s.r.hit*dt+.25)rewind()
  else if(e.step==='run'&&e.first)s.t=Math.max(s.t,s.r.hit*dt-.02)
  else if(e.step==='back')fix()
 }
 function act(a){
  if(a==='pgo'){if(e.step==='card'||e.step==='fix'&&used())shake()}
  else if(a==='pnext'){e.fails=0;stage(1,s.p);s.phase='edit';s.r=null;s.t=0;e.step='fix';e.hint=true;view.build(s);sound('tap');draw()}
  else if(a==='pfirst')leave(true)
  else if(a==='pskip')leave(false)
  else if(a[0]==='=')pick(+a.slice(1))
 }
 const F=i=>s.save.en?'Floor '+(i+1):'第 '+(i+1)+' 层'
 const x='<svg viewBox="0 0 32 32"><path d="M4 5H28V27H4ZM4 5L28 27M4 27L28 5"/></svg>'
 function draw(){
  const {step,q}=e
  let say='',foot='',big=''
  if(step==='card'){
   big='<div class="opening"><h1>'+tr('抗震高楼|Quake Tower')+'</h1><p>'+tr('这栋旅馆，一楼没有墙。|This hotel has no walls on the ground floor.')+'</p></div>'
   foot=btn('pgo','▶　地震来了|▶　Start the quake','main beat')
  }else if(step==='fix'){
   const n=left()
   say=q&&e.hint&&n?tr('再给你两副斜撑，先补哪层？|Two more braces. Which floors need them?'):
    s.p.b[e.mark]||q&&e.hint?'':n?F(e.mark)+tr('先断的，点它装斜撑。| broke first. Tap it to add a brace.'):F(e.mark)+tr('先断的，点它，挪一副斜撑过来。| broke first. Tap it to move a brace here.')
   foot='<span class="kits" aria-label="'+n+'">'+Array.from({length:quakes[q].kits},(_,i)=>'<i class="'+(i<n?'':'gone')+'">'+x+'</i>').join('')+'</span>'+btn('pgo',e.fails||q?'▶　再震一次|▶　Shake it again':'▶　地震来了|▶　Start the quake',used()&&!(q&&n===2)?'main beat':'main wait',used()?'':'disabled')
  }else if(step==='won'){
   big='<div class="opening held"><h1>'+tr(q?'又站住了！|Still standing!':'站住了！|It held!')+'</h1><p>'+(q?F(s.r.crit)+tr('歪得最厉害。| bent the most. ')+tr('还有十二座楼等你。|Twelve more buildings need you.'):F(e.mark)+tr('歪得最厉害。下一场更大。| bent the most. The next quake is bigger.'))+'</p></div>'
   foot=btn(q?'pfirst':'pnext',q?'去救下一座|Save the next one':'来场更大的|Bring the bigger one','main beat')
  }
  ui.innerHTML='<nav>'+btn('mute',s.silent?'静音|Muted':'声音|Sound')+btn('en',s.save.en?'中文':'EN')+btn('pskip','跳过|Skip')+'</nav>'+big+
   '<div class="spine">'+s.p.b.map((v,i)=>btn('='+i,'<i></i>',v?'braced':'','aria-label="'+F(i)+'"')).join('')+'</div>'+
   '<div class="key" hidden>'+tr('满格就断|Full bar = it breaks')+'</div><div class="tag"'+(say?'':' hidden')+'>'+say+'</div><div class="hand" hidden></div>'+(foot?'<footer class="pro">'+foot+'</footer>':'')
  ui.className='mode-pro pro-'+step;document.documentElement.lang=s.save.en?'en':'zh'
  place()
 }
 const shown=()=>e.step==='fix'&&!s.p.b[e.mark]&&!(e.q&&e.hint)
 function place(){
  const spine=$('.spine'),tag=$('.tag'),hand=$('.hand');if(!spine)return
  const limit=collapseLimit(s.l),rest=e.step==='fix'||e.step==='won',key=$('.key'),top=Math.max(...e.worst||[0],.001)
  const now=e.step!=='card'&&e.step!=='back'&&!!e.worst;spine.classList.toggle('live',now&&!(e.step==='run'&&e.broke&&s.t>s.r.hit*dt+.5))
  for(let [i,b] of [...spine.children].entries()){
   const a=view.spot(i),c=view.spot(i+1),d=e.worst?.[i]||0
   b.style.cssText='left:'+a.left+'px;top:'+Math.min(a.y,c.y)+'px;height:'+Math.max(4,Math.abs(a.y-c.y)-2)+'px'
   const u=Math.min(1,d/limit),bar=b.firstChild
   bar.style.width=Math.round(100*u)+'%'
   bar.style.background=e.gone===i||u>.85?'#ff5b3c':u>.6||rest&&d===top?'#ffb14a':'#8fd6cb'
  }
  const roof=view.spot(s.l.n);key.hidden=e.step!=='run'||!!e.broke;key.style.left=roof.left+'px';key.style.top=Math.max(8,roof.y)+'px'
  const m=view.spot(e.mark+.5,1),wide=innerWidth>innerHeight*.88
  if(!tag.hidden){
   tag.style.cssText=wide?'left:'+Math.min(innerWidth-tag.offsetWidth-12,m.right+34)+'px;top:'+Math.min(m.y-tag.offsetHeight/2,innerHeight<520?innerHeight*.66:Infinity)+'px':'left:50%;top:'+Math.max(70,view.spot(s.l.n).y-tag.offsetHeight-26)+'px;transform:translateX(-50%)'
  }
  hand.hidden=!shown();hand.style.left=m.x+'px';hand.style.top=m.y+'px'
 }
 function tick(d){
  const t=s.clock-e.at
  if(e.step==='card'&&t>auto&&!s.modal)shake()
  else if(e.step==='run'){
   const hit=s.r.hit<0?Infinity:s.r.hit*dt,gap=s.t-e.top
   // Slow down around the break, or around the closest call.
   const slow=s.r.hit>=0?gap>-.15&&gap<.2:s.r.peak>collapseLimit(s.l)*.3&&gap>-.25&&gap<.12
   const prev=s.t;s.t+=d*(slow?.32:1)
   const at=Math.min(Math.floor(s.t/dt),s.r.hit<0?s.ag.length-1:s.r.hit)
   for(;e.seen<=at;e.seen++)for(let i=0;i<s.l.n;i++)e.worst[i]=Math.max(e.worst[i],s.r.paths[e.seen*s.l.n+i])
   if(slow)view.near(s.r.crit)
   else if(gap>.3)view.near(-1)
   if(prev<hit&&s.t>=hit){
    e.broke=true;e.mark=e.gone=s.r.failed;e.fails++;e.hint=false;sound('crash')
    const tag=$('.tag');tag.innerHTML=F(e.mark)+tr(e.fails>1&&e.last===e.mark?'还是先断了！| broke first again!':'先断了！| broke first!');tag.hidden=false;tag.className='tag snap';e.last=e.mark
   }
   if(prev<hit+landing&&s.t>=hit+landing)sound('crash')
   if(s.r.hit<0)e.gone=null
   if(Math.floor(prev*20)!==Math.floor(s.t*20)&&s.t<hit)sound('rumble',Math.abs(s.ag[at])/9.8)
   if(s.t>=s.len)s.r.hit<0?won():rewind()
  }else if(e.step==='back'){
   const u=Math.min(1,t/.85);s.t=e.from*(1-u*u*(3-2*u));if(u===1)fix()
  }
  const glow=e.step==='fix'&&!s.p.b[e.mark]&&!(e.q&&e.hint)?.3+.2*Math.sin(s.clock*6):e.step==='run'&&e.broke&&s.t<s.r.hit*dt+.3?.6:0
  view.glow(e.mark,glow)
  place()
 }
 return {begin,act,draw,tick,pick,hurry,key(k){
  if(k===' '||k==='Enter')act({fix:'pgo',card:'pgo',won:e.q?'pfirst':'pnext'}[e.step]||'')||hurry()
  else if(/^[1-9]$/.test(k))pick(+k-1)
 }}
}
