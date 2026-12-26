import {menus,record} from './menu-savee0e86a83a7.mjs'
import {pad} from './pad.mjs'
import {titles,retryTask,create,play,panel,dispatch,reliefPanel} from './tasks.mjs'
import {story} from './story.mjs'
import {orchestra} from './sound.mjs'
import {escortText,icon,work,teach,report} from './ui.mjs'
import {needsEscort,launch,homes,mission,required,convoy,charter,contracts,names,wards,days,day,start,weather,preview,effects,cost,ember,tomorrow,select,night,answer,advance,near,quota} from './game.mjs'
import {setup} from './scene.mjs'
const $=id=>document.getElementById(id),par=new URLSearchParams(location.search)
let opt=JSON.parse(window.__saveStore.emberOpt||'null')||{en:!!window.startEnglish,q:innerWidth<900?0:1,vol:60,big:false,safe:false,still:false,keys:'123456sznt'}
const L=t=>String(t).split('|')[+opt.en]??String(t).split('|')[0]
const B=(key,t,cl='',tip='')=>`<button data-a="${key}" class="${cl}" data-tip="${L(tip)}">${L(t)}</button>`
// No journal in any slot: nobody has played here yet, so begin with the fire and leave the menu for later.
const fresh=![0,1,2].some(i=>window.__saveStore['ember'+i])&&!window.__saveStore.emberJournal
let s=start(),mode=fresh?'open':'home',dig=false,slot=Number(window.__saveStore.emberSlot||0),checkpoint,undo,toastT
if(opt.keys.length<10)opt.keys='123456sznt'
const menu=menus(L,B,icon,opt)
const scene=await setup($('city'),opt,par)
const sound=orchestra(opt,par.get('mute')==='1',()=>({mode:mode==='open'?'home':mode,s}))
function toast(t){$('toast').textContent=L(t);clearTimeout(toastT);toastT=setTimeout(()=>$('toast').textContent='',2200)}
function save(){window.__saveStore['ember'+slot]=JSON.stringify({s,checkpoint,undo});window.__saveStore.emberSlot=slot}
function load(){let v=JSON.parse(window.__saveStore['ember'+slot]||'null');if(v){s=v.s;checkpoint=v.checkpoint;undo=v.undo;mode='';dig=false}}
function begin(v){s=v;checkpoint=structuredClone(s);undo=null;dig=false;mode='';save()}
function depart(){
 const v=start(Number(par.get('seed'))||Math.floor(Math.random()*100000000)+1,1),kept=scene.open.saved
 v.guide=1;if(kept>0)v.left=7-kept
 // The street you left dark is one night colder. The total is the same as any other new campaign.
 if(kept===4){v.cold[4]=0;v.cold[3]=1}
 scene.open.stop();begin(v)
}
const lost=()=>scene.open.saved===3?4:3
function prelude(){
 const p=scene.open.phase,spot=(i,name,who)=>B('f'+i,'<b>'+L(name)+'</b>'+(who?'<small>'+L(who)+'</small>':''),'spot s'+i+(who?'':' bare'))
 const line=p==='first'?'把火送过去|Carry the fire over':p==='pick'?'煤只够再点一处|Coal enough for one more':p==='cross'?(lost()===4?'工场黑了，他们提着灯过桥来|The Works went dark. They are crossing with lanterns.':'温室黑了，孩子们提着灯过桥来|The Gardens went dark. The children are crossing with lanterns.'):''
 return '<div class="prelude '+p+'"><nav>'+B('lang','English|中文')+B('skip','直接开始|Skip')+'</nav>'+(p==='spread'?'<h1>'+L('烬河来信|Cinderwater')+'</h1>':'')+(line?'<p>'+L(line)+'</p>':'')+
 (p==='first'?spot(0,''):p==='pick'?spot(1,'温室|Gardens','六个孩子|six children')+spot(2,'工场|Works','修屋的父子|the roofer & his son'):'')+'</div>'
}
function coach(w,p){
 if(!s.d)return !p.includes(1)?[p.length?'医馆还黑着|The Hospice is still dark':'火只烧一夜，再点亮医馆|A fire lasts one night. Light the Hospice again.','p1']:p.length<2?['向左拖到煤栈，明早多两块煤|Drag left to the Coal Yard for 2 more coal.','p0']:['够了，过夜|That will hold. End the night.','night']
 const best=plan(),name=i=>L(wards[i])
 if(!best)return [L('火只能接到旁边，够不着红旗了，撤回一步|Fire only passes next door, and the flag is out of reach. Take one back.'),'undo']
 if(best.clear>=0&&best.clear!==s.clear)return dig?[L('点|Tap the ')+name(best.clear)+L('|.'),'p'+best.clear]:[name(best.clear)+L('的屋顶要塌了，点扫雪|: the roof is about to give. Tap Clear.'),'clean']
 // Third night: the shovel is the only new thing. Where the fire starts is the player's choice; from there, point the way to the flag.
 if(s.d===2)return [!p.length?L('还有 |')+s.coal+L(' 块煤，今晚救哪里，你来定| coal left. Tonight, you decide who gets it.'):!p.includes(w.flag)?'红旗那处还黑着，接过去|The flag is still dark. Link that way.':'看右上居民，掉得最少就过夜|Watch Lives, top right. Lose as few as you can, then end the night.',p.length&&!p.includes(w.flag)?'p'+best.path[p.length]:'']
 const rest=best.path.slice(p.length);if(!rest.length)return ['够了，过夜|That will hold. End the night.','night']
 const cold=preview(s).f.cold,goal=rest.find(i=>i===w.flag||cold[i]>=3)??rest[0]
 if(goal!==rest[0]&&(goal===w.flag||cold[goal]>=3))return [L('先接|Link the ')+name(rest[0])+L('，再接到| first. That is the way to the ')+name(goal)+L('|.'),'p'+rest[0]]
 if(s.d===1&&goal===s.left)return [goal===4?'修屋的父子回到工场了，别让他们再冻一夜|The roofer and his son are home at the Works. Don’t leave them cold again.':'孩子们回到温室了，别让他们再冻一夜|The children are home at the Gardens. Don’t leave them cold again.','p'+goal]
 return [goal===w.flag?name(goal)+L(cold[goal]>=3?'在求援，再冻一夜就会伤人| needs help. One more cold night will cost lives.':'在求援，先点它| needs help tonight. Light it.'):cold[goal]>=3?name(goal)+L('再冻一夜就会伤人，接过去|: one more cold night will cost lives. Link it.'):L('再接上|Link the ')+name(goal)+L('，| too: ')+L(work[goal]),'p'+rest[0]]
}
// The advice for the first three nights is worked out with the real rules, from wherever the player has got to.
function plan(){
 const w=weather(s),keep=[s.path,s.clear];let best=null,top=-1e9
 const go=p=>{
 if(p.includes(w.flag))for(let c=-1;c<6;c++){
 s.path=p;s.clear=c;const r=preview(s),v=r.pop*10+Math.min(9,r.food)*3+Math.min(9,r.coal)*2-r.f.cold.reduce((a,n)=>a+n*n,0)*.6-(c<0?0:c===keep[1]?.05:.1)
 if(v>top){top=v;best={path:p,clear:c}}
 }
 if(p.length<4)for(let i=0;i<6;i++)if(!p.includes(i)&&(!p.length||near(p.at(-1),i,w))&&cost(s,[...p,i])<=s.coal)go([...p,i])
 }
 go(keep[0]);[s.path,s.clear]=keep;return best
}
function delta(n){return n===0?'':`<b class="${n<0?'minus':'plus'}">${n>0?'+':''}${n}</b>`}
function position(){
 let pins=document.querySelectorAll('.pin')
 if(mode==='open')document.querySelectorAll('.spot').forEach(e=>{let i=+e.dataset.a[1],[x,y]=scene.spot(i);e.style.left=x.toFixed(2)+'%';e.style.top=y.toFixed(2)+'%';e.classList.toggle('near',scene.open.near()===i)})
 if(!pins.length)return

 const span=$('crossing')
 if(span){
  const [x,y]=scene.crossing()
  span.style.left=x+'%';span.style.top=y+'%'
 }
 pins.forEach((e,i)=>{
 let [x,y]=scene.point(i)
 if(innerHeight<=560&&innerWidth>innerHeight)y=Math.min(y,100-100*Math.min(15,Math.max(12,innerWidth*.018))*6.35/innerHeight)
 e.style.left=x.toFixed(2)+'%';e.style.top=y.toFixed(2)+'%'

 })

}
function settings(){
 document.body.classList.toggle('large',opt.big)
 document.body.classList.toggle('safe',opt.safe)
 document.body.classList.toggle('still',opt.still)
 document.documentElement.lang=opt.en?'en':'zh'
 document.title=L('烬河来信|Cinderwater')
 window.__saveStore.emberOpt=JSON.stringify(opt)
}
settings()
function ledger(){
 const now=preview(s).f,next=tomorrow(s)
 const row=(t,f)=>f?.causes?'<h3>'+L(t)+'　'+f.before+' → '+f.after+'</h3><p>'+report(f,L)+'</p>':''
 return '<h2>'+B('back','‹','arrow')+L('城防账簿|Watch ledger')+'</h2>'+row('昨夜实录|Last night',s.last)+row('今夜预估|Tonight',now)+
 '<p>'+L('居民上限 |Population cap ')+homes(s)+'　'+L('章内第 |Night ')+(s.d+1)+' / '+days[s.c]+'</p>'+
 (s.c?'<p>'+L('现场在首夜、第四夜、末夜。已完成 |Missions on nights 1, 4 and last. Completed ')+(s.calls||0)+L(' 次，至少 | of ')+required(s)+L(' 次。| required.')+'</p>':'')+
 (s.escort||launch(s)?'<p>'+escortText(s,now,L)+'</p><p>'+L('护送从标“起”的街点火，走到“到”即可。不够远可先走一段，明夜从新末站续接。未从起点出发，队伍原地等。|Start at Go and pass To. Stop partway to move the group to your last ward. Start elsewhere and they wait.')+'</p>':'')+
 (next?'<h3>'+L('明夜新雪|Next snowfall')+'</h3><p>'+next.snow.map((n,i)=>n?L(wards[i])+' +'+n:'').filter(Boolean).join('　')+'</p>':'')+
 '<p>'+L('本局编号 |Seed ')+s.seed+'</p>'+B('back','回到城里|Return','primary')
}
function paint(){
 let w=weather(s),p=s.path,net=preview(s),{f,ok:success}=net,fx=effects(s),fire=ember(s),next=tomorrow(s)
 const g=s.guide&&!s.c&&!mode?s.d:9,tip=g<3?coach(w,p):null
 document.body.classList.toggle('g0',g===0);document.body.classList.toggle('g1',g===1||g===2);document.body.classList.toggle('g2',g===2)
 let H=$('hud'),M=$('modal');H.innerHTML=M.innerHTML=''
 if(mode==='open')H.innerHTML=prelude()
 else if(mode||s.status!=='play'){
 let k=mode||s.status
 let content=k==='note'?'<h2>'+L(s.last?.ok?'第一夜守住了|The first night held':'天亮了|Morning')+'</h2><p>'+L('阿榛说，春天还要一百天。你把灯点着，我就认得回家的路。|Hazel says spring is a hundred days off. Keep the lamps lit, and I’ll find my way home.')+'</p>'+B('back','收好信|Keep the letter','primary'):k==='ledger'?ledger():k==='task'?panel(s.task,L,B,icon):k==='view'?B('back','回到城楼|Overlook'):menu.body(k,s,slot)??story(k,s,L,B,icon,quota)
 if(k==='task'&&!s.done)content+=B('defer','暂放求援，过夜放弃|Defer until nightfall','minor')
 M.innerHTML=(k==='task'?reliefPanel(s,L,B,icon):'')+'<section class="sheet '+k+'">'+content+'</section>'
 }else{
 const res=(key,t,n,net)=>`<span class="res">${icon(key)}<small>${L(t)}</small> ${n}${g===0&&!p.length?'':delta(net)}</span>`
 const escort=escortText(s,f,L)
 const q=s.escort||f.trip.next
 const label=(t,i)=>{
 let hot=p.includes(i),risk=f.cold[i]>=3||f.snow[i]>=4,open=p.length>0&&!hot&&near(p.at(-1),i,w)&&cost(s,[...p,i])<=s.coal&&p.length<4
 return B('p'+i,`<em>${opt.keys[i]}</em>${i===w.flag?icon('flag'):''}${s.mode===3&&w.other===i?'<u>'+icon('flag')+'</u>':''}${s.mode===2&&w.depot===i?icon('food'):''}${convoy(s)&&i===w.other?icon('sled'):''}${L(t)}${s.shelter?.[i]?'<u>'+L('暖|H')+s.shelter[i]+'</u>':''}${i===fire?'<i class="ember">'+icon('fire')+'</i>':''}${i===w.wind?icon('wind'):''}${q?.at===i?'<strong>'+L('起|Go')+'</strong>':q?.to===i?'<strong>'+L('到|To')+'</strong>':''}<small>${g===0?(i===4?'':L(work[i])):g===1?icon('cold')+L('冻 |Cold ')+f.cold[i]+' / 3':`${icon('cold')}<span>${L('冻|Cold ')}</span>${f.cold[i]}　${icon('snow')}<span>${L('雪|Snow ')}</span>${f.snow[i]}`}</small>`,'pin '+(tip?.[1]==='p'+i?'next ':'')+(hot?'hot ':open?'open ':'')+(risk?'risk ':'')+(s.clear===i?'cleared':''),L(work[i]).replace('+2',i===1?'+'+fx.heal:'+2').replace('−1','−'+fx.clear)+(w.wind===i?L('　风耗 |  Wind cost ')+fx.wind:'')+'　'+L('今夜降雪 +|New snow +')+w.snow[i]+'　'+L('冻 3 损 |Cold 3 costs ')+fx.freeze+L(' 人，雪 4 损 | lives, snow 4 costs ')+fx.fall+L(' 人| lives'))
 }
 let help=L(dig?'点一街清空今夜积雪，随时可重选。|Choose one roof to clear. You can change your mind.':!s.c?teach[s.d]:s.done?'照亮旗旁街区，保住今夜求援。|Light the flag to secure the night.':'完成现场并照亮旗旁街区。|Resolve the task and light the flag.')
 if(s.c&&!dig&&!mission(s))help=convoy(s)?L('末站选|End at ')+L(wards[w.other])+L('领两煤两粮，或在别处搭暖棚保暖两夜。| for 2 coal & food, or shelter another last stop for 2 nights.') : L('风雪夹击！照亮工场，清另一处危楼。|Twin drifts! Light the works, clear a roof.')
 if(mission(s)&&!dig)help=s.defer?L('已暂放，回现场可续玩或付煤重试。|Deferred. Resume or spend coal to retry.'):(L(s.done?'应援就绪，记得接旗。|Ready. Light the flag.':'完成现场并照亮旗旁街区。|Solve the task and light the flag.'))
 if(!s.c&&s.d===1&&!p.length)help=L('也能从温室屋顶向右拖到工场和炭窑。三夜没火会冻伤。|Drag from Gardens to Works and Kilns. Cold hurts after three nights.')
 if(!s.c&&!s.d&&p.length)help=L(success?'看上方明早收支，接火至多四街。选过夜结算。|Preview tomorrow above. Link up to four, then end the day.':'旗旁街区必须接火。点亮的街区可点回退。|Light the flag. Tap a lit ward to rewind.')
 if(escort&&!dig)help=escort
 if(tip)help=L(tip[0])
 let outlook=fire>=0?L('煤车失约，从|No delivery. Start at ')+L(wards[fire])+L('续火省一煤| to save 1 coal'):next?L('明夜　|Next　')+L(wards[next.flag])+(next.short?L('求援，末站留火| · leave embers at last stop'):L(next.ice?' · 冰路| · ice':' · 木桥 | · bridge ')+(next.ice?'':next.bridge+1)):''
 if(s.d===1&&!s.c)outlook=L('明夜断煤，从今晚末站续火省一煤|No drop tomorrow. Relight the last stop to save 1 coal.')
 if(next&&innerWidth>850){
 const snow=Math.max(...next.snow)
 outlook+='　'+L('明雪 |Snow ')+L(wards[next.snow.indexOf(snow)])+' +'+snow
 }
 const past=s.last?.causes?s.last:null
 let log=past?L('昨夜 |Last ')+past.before+' → '+past.after+'　'+report(past,L):L('账簿　查看今夜损益|Ledger · preview tonight')
 const req=L('已守 |Saved ')+s.wins+L(' 夜，需 | of ')+quota(s)+L(' 夜| nights')
 const calls=s.c?L('　现场 |　Missions ')+(s.calls||0)+L(' 次，需 | of ')+required(s)+L(' 次|'):''
 H.innerHTML=`<header>${B('pause',icon('pause'),'unit', '暂停|Pause')}<div class="date">${L('第 '+day(s)+' 日|Day '+day(s))} <small>/ 100</small></div><strong>${L(names[s.c])}</strong>
 <div class="grow"></div>${res('coal','煤|Coal',s.coal,net.coal-s.coal)}${res('food','粮|Food',s.food,net.food-s.food)}${res('pop','居民|Lives',s.pop,net.pop-s.pop)}
 <i style="width:${day(s)}%"></i></header>
 <aside>${icon('flag')} ${L('守住|Save')} ${L(wards[w.flag])} ${w.phase&&!s.c?L('并接三街|Link 3+'):''} ${success?'✓':''}　<b>${req+calls}</b> <span>${L(w.ice?'冰路贯通|Ice roads':'木桥 |Bridge ')+(w.ice?'':w.bridge+1)}</span></aside>
 ${!w.ice?'<div id="crossing">'+L('木桥 |Bridge ')+(w.bridge+1)+'</div>':''}
 ${s.c?'<div class="charter '+(charter(s)?'met':'')+'">'+(charter(s)?'✓ ':'')+L(contracts[s.c])+'　'+(f.waived?L('与旗冲突，免罚|Flag conflict · waived'):s.c>=2?L('违约 −|Miss −')+(w.storm?8:3)+L(' 人| lives')+' · ':'')+(f.waived?'':L([1,8,10].includes(s.c)?'守旗 +2 粮|Flag +2 food':'守旗 +1 煤|Flag +1 coal'))+'</div>':''}
 ${outlook?'<div class="outlook '+(fire>=0?'short':'')+'">'+(fire>=0?icon('fire'):icon('flag'))+outlook+'</div>':''}
 ${B('ledger',icon('mail')+log,'history','查看逐街损失与明夜新雪|Show losses by ward & snowfall')}
 <div class="compactCost">${icon('fire')}${cost(s)} / ${s.coal}</div>
 ${s.c&&s.diff&&s.escorted!==undefined?'<div class="crossings '+(needsEscort(s)?'':'met')+'">'+L('护送 |Escort ')+s.escorted+L(' 队，需一队| · need 1')+'</div>':''}
 ${wards.map(label).join('')}
 <footer>${B('view',icon('eye'),'unit','到河边看一看|Street view')}${B('clean',icon('clean')+L('扫雪|Clear')+(s.clear<0?'':' ✓'),(dig?'active':'')+(tip?.[1]==='clean'?' next':''),'选一条街清雪|Clear one roof')}${B('undo',icon('undo'),'unit'+(tip?.[1]==='undo'?' next':''),'撤回一步|Undo last link')}
 ${mission(s)?B('task',L(titles[s.c])+(s.done?' ✓':''),s.done?'':'primary'):''}<div class="grow ${f.trip.lost?'danger':escort?'guidance':''}">${help}</div><span class="cost">${icon('fire')}${cost(s)} / ${s.coal}</span>${B('night',icon('night')+L('过夜|End day'),'primary'+(tip?.[1]==='night'?' next':''))}</footer>`

 }
 scene.focus(mode==='view');scene.draw(s,mode);position()
}
let epoch=0,deadline=0
function timed(){
 let id=++epoch,v=s.task
 if(mode!=='task'||!v||v.done||v.fail)return
 if(v.c===5){
 v.notes.forEach((note,k)=>setTimeout(()=>{
 if(id!==epoch)return
 let e=document.querySelector('.b'+note)
 if(e){sound('bell',note*2);e.classList.add('ring');$('beat'+k).textContent=note+1}
 setTimeout(()=>{if(id===epoch){e?.classList.remove('ring');if(!v.sent)$('beat'+k).textContent='·'}},410)
 },450+k*650))
 }
 if(v.c===6) {
 let n=v.picks.length,dur=v.intervals[n]*(opt.still?1.6:1),now=performance.now()
 deadline=now+dur
 function animate(){
 if(epoch!==id||mode!=='task'||v.done||v.fail)return
 let u=(performance.now()-now)/dur,e=$('s'+v.lanes[n])
 if(!e)return
 scene.incoming(v.lanes[n],u);e.style.visibility='visible';e.style.top=(Math.min(1,u)*84)+'%'
 if(u>1){v.fail=true;sound('hit');save();paint();return}
 requestAnimationFrame(animate)
 }
 animate()
 }
}
function act(a){
 if(mode==='task'&&a[0]==='x'){
 let v=s.task
 if(v.c===5){epoch++;sound('bell',+a[1]*2)}
 if(v.c===6&&!v.done&&!v.fail){
 let duration=v.intervals[v.picks.length]*(opt.still?1.6:1)
 let time=deadline-performance.now()
 if(time<0||time>.35*duration){v.fail=true;sound('hit');save();paint();return}
 }
 }
 if(mode==='open'&&/^f\d/.test(a)){scene.open.give(+a[1]);return}
 if(a==='skip'&&mode==='open'){depart();sound('x');paint();return}
 $('toast').textContent=''
 sound(a,+a[1]||0)
 $('tip').textContent=''
 if(a==='dispatch'&&mode==='task'&&dispatch(s)){sound('clean');save()}
 if(a==='defer'){s.defer=true;mode='';save()}
 if(a==='task'&&mission(s)){s.defer=false;mode='task';s.task??=create(s);save()}
 if(a==='reset'&&mode==='task'){if(!retryTask(s))return toast('余煤不足，先撤回部分火路|Free up coal by undoing links');save()}
 if(a[0]==='x'&&mode==='task'){play(s.task,a.slice(1));s.done=!!s.task.done;save()}
 if(a==='view'||a==='ledger')mode=a
 if(a==='lang'){opt.en=!opt.en;window.__saveStore.emberOpt=JSON.stringify(opt)}
 let res=menu.handle(a,mode,slot);slot=res.slot;mode=res.to
 if(mode==='options'||mode==='keys'||a==='lang'||a==='quality')settings()
 if(res.run)begin(res.run)
 if(a==='load')load()
 if(a==='home'||a==='pause')mode=a
 if(a==='back'){if(mode==='note'&&s.left)scene.open.homeward(s.left);mode=''}
 if(a==='retry')begin(structuredClone(checkpoint))
 if(a==='again'){const v=start(s.mode===4?s.seed:Math.floor(Math.random()*100000000)+1,s.diff,s.c,s.mode);v.single=true;begin(v)}
 if(a==='redo'&&undo){s=undo;undo=null;s.path=[];s.clear=-1;mode='';save()}
 if(/^a\d/.test(a)){answer(s,+a[1]);record(s);save()}
 if(a.startsWith('next')){advance(s,+a[4]);begin(s)}
 if(!mode&&s.status==='play'){
 if(a==='undo')s.path.pop()
 if(a==='clean')dig=!dig
 if(/^p\d/.test(a)){
 let i=+a[1]
 if(dig){s.clear=i;dig=false;sound('clean')}
 else if(!select(s,i))toast(!effects(s).wind?'沿相邻街道接火，最多四街，本章免风耗|Link up to four neighbors. No wind cost.':'沿相邻街道接火，最多四街，逆风多耗一煤|Link neighbors, up to 4. Headwind costs 1 more.')
 }
 if(a==='night'&&mission(s)&&!s.done&&!s.defer){mode='task';s.task??=create(s);save();paint();timed();return}
 if(a==='night'){
 if(!s.path.length)return toast('先点一处街区生火|Light one ward first')
 undo=structuredClone(s);let old=s.pop,report=night(s,!!s.done);dig=false;delete s.task;delete s.done;delete s.defer
 let badges=record(s)
 const loss=report.pop<old
 if(loss){sound('hit');if(!opt.still)$('city').animate([{transform:'translateX(5px)'},{transform:'translateX(-4px)'},{transform:'none'}],250)}
 $('city').animate([{filter:'brightness(.53) saturate(.5)'},{filter:'brightness(1)'}],1150)
 if(s.guide&&!s.c&&s.d===1&&s.status==='play')mode='note'
 else if(s.status==='play')toast((badges.length?('◆ '+menu.stamp(badges[0])+'　'):'')+L(s.last.ok?'守住了|Saved':'求援落空|Failed')+'　'+L('居民 |Lives ')+s.pop+'　'+(report.fall?L('塌屋 |Caved in ')+report.fall:report.food<0?L('断粮|Starving'):report.freeze?L('冻伤 |Freezing ')+report.freeze:''))
 
 }
 save()
 }
 paint()
 if(/^p\d$/.test(a)&&!opt.still){
 let b=document.querySelector('[data-a="'+a+'"]')
 if(b)b.animate([{filter:'brightness(1.85)',translate:'0 -4px'},{filter:'brightness(1)',translate:'none'}],340)
 }
 if(mode!=='task')epoch++
 else if(['listen','reset','task','dispatch'].includes(a)||s.task?.c===6)timed()
}
document.addEventListener('pointerover',e=>{
 let b=e.target.closest('button'),tip=$('tip')
 tip.textContent=b?.dataset.tip||''
 if(tip.textContent&&b){let rect=b.getBoundingClientRect(),x=Math.max(tip.offsetWidth*.5+5,Math.min(innerWidth-tip.offsetWidth*.5-5,rect.x+rect.width/2))
 tip.style.left=x+'px';tip.style.top=(rect.y>innerHeight*.5?rect.y-tip.offsetHeight-10:rect.bottom+10)+'px'}
})
// Roof hit regions follow the projected quays. A drag is a sequence of the same links as tapping.
let drag
function wardAt(e){
 if(mode||s.status!=='play')return -1
 let button=e.target.closest('[data-a]')
 if(button)return /^p\d/.test(button.dataset.a)?+button.dataset.a[1]:-1
 if(e.target.tagName!=='CANVAS')return -1
 let pick=-1,best=1
 for(let i=0;i<6;i++){
 let [x,y]=scene.point(i),dx=e.clientX/innerWidth*100-x,dy=e.clientY/innerHeight*100-y
 let h=Math.min(18,11*innerWidth/innerHeight)
 let d=(dx/9)**2+((dy+h*.46)/(h*.66))**2
 if(d<best){best=d;pick=i}
 }
 return pick
}
let press=null
const ndc=e=>[e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2+(e.pointerType==='touch'?.13:0)]
document.addEventListener('pointerdown',e=>{
 if(e.button!==0)return
 if(mode==='open'){if(!e.target.closest('nav')){press={x:e.clientX,y:e.clientY,far:false};sound('take');scene.open.point(...ndc(e))}return}
 let i=wardAt(e)
 if(i>=0)drag={i,moved:false}
})
document.addEventListener('pointermove',e=>{
 if(mode==='open'){if(press){press.far||=Math.hypot(e.clientX-press.x,e.clientY-press.y)>9;scene.open.point(...ndc(e))}return}
 if(!drag||!e.buttons||dig)return
 let i=wardAt(e)
 if(i<0||i===drag.i||!near(drag.i,i,weather(s)))return
 if(!drag.moved&&s.path.at(-1)!==drag.i)act('p'+drag.i)
 let pen=s.path.at(-2)
 if(i===pen)act('undo');else if(!s.path.includes(i))act('p'+i)
 drag.i=i;drag.moved=true
})
let blockedClick=0
document.addEventListener('pointerup',e=>{
 if(mode==='open'){
 if(!press)return
 const {far}=press,p=scene.open.phase;press=null;sound('hush');scene.open.drop()
 if(far){blockedClick=performance.now()+250;return}
 if(p==='first')scene.open.give(0)
 else if(p==='pick')for(const i of [1,2]){const [x,y]=scene.spot(i);if(Math.abs(e.clientX/innerWidth*100-x)<14&&e.clientY/innerHeight*100>y-34)scene.open.give(i)}
 else scene.open.hurry()
 return
 }
 if(!drag)return
 if(drag.moved)blockedClick=performance.now()+250
 else if(e.target.tagName==='CANVAS'&&wardAt(e)===drag.i)act('p'+drag.i)
 drag=null
})
document.addEventListener('pointercancel',()=>{drag=null;if(press){press=null;scene.open.drop()}})
document.addEventListener('click',e=>{
 let a=e.target.closest('[data-a]')?.dataset.a
 if(a&&(!e.isTrusted||e.detail===0||performance.now()>blockedClick))act(a)
})
function back(){
 let a=document.querySelector('.arrow')?.dataset.a
 if(a)act(a)
 else if(mode==='intro')act('new')
 else if(mode==='task'||mode==='view')act('back')
 else if(!mode&&s.status==='play')act('pause')
}
pad(act,back)
document.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
 if(menu.key(e)){e.preventDefault();settings();paint();return}
 if(mode==='open'){
 const p=scene.open.phase
 if(e.key==='Escape')act('skip')
 else if(['Enter',' ','ArrowLeft','ArrowRight','1','2'].includes(e.key)&&!document.activeElement?.closest?.('nav')){e.preventDefault();sound('take');if(p==='first')scene.open.give(0);else if(p==='pick'){if(e.key!=='Enter'&&e.key!==' ')scene.open.give(e.key==='ArrowLeft'||e.key==='1'?1:2)}else scene.open.hurry()}
 return
 }
 if(e.key==='Escape'){back();return}
 if(mode==='task'&&s.c===6&&'123'.includes(e.key)&&e.key)act('x'+(+e.key-1))
 if(mode||s.status!=='play')return
 let i=opt.keys.indexOf(e.key.toLowerCase())
 if(i>=0){
 if(i<6)act('p'+i)
 else if(i!==9||mission(s))act(['clean','undo','night','task'][i-6])
 }
 if(e.code==='Space'){e.preventDefault();act('night')}
 if(e.code==='Backspace'){e.preventDefault();act('undo')}
})
window.addEventListener('resize',()=>{paint();if(mode==='task')timed()})
if(fresh)scene.open.start(p=>{
 if(p==='done')depart()
 if(p==='spread')sound('blaze');if(p==='cross')sound('blaze',1)
 paint()
},opt.still)
paint();document.getElementById('boot')?.remove()
scene.onframe=position;window.sstats=scene.stats;window.inspectGame=()=>structuredClone({s,mode,open:scene.open.phase})
