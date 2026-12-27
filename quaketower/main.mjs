import {sign,tally} from './district.mjs'
import {peaks,motionList} from './readings.mjs'
import {trial,grade,periods,gains,booth,output} from './reverse.mjs'
import {orders} from './briefs.mjs'
import {survey} from './inquest.mjs'
import {compare} from './mentor.mjs'
import {desk,openSlot} from './desk.mjs'
import {routes,mission,legal,waves} from './routes.mjs'
import {music} from './sound.mjs'
import {field,pages} from './field.mjs'
import {collapseLimit,levels,costs,cost,blank,change,model,period,run,motion,spectrum,g,dt,end} from './sim.mjs'
import {view} from './view.mjs'
import {sound} from './sound.mjs'
import {intro,fresh,settle} from './intro.mjs'
import {gauges,verdict,nudge,uses} from './plain.mjs'
const params=new URLSearchParams(location.search),$=s=>document.querySelector(s),ui=$('#ui')
const s={phase:'title',i:0,l:levels[0],floor:0,clock:0,speed:1,pause:false,t:0,silent:params.get('mute')==='1',lab:false,old:null,undo:[],save:{field:{},en:false,best:{},draft:{},last:0}}
let slot=1;try{slot=+localStorage.getItem('qt-current')||1}catch{}
s.save=openSlot(slot)
function save(){try{
 localStorage.setItem('qt-current',s.save.slot);localStorage.setItem('qt-full'+s.save.slot,JSON.stringify(s.save))
}catch{}}
const tr=a=>a.split('|')[+s.save.en]||a.split('|')[0],num=x=>x.toFixed(2),pad=x=>('0'+x).slice(-2)
const parts=['拆除|Remove','梁柱|Frame','斜撑|Braces','剪力墙|Wall','阻尼器|Damper','隔震支座|Isolation']
const note=['恢复该层原貌|Strip this storey','加粗梁柱，少量增刚|Moderate stiffness boost','交叉拉住，轻而刚|Stiffen with cross ties','大幅增刚，小心楼上受力|High stiffness, check above','速度越快，耗能越多|Dissipates through velocity','全楼移频，留足 60 cm 行程|Shifts period, 60 cm travel']
const tips=['点楼层装斜撑，避开谱峰。|Brace a floor to shift off the peak.','砖墙怕变形，连着加固两层。|Brittle walls need two strong floors.','底商大开间，先稳首层。|Open storefront. Start at the base.','斗拱能动，别让某层独扛。|Share drift across timber joints.','找出走廊薄弱层。|Find the weak corridor storey.','设备怕猛震，试试隔震。|Isolate the sensitive equipment.','软土放大了中周期波。|Soft soil boosts mid periods.','隔震后还要控制层间变形。|Control drift even after isolation.','支座上方也要稳固。|Stiffen above the bearings too.','检查设备层下方的断层。|Check the open service floor.','密集斜撑能把周期移出峰值。|Brace several floors to detune.','长波摇高楼，分层消耗能量。|Damp many levels against long waves.']
const sites=['基岩|Rock','软土|Soft soil','深盆地|Basin']
function btn(id,t,cls='',attr=''){return '<button data-a="'+id+'" class="'+cls+'" '+attr+'>'+tr(t)+'</button>'}
function post(t){let a=$('#toast');a.textContent=tr(t);a.className='show';clearTimeout(s.msg);s.msg=setTimeout(()=>a.className='',1800)}
function wave(){
 s.ag=s.reverse?trial(s.l,s.reverse.x,s.reverse.y).a:motion(s.l);s.baseline=run(s.l,blank(s.l),s.ag);s.spec=spectrum(s.ag);s.pga=Math.max(...s.ag.map(Math.abs))/g
 s.max=Math.max(...s.spec.map(e=>e.max));s.sp=s.spec.find(e=>e.max===s.max).T
}
function load(i,lab=false,mode=0,extra=false){
 s.reverse=null;s.inspect=false;s.bell=null;s.inquest=false;s.mode=lab?0:mode;s.key=12*s.mode+i;s.pick=s.mode;s.index=0;s.range=false;s.batch=1;s.helped=false;s.baseline=null
 s.l=mission(i,s.mode);s.lab=lab;if(lab){delete s.l.mount;delete s.l.roofLimit;s.l.stock=Infinity;s.l.cap=levels[i].cap}if(lab)Object.assign(s.l,{budget:s.l.n*5+12,lab:true,travel:.6})
 s.conditions=waves(s.l);s.checked=null;s.i=i;s.p=lab?blank(s.l):s.save.draft[s.key]||blank(s.l);if([1,2,3,4].some(j=>s.p.b.filter(v=>v===j).length>s.l.stock)||s.p.b.some((j,f)=>j&&!legal(s.l,blank(s.l),f,j))||s.p.iso&&!legal(s.l,blank(s.l),0,5)||cost(s.p)>s.l.budget)s.p=blank(s.l)
 s.undo=[];s.floor=0;s.old=null
 if(!lab){
  if(i===s.save.last&&s.mode===s.save.route){s.floor=Math.min(s.l.n-1,s.save.lastFloor||0);s.index=Math.max(0,Math.min(s.conditions.length-1,s.save.lastWave|0));s.l=s.conditions[s.index]}
  s.save.last=i;s.save.route=s.mode;save()
 }
 wave();edit(true)
 if(!lab&&!mode&&!extra&&[2,4,9].includes(i)&&!s.save.scans?.[i]&&!s.save.delegated?.[i]&&s.save.best[i]==null){
  s.phase='field';s.inquest=true;s.floor=i===2?2:0;view.choose(s.floor)
  s.f=survey(s,{tr,btn,draw,save,post,view,enter:()=>edit()})
  draw()
 }else if(!lab&&!mode&&extra&&!(s.save.field[i]?.stage>=3)){
  s.phase='field'
  s.f=field(s,{tr,btn,draw,save,post,enter:()=>{s.phase='edit';s.old=null}})
  draw()
 }
}
function edit(reset=false){
 s.phase='edit';s.t=0;s.pause=false;s.r=null;s.T=period(model(s.l,s.p))
 if(!s.lab){s.save.lastFloor=s.floor;s.save.lastWave=s.index;s.save.draft[s.key]=s.p;save()}
 s.trial=cost(s.p)?run(s.l,s.p,s.ag):s.baseline
 s.bands=peaks(s.spec,s.T)
 s.forecast=s.conditions.length>1?s.conditions.map((v,i)=>i===s.index?s.trial:run(v,s.p,motion(v),false)):null
 s.pin=(s.baseline.frames.find(f=>f.peak===s.baseline.peak)??s.baseline.frames.at(-1)).t*dt
 view.build(s,reset);draw()
}
function inverse(i){
 load(i,true)
 s.reverse={x:3,y:gains.indexOf(1),history:[]}
 s.l.P=periods[3];wave();edit()
}
function liveHeight(l){return l.n*3.4}
const plain=()=>!s.save.expert&&!s.lab&&!s.reverse
function go(){
 s.prevAt=0;s.r=run(s.l,s.p,s.ag);
 s.checked=s.conditions.map((v,j)=>j===s.index?s.r:run(v,s.p,motion(v),false))
 s.r.single=s.r.ok;s.r.ok=s.checked.every(a=>a.ok)
 if(!s.lab){s.save.attempts[s.key]=(s.save.attempts[s.key]||0)+1;save()}
 s.len=s.r.hit<0?end:s.r.hit*dt+Math.max(4,Math.sqrt(liveHeight(s.l)/4.905)+.9+.026*s.l.n);if(plain()&&s.r.hit<0)s.len=settle(s.r,s.l.n);s.t=plain()?.9:0;s.speed=1;s.pause=false;s.phase='run';sound('start');draw()
}
function finish(){
 s.phase='report';s.t=s.len
 if(s.reverse){
  let {x,y,history}=s.reverse,status=grade(s.l,s.r),marks=s.save.calibration??={}
  if(!s.r.logged)history.push([periods[x],gains[y],s.r.peak,status])
  s.r.logged=true
  if(status===1){marks[s.i]=Math.min(marks[s.i]??Infinity,gains[y]);save()}
  sound(status===1?'win':'fail');draw();return
 }
 if(!s.lab&&s.r.ok){
  if(!s.mode){
   sign(s.save,s.i,s.p)
   const book=s.save.letters??={}
   if(!book[s.i]||cost(s.p)<=cost(book[s.i].p))
    book[s.i]={p:s.p,drift:Math.max(...s.checked.map(t=>t.peak)),T:s.T}
  }
  s.save.best[s.key]=Math.min(s.save.best[s.key]??Infinity,cost(s.p));if(cost(s.p)===s.l.budget)s.save.exact=true;save()}
 sound(s.r.ok?'win':'fail');draw()
}
const efficient=[3,7,5,12,7,6,12,12,16,15,24,30]
function advice(){
 if(plain()&&!s.helped&&!s.mode)return nudge(s,tr,parts)
 let {s:{l,p,old,T,sp}}=window.game
 if(s.helped&&s.batch>1)return tr('切回单层后查看分层提示。|Select a single floor for hints.')
 if(s.key!==7&&s.helped&&p.isoT&&p.isoT!==3.8&&p.iso)return tr('样例支座周期为 3.8 秒。|Reference bearings use 3.8 s.')
 if(s.helped)return compare(s,parts,tr)
 if(s.batch>1)return tr('整段装配，已装层保留。撤销整组。|Group fit keeps matching floors. Undo as a group.')
 if(s.mode===3)return tr('禁支座 · 库存 |No base · Stock ')+l.stock+'　'+[1,2,3,4].map(a=>l.stock-p.b.filter(j=>j===a).length).join(' / ')
 if(s.mode===6)return tr('必须装支座 · 限 |Fit bearings · max ')+Math.round(l.travel*100)+' cm'
 if(s.mode===4)return l.weak+'F '+tr(routes[4][1])
 if(s.mode)return routes[s.mode][1]
 if(s.lab)return tr('可调震级、距离、场地和周期。|Adjust magnitude, distance, site and period.')
 if(!s.mode&&!s.lab&&s.i===0&&!cost(p)&&!s.old)return '先试震，看哪层先变红。|Test first. Drift measures how far floors slide relative to each other.'
 if(!s.mode&&!s.lab&&s.i!==0){
  if(p.iso&&l.id===7)return tr('底板移动 |Travel ')+measured(s.trial.base*100,50)+' / 50 cm　'+tr('点上方调周期。|Tap to tune.')
  if(l.id===3&&!cost(p))return tr('先试震。塔檐不能碰线，可连选下四层一起加固。|Test first. Try reinforcing the lower four together.')
  if(l.id===3)return tr('塔顶摆幅 |Roof ')+measured(s.trial.roof*100,16)+' / 16 cm　'+tr('禁墙和支座。|No walls or bearings.')
  if(l.id===5&&p.station)return tr('手术室 |Surgery ')+p.station+'F · '+measured(s.trial.equip,l.cap)+' / 0.32 g'
  return orders[s.i]
 }
 if(!s.mode&&!s.lab&&s.i===0&&!cost(p))return '首层超限。装斜撑，把黄线推离谱峰。|Brace F1 to shift yellow away from the peak.'
 if(l.id===0&&cost(p))return tr('层间角 |Drift ')+num(s.baseline.peak)+' → '+measured(s.trial.peak,l.limit)+'%　'+tr(s.trial.ok?'试震验证。|Verify.':'试试首层斜撑。|Try a brace on F1.')
 if(old&&!old.ok)return tips[l.id]
 if(p.iso)return '支座限位 60 cm，留意长波。|Travel limit 60 cm. Watch long waves.'
 if(cost(p)===0)return tips[l.id]
 if(s.bands.some(q=>Math.abs(T/q.T-1)<.12))return '接近谱峰，试着加阻尼。|Near peak. Try damping.'
 return '再点已选构件可拆除。|Tap the active part to remove it.'
}
function visit(i){
 const entry=s.save.letters?.[i]
 if(!entry)return
 s.phase='visit';s.i=i;s.p=entry.p;s.l=mission(i,0);s.floor=0;s.t=0;s.r=null;s.pause=false;s.inspect=false
 s.visitedAt=s.clock;s.batch=1;s.lab=false;s.reverse=null;s.mode=0
 view.build(s,true);draw()
}
function album(){
 let i=s.i,entry=s.save.letters[i],ids=Object.keys(s.save.letters),people=ids.reduce((a,b)=>a+levels[b].people,0)
 const labels=['木屋亮灯|Lights on','旧信送达|Mail delivered','商铺开门|Shops reopen','塔铃又响|Bells return','第一节课|First lesson','夜班交接|Night shift','潮水退去|Low tide','手稿归架|Back on file','恢复播音|On air','机房复位|Restart','夜色未眠|Overtime','第十三封信|Letter thirteen']
 return '<header>'+btn('home',logo)+btn('book',tr('签章册 |Journal ')+ids.length+' / 12')+'</header><nav>'+btn('mute',s.silent?'静音|Muted':'声音|Sound')+btn('en',s.save.en?'中文':'EN')+'</nav>'+
 '<section class="letter"><div>'+tr(pages[i][0])+'　'+pad(i+1)+'/12</div><h2>'+tr(labels[i])+'</h2><p>'+tr(pages[i][3])+'</p><div class="specs">'+tr('我的最低价方案 |Best design ')+cost(entry.p)+tr(' 万| ×10k')+'<br>'+tr('楼周期 |Period ')+num(entry.T)+' s　'+tr('最大层间角 |Peak drift ')+num(entry.drift)+'%</div><small>'+tr('已签项目共保护 |Signed projects cover ')+people+tr(' 人| people')+'</small></section>'+
 '<footer>'+btn('prior','‹')+btn('tour',s.auto?'Ⅱ 停留|Ⅱ Hold':'▶ 巡礼|▶ Tour')+btn('following','›')+btn('rebuild','回施工|Build')+btn('credits','制作|Credits')+'</footer>'
}
function visitStep(step){
 let ids=Object.keys(s.save.letters).map(Number),next=ids.indexOf(s.i)+step
 if(next===ids.length)s.auto=false
 visit(ids[(next+ids.length)%ids.length])
}
function act(a){
 let n=+a.slice(1),{i,l,p,r}=s
 if(menu.action(a))return
 if(s.pro&&a==='home'){s.pro=null;s.save.pro=1;save()}
 if(s.pro&&!['en','mute'].includes(a)){opening.act(a);return}
 if(a==='intro'||a==='start'&&fresh(s.save)){sound('tap');opening.begin();return}
 if(a==='expert'){s.save.expert=!s.save.expert;save();draw();return}
 sound('tap')
 if(a==='album'){s.auto=false;visit(Number(Object.keys(s.save.letters)[0]));return}
 if(a==='following'||a==='prior'){s.auto=false;visitStep(a==='prior'?-1:1);return}
 if(a==='tour'){s.auto=!s.auto;s.visitedAt=s.clock;draw();return}
 if(a==='rebuild'){load(i);return}
 if(a[0]==='!'){s.pick=n;draw();return}
 if(a==='inverse'){inverse(s.phase==='title'?0:i);return}
 if(a==='invnext'){inverse((i+1)%12);return}
 if(a==='returnWork'){load(i);return}
 if(s.reverse&&(a.startsWith('dial')||a.startsWith('amp'))){
  const d=+a.slice(4),z=s.reverse
  if(a.startsWith('amp'))z.y=+a.slice(3)
  else if(d<2)z.x=(z.x+(d?1:-1)+periods.length)%periods.length
  else z.y=Math.min(gains.length-1,Math.max(0,z.y+(d===3?1:-1)))
  s.l.P=periods[z.x];wave();edit();return
 }
 if(a==='inquest'){
   if(s.phase==='title')load(s.save.last,true)
   s.inquest=true;s.phase='field';s.f=survey(s,{tr,btn,save,draw,view,post});draw();return
 }
 if(a==='daily'){let day=Math.floor(Date.now()/86400000);load(day%12,false,1+Math.floor(day/12)%9);return}
 if(a==='mentor'){s.helped=!s.helped;draw();return}
 if(a==='hidePlots'){s.folded=!s.folded;draw();return}
 if(a==='inspect'){s.inspect=!s.inspect;draw();return}
 if(a==='relocate'&&l.mount){
  if(s.floor+1<l.mount){post(orders[i]);return}
  s.undo.push(p);s.p={...p,station:s.floor+1};edit();sound('build');return
 }
 if(a==='tune'){
  s.undo.push(p);s.p={...p,isoT:({3.8:4.6,4.6:2.6,2.6:3.2,3.2:3.8})[p.isoT||3.8]};edit();return
 }
 if(a==='batch'){s.range=false;s.batch=s.batch===1?3:1;view.choose(s.floor);draw();return}
 if(a==='record'||a.startsWith('wave')){s.index=a==='record'?(s.index+1)%s.conditions.length:+a.slice(4);s.l=s.conditions[s.index];s.old=null;wave();edit();return}
 if(a==='skip'){s.save.skipped??={};s.save.skipped[i]=true;s.bell=null;edit();return}
 if(a==='again'){
  if(s.save.field[i]?.stage===3){
   s.save.stamps??={};s.save.stamps[i]=true;delete s.save.field[i]
  }
  load(i,false,0,true);return
 }
 if(a==='contracts'){s.back=s.phase;s.pick=s.mode===9?1:s.mode+1;s.phase='list';draw();return}

 if(a==='delegate'&&s.inquest&&!s.lab)(s.save.delegated??={})[i]=true
 if(s.phase==='field'&&s.f.action(a))return
 if(a==='start')load(s.save.last,false,s.save.route)
 else if(a==='home'){s.reverse=null;s.pick=0;s.inquest=false;s.lab=false;s.phase='title';s.r=null;s.t=0;view.title();draw()}
 else if(a==='help'){s.back=s.phase;s.phase='help';draw()}
 else if(a==='list'){s.pick=s.phase==='title'?0:s.mode;s.back=s.phase;s.phase='list';draw()}
 else if(a==='close'){s.phase=s.back;draw()}
 else if(a==='lab')load(i,true)
 else if(a[0]==='#'&&s.reverse)inverse(n)
 else if(a[0]==='#')load(n,s.lab,s.pick)
 else if(a==='en'){s.save.en=!s.save.en;clearTimeout(s.msg);$('#toast').className='';$('#toast').textContent='';save();draw()}
 else if(a==='mute'){s.silent=!s.silent;draw()}
 else if(a==='go')go()
 else if(a==='edit'){if(s.range){s.range=false;s.batch=1}s.old=s.phase==='report'?r:null;s.floor=s.phase==='report'?r.crit:r.frames[Math.min(r.frames.length-1,Math.floor(s.t*60))].crit;edit()}
 else if(a==='next'){if(i===11&&!s.mode){s.auto=false;visit(11)}else load((i+1)%levels.length,false,s.mode)}
 else if(a==='pause'){s.pause=!s.pause;draw()}
 else if(a==='rate'){s.speed=({1:2,2:4,4:.25,.25:.5,.5:1})[s.speed];draw()}
 else if(a==='replay'){s.prevAt=0;s.save.replayed=true;save();s.phase='run';s.speed=.25;s.pause=false;s.t=Math.max(0,(r.hit>=0?r.hit*dt:r.frames.find(f=>f.peak===r.peak).t*dt)-1.5);draw()}
 else if(a==='end')finish()
 else if(a==='reset'){s.undo.push(p);s.p=blank(l);edit()}
 else if(a==='undo'){if(s.undo.length){s.p=s.undo.pop();edit()}}
 else if(a==='fit')view.reset()
 else if(a[0]==='@'||a[0]==='^'){
  if(n<0||n>=l.n)return
  if(s.batch!==3||s.range){s.batch=1;s.range=false;}s.floor=n;if(!s.lab){s.save.lastFloor=n;save()}view.choose(n);draw()
 }else if(a[0]==='+'){
  let q=proposal(n)
  if(q===false){post(s.mode?'不符合委托限制或库存不足|Check restrictions or stock':orders[i]);return}
  if(!q){post('预算不足，先撤下其他构件|Over budget. Remove another part.');sound('fail');return}
  s.undo.push(p);s.p=q;edit();view.pop(n===5?-1:s.floor);sound('build')
 }else if(a[0]==='~'){
  if(n===0)l.site=(l.site+1)%3
  if(n===1)l.M=l.M>=7.9?5.5:Math.round((l.M+.2)*10)/10
  if(n===2)l.R=l.R>=90?10:Math.min(90,l.R+10)
  if(n===3){l.P=+([.25,.45,.75,1,1.5,2,3,4].find(a=>a>l.P)??.25)}
  wave();edit()
 }
}
const logo='<svg viewBox="0 0 64 36" width="55" fill="none" stroke="currentColor" stroke-width="3"><path d="M0 21h12l5-8 5 16L30 2l6 32 7-24 5 11h16"/></svg>'
const tools=['','M5 27V6H28V27M5 12H28M10 6V27M23 6V27','M4 5H28V27H4ZM4 5L28 27M4 27L28 5','M4 5H28V27H4ZM10 5V27M16 5V27M22 5V27','M3 29L11 21M21 11L29 3M7 20L17 10L23 16L13 26ZM16 8L25 17','M3 5H29M3 27H29M8 10H24M8 15H24M8 20H24']
function goals(){
 if(s.reverse)return '<strong>'+tr('目标 |Target ')+s.l.limit.toFixed(3)+'–'+(s.l.limit*1.3).toFixed(3)+'%</strong>'
 let l=s.l
 const gap=legal(l,s.p,0,5)&&l.budget>=12?'<br><span>'+tr(s.mode===6?'必装支座|Required base':'若隔震|If isolated')+' ≤ '+Math.round(l.travel*100)+' cm</span>':''
 return (l.roofLimit?'<span>'+tr('塔顶相对底板 ≤ 16 cm|Roof / base ≤ 16 cm')+'</span><br>':'')+'<span>'+tr('保护 |Protect ')+l.people+tr(' 人| people')+'</span><br><span>'+tr(easy()?'楼层错动比|Floor drift':'层间角|Drift')+' ≤ '+num(l.limit)+'%</span>'+(l.cap?'<br><span>'+tr(l.mount?(l.id===5?'手术室|Surgery':'接收机|Radio'):'设备|Equipment')+(l.mount?' '+(s.p.station||l.n)+'F':'')+' ≤ '+num(l.cap)+' g</span>':'')+gap
}
function condition(){
 if(s.conditions.length<=1)return ''
 return btn('record',tr('切换波 |Motion ')+(s.index+1)+' / '+s.conditions.length+' ↻','condition')
}
function scope(){
 const {l,baseline:q,trial:v}=s
 if(!s.inspect)return ''
 const m=(x,lim,suffix)=>'<b class="'+(x>lim?'red':'')+'">'+measured(x,lim)+suffix+'</b>'
 return '<section class="scope"><div>'+tr('原楼峰值瞬间 |Stock peak at ')+num(s.pin)+' s　'+tr('青线为原楼|Cyan · stock')+'</div><div>'+tr('峰值层间角 |Drift ')+measured(q.peak,l.limit)+' → '+m(v.peak,l.limit,'%')+'　'+tr('楼面 |Floor ')+num(q.acc)+' → '+m(v.acc,l.mount?Infinity:l.cap||Infinity,' g')+'</div></section>'
}
function ruler(){
 let {p,l,floor,baseline,old}=s,q=s.inspect?s.trial:old||baseline
 if(!q||l.n<3)return ''
 let marks=['·','Π','╳','▥','∕']
 let rows=q.worst.map((d,i)=>{
  let value=Math.round(Math.min(d/l.limit,1.6)*62)
  return btn('^'+i,'<b>'+marks[p.b[i]]+'</b><i style="width:'+value+'%"></i><span>'+(i+1)+'</span>',(d>l.limit?'high ':'')+(i>=floor&&i<floor+s.batch?'picked':''),'aria-label="F'+(i+1)+'"')
 }).reverse().join('')
 return '<section class="ruler"><span>'+tr(plain()?old&&!s.inspect?'上次歪斜|Last bend':'各层歪斜|Bend':s.inspect?'本案峰值|New drift':old?'上次峰值|Last drift':'原楼峰值|Stock drift')+'</span><div>'+rows+'</div><span>F'+(floor+1)+'　'+(plain()?Math.round(q.worst[floor]/l.limit*100):measured(q.worst[floor],l.limit))+'%</span></section>'
}
function proposal(n){
 const {l,p,floor,batch}=s
 if(n===5||batch===1)return legal(l,p,floor,n)?change(l,p,floor,n):false
 // A group is one transaction. Check the final net cost after all refunds.
 const q={...p,b:p.b.slice()}
 for(let f=floor;f<Math.min(l.n,floor+batch);f++){
  if(!legal(l,q,f,n))return false
  q.b[f]=n
 }
 return cost(q)>l.budget?null:q
}
function panel(){
 let {l,p,floor:f}=s
 const plans=tools.map((_,j)=>j?proposal(j):null)
 function price(j){
  const q=plans[j]
  if(q===false)return '—'
  if(s.batch>1&&j!==5)return q?(cost(q)-cost(p))+(s.save.en?'':'万'):tr('超支|Over')
  return ((j===5?p.iso:p.b[f]===j)?'✓ ':'')+costs[j]+(s.save.en?'':'万')
 }
 return '<aside class="left"><div class="row"><b>'+tr('余款 / 万|Funds / 10k')+'</b><strong>'+(l.budget-cost(p))+' / '+l.budget+'</strong></div><div class="row choose">'+btn('@'+(f-1),'−')+'<b>'+(s.batch===1?tr('选层 |Floor ')+(f+1):(f+1)+'–'+Math.min(l.n,f+s.batch)+' F')+'</b>'+btn('@'+(f+1),'+')+'</div><div class="kit">'+tools.map((d,j)=>j?btn('+'+j,'<svg viewBox="0 0 32 32"><path d="'+d+'"/></svg><span>'+tr(parts[j])+'</span><b>'+price(j)+'</b>',!legal(l,blank(l),f,j)&&plain()?'over barred':!plans[j]?'over':(j===5?p.iso:s.batch===1&&p.b[f]===j)?'on':''):'').join('')+'</div><div class="row">'+btn('undo','↶ 撤销|↶ Undo')+btn('reset','清空|Clear')+(!s.lab?btn('mentor','提示|Hint',s.helped?'on':''):'')+'</div>'+(l.mount?btn('relocate',tr(l.id===5?'手术室 → |Surgery → ':'接收机 → |Radio → ')+(f+1)+'F · '+measured(s.trial.pfa[f],l.cap)+'g','tune'):'')+(p.iso&&(s.lab||!s.mode&&[7,9,11].includes(l.id))?btn('tune',tr('支座周期 |Bearing T ')+(p.isoT||3.8)+' s ↻','tune'):'')+'<small id="note">'+tr(advice())+'</small></aside>'
}
function easy(){return !s.mode&&!s.lab&&s.i===0&&!s.save.attempts[0]}
function meter(){
 let {l,T,phase}=s
 let caption=s.bands.map(q=>num(q.T)).join(' · ')
 let flip=btn('hidePlots',s.folded?'展开波谱 ＋|Show plots ＋':'收起 −|Fold −','fold')
 return '<aside class="right'+(s.folded?' folded':'')+'">'+(phase==='edit'?'<div id="live"></div><hr>':'')+'<div class="row"><b>'+(s.lab&&!s.reverse&&phase==='edit'?btn('~3',tr('合成 |Synth ')+l.P+' s ↻','pulse'):tr('合成地震动|Synthetic'))+'</b> '+num(s.pga)+' g</div><div class="params">'+['M '+l.M.toFixed(1),l.R+' km',tr(sites[l.site])].map((a,i)=>s.lab&&!s.reverse&&phase==='edit'?btn('~'+[1,2,0][i],a+' ↻'):a).join(' ')+'</div><canvas id="signal" width="600" height="180"></canvas><div class="row"><b>'+tr(easy()?'哪些楼晃得厉害？|Which buildings sway?':'反应谱|Spectrum')+'</b> '+(easy()?'':tr('伪加速度 5%|PSA 5%'))+'</div><canvas id="spect" width="600" height="300"></canvas><div class="row"><em>'+tr('楼周期 |T₁ ')+''+num(T)+' s</em>'+'<span>'+tr('峰 |Peak ')+caption+' s</span></div>'+flip+(phase==='edit'?motionList(s,tr,btn)+'<small class="primer">'+tr('黄线是楼摆动一来回的时间。曲线越高，该周期的振子反应越强。|Yellow marks one building cycle. Higher peaks mean stronger oscillator response.')+'</small>':'')+(phase!=='edit'?'<hr><div id="live"></div>':'')+'</aside>'
}
function diagnosis(f){
 const {l,p,T,sp}=s
 if(f.single&&!f.ok)return tr('切换波，找出没过的记录。|Switch to the failed record.')
 if(!s.mode&&!s.lab&&l.id===11&&f.peak>l.limit)return tr('长波使多层同时超限，比较分布耗能。|Several floors at risk. Compare distributed damping.')
 if(Math.abs(f.base||0)>l.travel)return tr('支座移动越过了隔震缝。|Bearing travel exceeds the gap.')
 if(f.peak>l.limit){
  if(l.weak===f.crit+1)return tr('刚度突变，变形集中在开敞层。|Drift concentrates at the open floor.')
  if(s.bands.some(q=>Math.abs(T/q.T-1)<.16))return tr('楼周期接近谱峰，容易共振。|The period is near a spectral peak.')
  return tr('峰值层错动过大，注意相邻层。|Excess drift. Check adjacent floors.')
 }
 if(l.roofLimit&&f.roof>l.roofLimit)return tr('塔顶摆幅超限，试着全塔增刚。|Stiffen the tower to limit roof travel.')
 if(l.cap&&f.equip>l.cap)return tr('楼面加速度过大，设备停机。|Equipment tripped on acceleration.')
 return ''
}
function measured(v,lim){
 return v>lim&&num(v)===num(lim)?'>'+num(lim):num(v)
}
function bidButton(){
 const d=Math.floor(s.i/3),{ok,count}=tally(s.save,d)
 return btn('district',tr('三站联保 |District ')+(ok?'✓':count+'/3'),'bidlink')
}
function report(){
 if(plain())return verdict(s,{tr,btn,bid:!s.mode&&s.r.ok?bidButton():'',story:!s.mode&&s.i&&pages[s.i]?.[3],star:!s.mode&&cost(s.p)<=efficient[s.l.id]})
 let {r,old,p,l}=s,why=r.failed>=0?'结构倒塌|Collapse':r.base>l.travel?'支座超程|Travel exceeded':r.peak>l.limit?'层间角超限|Drift exceeded':r.roof>l.roofLimit?'塔顶超限|Roof travel':'设备超限|Equipment at risk'
 let result=r.ok?'通过验收|Passed':s.mode===6&&!p.iso?'缺隔震支座|Fit bearings':r.single?'其他波超限|Other motion failed':why
 let test=(label,value,lim,u)=>'<div class="measure '+(value>lim?'red':'')+'"><span>'+tr(label)+'</span><b>'+measured(value,lim)+u+'</b><span>'+num(lim)+u+'</span></div>'
 return '<aside class="left result"><h2 class="'+(r.ok?'':'red')+'">'+tr(result)+'</h2><div class="row">'+tr(r.ok?'保护 |Protected ':'未验收 |Pending ')+l.people+tr(' 人| people')+'<span>'+tr('费用 |Cost ')+cost(p)+' / '+l.budget+'</span></div><hr><div class="measure"><span></span><b>'+tr('峰值|Peak')+'</b><span>'+tr('上限|Limit')+'</span></div>'+
 test('层间角|Drift',r.peak,l.limit,'%')+'<div class="capacity">'+tr('模型倒塌线 |Model collapse ')+num(collapseLimit(l))+'%</div>'+(l.roofLimit?test('塔顶|Roof',100*r.roof,16,'cm'):'')+(l.cap?test('设备|Equip.',r.equip,l.cap,'g'):'')+(p.iso?test('支座|Base',r.base*100,l.travel*100,'cm'):'')+
 '<hr>'+tr('最大层间角 |Critical ')+(r.crit+1)+' F'+(l.cap?'<br>'+tr(l.mount?'设备位置 |Location ':'设备峰值层 |Equipment ')+((r.station??r.bad)+1)+' F':'')+(s.conditions.length>1?'<small>'+s.checked.map((q,j)=>(j+1)+' '+((q.single??q.ok)?'✓':'×')+' '+measured(q.peak,l.limit)+'% '+measured(q.equip,l.cap)+'g').join('<br>')+'</small>':'')+'<small>'+tr(old?'上次 |Last ':'原楼 |Stock ')+measured((old||s.baseline).peak,l.limit)+'%　'+measured((old||s.baseline).equip,l.cap)+' g</small>'+'<p class="explain">'+(r.ok?tr(s.lab?'试验结束|Test complete':!s.mode&&cost(p)<=efficient[l.id]?'人员安全　优选方案|Safe · Efficient':'人员安全|People protected'):diagnosis(r))+'</p>'+(r.ok&&!s.lab&&!s.mode?bidButton():'')+(r.ok&&!s.lab&&!s.mode&&pages[l.id]?'<small>'+tr(pages[l.id][3])+'</small>':'')+'</aside>'
}
function draw(){
 if(s.pro){opening.draw();return}
 let {phase:p,l,i}=s
 let top='<nav>'+btn('settings','设置|Settings')+btn('help','?')+btn('mute',s.silent?'静音|Muted':'声音|Sound')+btn('en',s.save.en?'中文':'EN')+'</nav>'
 if(p==='title')ui.innerHTML=top+'<section class="cover">'+logo+'<span class="serial">'+tr('十二站来信|TWELVE LETTERS')+'</span><h1>'+tr('抗震<br>高楼|QUAKE<br>TOWER')+'</h1>'+btn('start',Object.keys(s.save.draft).length?'继续建造|Continue':'开始建造|Build','main')+btn('list','关卡|Levels')+btn('lab','实验室|Lab')+'<div class="links">'+btn('slots',tr('档案 |File ')+s.save.slot)+btn('book',tr('签章|Journal'))+btn('intro','开场|Intro')+btn('daily','今日委托|Daily')+btn('inquest','鉴定|Forensics')+btn('inverse','压线|Inverse')+btn('credits','制作|Credits')+'</div>'+'</section>'
 else if(p==='visit')ui.innerHTML=album()
 else if(p==='field')ui.innerHTML=top+'<header>'+btn('home',logo)+btn('list',tr(l.name)+'　⌄')+'</header>'+s.f.html()
 else if(p==='help')ui.innerHTML='<section class="list guide"><div class="row"><h2>'+tr('振动台手册|Shake table')+'</h2>'+btn('close','✕')+'</div>'+[
  '点楼层，再选构件。数字为造价（万），替换退差价，单层再点拆除，多选保留同件，显示整段净费用。|Pick a floor and a part. Tap again on one floor to remove it. Groups keep matching parts and show net cost. Changes refund the original part.',
  '在楼身上下划选多层，点一种构件整段装配。叠图把两座楼停在原楼层间角峰值时刻，数字是各自截至失效或记录结束的峰值。|Swipe vertically across floors, then choose a part. Overlay freezes both at stock peak drift. Values are maxima until failure or record end.',
  crisp.touch?'单指拖动旋转，双指缩放。直接点楼层就能选。|Drag to orbit, pinch to zoom. Tap a floor to select it.':'拖动旋转，滚轮或双指缩放。方向键换层，1–5 安装。|Drag to orbit. Scroll or pinch to zoom. Arrows select floors, 1–5 install.',
  crisp.touch?'试震时拖下方时间轴，检查失效瞬间。|Drag the time bar during a test to find the failure.':(s.save.key||'Space')+' 试震或暂停。拖时间轴检查失效瞬间。|'+(s.save.key||'Space')+' starts or pauses the test. Scrub through the failure.',
  '反应谱表示不同周期振子的晃动强度。PSA 为伪加速度，阻尼比 5%。黄线标楼的基本周期，靠近谱峰时留意共振。|PSA shows oscillator response at 5% damping. The yellow T₁ marker shows building period. Near a peak, watch for resonance.',
  '层间角约等于相邻两层的水平错动量除以层高。增刚可缩短周期，阻尼耗能，支座可延长周期但占用隔震缝。|Drift is the relative floor offset divided by storey height. Stiffening shortens the period, damping dissipates energy and bearings need clearance.',
  '白点标出全波主峰和分离的显著次峰。多波的百分数是本案最紧指标与上限之比，向上取整，倒塌后停止计算。|Dots mark the main and a separated secondary peak of the complete motion. Percentages show the governing demand / limit rounded up, stopping at collapse.',
  '红条标记曾超限的楼层。设备看楼面加速度，支座行程看各站要求。|Red marks drift violations. Check equipment and bearing travel limits.',
  '实验室可点震级、距离、场地与合成波主周期。同一栋楼，试试不同场地。|In the lab, tap magnitude, distance, site and pulse period to vary the motion.',
  '教学模型，仅作方案比较。|Educational model only.'
 ].map(a=>'<p>'+tr(a)+'</p>').join('')+'</section>'
 else if(p==='list'){
  let k=s.lab?0:s.pick||0,count=levels.filter((v,j)=>s.save.best[12*k+j]!=null).length
  ui.innerHTML='<section class="list atlas"><div class="row"><h2>'+tr('十二站 |Stations ')+count+'/12　<em>'+tr(routes[k][0])+'</em></h2>'+btn('close','✕')+'</div>'+
  (s.lab?'':'<div class="tracks">'+routes.map(([a],j)=>btn('!'+j,a,k===j?'on':'')).join('')+'</div><p>'+tr(routes[k][1])+'</p>')+
  levels.map((v,j)=>{let b=s.lab?null:s.save.best[12*k+j];return btn('#'+j,'<em>'+pad(j+1)+'</em><div>'+tr(v.name)+'<small>'+tr(k||s.lab?pages[j][0]:orders[j]).split('　').at(0)+'</small></div><span>'+(b!=null?(!k&&b<=efficient[j]?'★ ':'✓ ')+b:mission(j,k).n+' F')+'</span>')}).join('')+'</section>'
 }
 else{
  ui.innerHTML=top+'<header>'+btn('home',logo)+btn('list',(s.reverse?tr('逆向|Inverse'):s.lab?tr('实验室|Lab'):pad(i+1))+'　'+tr(l.name)+'　⌄')+'</header>'+
  (p==='edit'?s.reverse?booth(s,{btn,tr}):panel()+ruler()+scope():p==='report'?s.reverse?output(s,{tr}):report():'<div class="time"></div><aside class="left damage"></aside>')+meter()+(plain()?gauges(s,{tr,btn}):s.lab||s.reverse?'':btn('expert','收起数据|Hide data','datatab'))+
  (p==='edit'&&!s.lab&&!(plain()&&!s.i&&!s.mode)?'<div class="ticker">'+tr(pages[i][0])+'　/　'+tr(s.mode?routes[s.mode][0]:tr(orders[i]).split(/　|\. /)[0])+'</div>':'')+'<footer>' +(s.reverse&&p!=='run'?btn('returnWork','回施工|Build')+(p==='edit'?btn('go','▶　试震|▶　Test','main'):btn('replay','慢放|Replay')+btn('edit','再调|Retune','main')+btn('invnext','下一栋|Next')):p==='edit'?condition()+btn('inspect','叠图|Overlay',s.inspect?'on':'')+(l.n>=8?btn('batch',s.batch===1?'单层|Single':s.batch+' F',s.batch>1?'on':''):'')+(s.lab?btn('inquest','鉴定|Forensics'):!s.mode?btn('again','支线|Field','fieldbtn'):'')+btn('fit','⤢ 复位|⤢ Fit')+btn('go','▶　试震|▶　Test','main'):p==='run'?'<span class="reel">'+num(s.t)+' / '+num(s.len)+' s'+'</span><input type=range min="0" step=".01" max="'+s.len+'" value="'+s.t+'">'+btn('pause',s.pause?'▶':'Ⅱ')+btn('rate',s.speed+'×')+btn('end','结算|Result')+btn('edit','改造|Edit','fastedit'):condition()+btn('replay','慢放|Replay')+btn('edit','重新设计|Refit',s.r.ok&&!s.lab?'':'main')+(s.r.ok&&!s.lab?(s.mode?'':btn('inverse','压线|Inverse'))+btn('contracts','委托|Jobs')+btn('next',i===11&&!s.mode?'拆信|Letter':'下一站|Next','main'):''))+'</footer>'
  meterDraw()
 }
 ui.className='mode-'+p+(plain()?' plain':'')+(plain()&&!s.mode&&!s.i&&s.save.best[0]==null&&p==='edit'?' starter':'');document.documentElement.lang=s.save.en?'en':'zh'
}
let last=-1
function meterDraw(){
 let {phase:p,r,l,t}=s,edit=p==='edit'
 t=Math.max(0,t);let f=r?.frames[r.hit>=0&&t>=r.hit*dt?r.frames.length-1:Math.min(r.frames.length-1,Math.floor(t*60))],at=edit?0:Math.min(Math.round(t/dt),r.hit<0?s.ag.length-1:r.hit)
 const plot=(id,data,yellow)=>{
  let c=$(id),ct=c.getContext('2d'),w=c.width,h=c.height
  ct.clearRect(0,0,w,h);ct.lineWidth=1;ct.strokeStyle='#c7d3d247';ct.beginPath()
  for(let i=0;i<=12;i++){ct.moveTo(i*w/12,0);ct.lineTo(i*w/12,h)}
  for(let i=0;i<=6;i++){ct.moveTo(0,i*h/6);ct.lineTo(w,i*h/6)}ct.stroke()
  for(let j of [0,1]){
   ct.lineWidth=j?3:2;ct.strokeStyle=j?'#c1f7eb':'#9db6b589';ct.beginPath()
   data(ct,j,w,h);ct.stroke()
  }
  ct.fillStyle='#ffdb53';ct.fillRect(w*yellow-2,0,4,id==="#spect"?h*.82:h)
  ct.font='35'+'px sans-serif';ct.fillStyle='#fff'
  if(id==='#spect'){
   for(let q of s.bands){
    ct.beginPath();ct.arc(w*s.spec.indexOf(q)/120,h*(.83-.77*q.max/s.max),8,0,Math.PI*2)
    ct.fillStyle='#fff';ct.fill();ct.strokeStyle='#0b1d24';ct.stroke()
   }
   ct.fillStyle='#fff';ct.fillText(num(s.max)+' g',s.bands.some(q=>q.T<.31)?w-130:5,39);ct.fillText('0.1 s',4,h-5);ct.fillText('6 s',w-68,h-5);ct.fillText('1',w*Math.log(10)/Math.log(60)-9,h-5)}
  else{ct.fillText('0',3,h-5);ct.fillText('16 s',w-91,h-5)}
 }
 plot('#signal',(ct,j,w,h)=>{for(let i=0;i<=(j&&!edit?at:s.ag.length-1);i+=2)ct.lineTo(i*w/(s.ag.length-1),h*(.5-.46*s.ag[i]/g/s.pga))},at/(s.ag.length-1))
 plot('#spect',(ct,j,w,h)=>s.spec.forEach((a,i)=>ct.lineTo(w*i/120,h*(.83-.77*(j&&!edit?a.psa[at]:a.max)/s.max))),Math.log(s.T*10)/Math.log(60))
 let live=$('#live')
 if(edit&&s.reverse)live.innerHTML=goals()
 else if(edit)live.innerHTML='<div class="target"><b>'+tr('验收目标|Targets')+'</b>'+goals()+'</div>'+'<small>'+tr(s.old?'上次 |Last ':'原楼 |Stock ')+((s.old||s.baseline).crit+1)+'F　'+measured((s.old||s.baseline).peak,l.limit)+'% / '+measured((s.old||s.baseline).equip,l.cap)+' g</small>'
 else{
  let label=(txt,v,lim,u)=>'<div class="row '+(lim&&v>lim?'red':'')+'">'+tr(txt)+'<b>'+(lim?(v>lim?tr('超限 |High '):'✓ '):'')+measured(v,lim)+u+'</b></div>'
  live.innerHTML=p==='report'&&innerHeight>520&&innerWidth>760?'<div class="summary">'+tr(s.reverse?'压线试验|Inverse':r.ok?'验收完成|Test passed':r.hit>=0?'失效时刻 |Failure ':'需改造|Refit needed')+(r.hit>=0?num(r.hit*dt)+' s':'')+'</div>':label('层间角峰值|Peak drift',f.peak,l.limit,'%')+label(l.cap?'设备|Equipment':'楼面峰值|Floor peak',f.equip,l.cap,' g')+(l.roofLimit?label('塔顶|Roof',100*f.roof,16,' cm'):'')+(s.p.iso?label('支座|Travel',100*(p==='report'?r.base:Math.abs(f.base)),100*l.travel,' cm'):'')+'<small>'+tr('变形放大 |Drift scale ')+view.mag+'×</small>'
  if(p==='run'){
   ui.classList.toggle('failed',r.hit>=0&&at>=r.hit);let dam=$('.damage')
   let ds=f,upper=Math.max(l.limit*1.22,ds.peak*1.04)
   let maxes=s.currents??=[]
   if(at<(s.prevAt||0)||!s.prevAt)maxes=s.currents=Array(l.n).fill(0)
   for(let k=s.prevAt<=at?s.prevAt+1:0;k<=at;k++)for(let j=0;j<l.n;j++)maxes[j]=Math.max(maxes[j],Math.abs(r.paths[k*l.n+j]))
   s.prevAt=at
   dam.innerHTML=plain()?bends(maxes,at):'<div class="row"><b>'+tr('层间峰值|Peak drift')+'</b> ≤ '+num(l.limit)+'%</div><div class="bars" style="--lim:'+l.limit/upper*100+'%">'+Array.from({length:l.n},(_,j)=>{
    let i=l.n-1-j,d=maxes[i],frac=d/l.limit
    return '<div><small>'+(i+1)+'</small><span><i style="width:'+d/upper*100+'%;background:'+(r.first[i]<=at?'#ff7952':'#9cdad2')+'"></i></span><small>'+measured(d,l.limit)+'</small></div>'
   }).join('')+'</div>'+tr('峰值层 |Peak ')+(ds.crit+1)+' F'+(s.reverse?'<div class="explain">'+tr('目标 |Target ')+l.limit.toFixed(3)+'–'+(l.limit*1.3).toFixed(3)+'%</div>':diagnosis(f)?'<div class="explain">'+diagnosis(f)+'</div>':'')+(l.cap?'<small>'+tr(l.mount?(l.id===5?'手术室|Surgery':'接收机|Radio'):'设备|Equipment')+(l.mount?' '+(s.p.station||l.n)+'F':'')+' ≤ '+num(l.cap)+' g</small>':'')
   $('.reel').textContent=num(t)+' / '+num(s.len)+' s';$('input').value=t;$('.time').textContent=plain()?(r.hit>=0&&t>=r.hit*dt?tr('第 |Floor ')+(r.failed+1)+tr(' 层先断| broke first'):num(t)+' s'):(r.hit>=0&&t>=r.hit*dt?tr('失效 |Failure ')+num(r.hit*dt)+' s　'+tr('倒塌演示|Collapse'):num(t)+' s')}
 }
}
// The same storey bars without figures. The line marks the limit.
function bends(maxes,at){
 const {l,r}=s,top=Math.max(l.limit*1.22,Math.max(...maxes)*1.04),gone=r.hit>=0&&at>=r.hit
 return '<b>'+tr('每层歪了多少|How far each floor bends')+'</b><div class="bars" style="--lim:'+l.limit/top*100+'%">'+Array.from({length:l.n},(_,j)=>{
  const i=l.n-1-j
  return '<div><small>'+(i+1)+'</small><span><i style="width:'+maxes[i]/top*100+'%;background:'+(r.first[i]<=at?'#ff7952':'#9cdad2')+'"></i></span><small></small></div>'
 }).join('')+'</div><div class="explain">'+(gone?tr('先断的是第 |Floor ')+(r.failed+1)+tr(' 层| broke first'):tr('过了竖线就不合格|Past the line means a fail'))+'</div>'
}
function range(a,b){
 s.floor=Math.min(a,b);s.batch=Math.abs(b-a)+1;s.range=s.batch>1
 if(!s.lab){s.save.lastFloor=s.floor;save()}
 view.choose(s.floor);draw()
}
let dragFloor=null,dragMoved=false
ui.onpointerdown=e=>{
 let b=e.target.closest('.ruler button')
 if(!b)return
 dragMoved=false;dragFloor=+b.dataset.a.slice(1)
 ui.setPointerCapture(e.pointerId)
}
ui.onpointermove=e=>{
 if(dragFloor==null)return
 let box=$('.ruler>div').getBoundingClientRect()
 let end=Math.max(0,Math.min(s.l.n-1,Math.floor((box.bottom-e.clientY)*s.l.n/box.height)))
 if(end!==dragFloor||dragMoved){dragMoved=true;range(dragFloor,end)}
}
ui.onpointercancel=()=>dragFloor=null
ui.onpointerup=e=>{
 if(dragFloor==null)return
 if(!s.range||!dragMoved)range(dragFloor,dragFloor)
 dragFloor=null
}
ui.onclick=e=>{
 let dial=e.target.closest('.dial')
 if(dial&&s.phase==='field'&&s.i===0){let r=dial.getBoundingClientRect();act(':'+(100+Math.round((e.clientX-r.left)/r.width*120)));return}
 let a=e.target.closest('button')?.dataset.a;if(a)act(a)}
ui.onpointerover=e=>{
 let a=e.target.closest('button')?.dataset.a;if(a?.[0]!=='+'||!$('#note'))return
 let j=+a[1],q=proposal(j),box=$('#note')
 if(q===false){box.textContent=tr(s.mode?'工法受限或库存不足。|Restricted or out of stock.':orders[s.i]);return}
 if(!q){box.textContent=tr('余款不足，拆除可退款。|Over budget. Remove a part.');return}
 if(plain()){box.textContent=tr((j===5?s.p.iso:s.batch===1&&s.p.b[s.floor]===j)?'再点一下拆掉，退钱。|Tap again to remove it for a refund.':uses[j]);return}
 const changeT=period(model(s.l,q))-s.T
 box.textContent=tr((j===5?s.p.iso:s.batch===1&&s.p.b[s.floor]===j)?'拆除后 |Remove ':j===5?'支座限移 |Travel ':note[j])+(j===5&&!s.p.iso?Math.round(s.l.travel*100)+' cm':'')+' · '+tr('周期 |Period ')+(changeT>0?'+':'')+num(changeT)+' s'
}
ui.onpointerout=e=>{if(e.target.closest('button')?.dataset.a?.[0]==='+'&&$('#note'))$('#note').textContent=tr(advice())}
ui.oninput=e=>{s.t=+e.target.value;s.pause=true;$('[data-a=pause]').textContent='▶';meterDraw()}
onkeydown=e=>{
 if(menu.keyboard(e))return
 if(s.pro){if([' ','Enter'].includes(e.key)||/^[1-9]$/.test(e.key)){e.preventDefault();if(!e.repeat)opening.key(e.key)}return}
 if((s.save.key&&s.save.key!=='Space'?e.key===s.save.key:e.key===' ')&&s.phase!=='field'){e.preventDefault();act(({title:'start',visit:'tour',edit:'go',run:'pause',report:'edit',list:'close',help:'close'})[s.phase]);return}
 if(s.phase==='edit'){
  if(s.reverse){let z=['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].indexOf(e.key);if(z>=0)act('dial'+z);return}
  if('12345'.includes(e.key))act('+'+e.key)
  if(e.key.startsWith('Arrow'))act('@'+(s.floor+(['ArrowRight','ArrowUp'].includes(e.key)?1:-1)))
 }
}
function tick(d){
 if(s.modal)return;music(s);s.clock+=d;if(s.pro){opening.tick(d);view.paint(s,d);return}if(s.phase==='field')s.f.tick(d)
 if(s.phase==='visit'&&s.auto&&s.clock-s.visitedAt>7)visitStep(1)
 if(s.phase==='run'&&!s.pause){
  let t=s.t;s.t+=d*s.speed
  if(s.r.hit>=0&&t<s.r.hit*dt&&s.t>=s.r.hit*dt)sound('crash')
  if(s.t>=s.len)finish()
  else if(Math.abs(s.t-last)>.049){meterDraw();last=s.t;sound('rumble',Math.abs(s.ag[Math.min(Math.floor(s.t/dt),s.ag.length-1)])/g)}
 }
 view.paint(s,d)
}
const opening=intro(s,{btn,tr,save,sound,view,post,leave(first){s.pro=null;s.save.pro=1;save();if(first)load(0);else act('home')}})
const menu=desk(s,{btn,tr,save,draw,act,view,load,post})
window.game={s,act,view,tick,load,draw}
await view.init(s,(n,b)=>{if(s.pro){opening.pick(n);return}if(s.phase==='edit'&&!s.reverse)b==null?act('@'+n):range(n,b)})
if(params.get('intro')!=='0'&&(fresh(s.save)||params.get('intro')==='1'))opening.begin();else{view.title();draw()}
tick(0);window.ready=true
let prev=performance.now()
function frame(now){menu.pad();if(!window.freeze)tick(Math.min(.08,(now-prev)/1000));prev=now;requestAnimationFrame(frame)}
requestAnimationFrame(frame)
