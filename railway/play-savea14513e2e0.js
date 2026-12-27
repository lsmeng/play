import {board,chartlist} from './diagram.js'
import * as Mail from './post.js'
import * as B from './book-savea14513e2e0.js'
import * as V from './voyage.js'
import * as Intro from './intro-savea14513e2e0.js'
import {sound as fx,ambience,chuff} from './audio.js'
import * as S from './sim.js'
import {init,draw,reset,view,nearest,snap,spot} from './world-savea14513e2e0.js'
const $=x=>document.getElementById(x),ui=$('ui'),marks=$('marks'),store=window.__saveStore
let en=+(store.lang??!!window.startEnglish)||0, mute=location.search.includes('mute=1')||+store.quiet, mode='home',sel=-1,id='',panel='',speed=1,prev=1,s,sky=0,clock=0,chosen=0,focus=0,hide=false,seen=0
let slot=+store.slot||0,pick=+store.chapter||0,hard=false,known=0
const key=()=>'rail'+slot
// 没有任何进度的人直接进开场;有存档、有奖章的照旧先见标题
const newcomer=!Object.keys(store).some(k=>/^(rail|ck|win|badge|chapter)/.test(k))
const teaching=()=>!!store.coach&&mode==='play'&&s.v?.idx===0&&!s.v.day&&s.v.n===0&&!s.result
let lay=null,undo=null,chuffAt=0,wallet=0,rodeAt=0,early=false
if(store.rail&&!store.rail0){store.rail0=store.rail;store.removeItem('rail')}
let sound=k=>fx(k,mute,B.setup.vol)
view.calm=B.setup.calm
const L=(c,e)=>en?e:c, name=i=>S.stations[i][en], route=k=>name(k[0])+' — '+name(k[1]), m=()=>S.missions[s.level], cur=()=>S.byId(s,id)
const stages=()=>L(['渔村','市镇','港城'],['Village','Town','Port'])
const stories=[
 ['每逢早潮，椿岛的孩子们要赶去白浦上学。先开通一列客车。','Children on Camellia need the morning train to Shore. Start a passenger run.'],
 ['渔船刚靠岸。用两段货线把三座岛的鲜鱼送到早市。','The fishing fleet is in. Link three islands with freight trains.'],
 ['海滨旅馆已经订满。用自动闭塞疏解客运高峰。','The coast is fully booked. Add signals to handle holiday crowds.'],
 ['山站与海岸的高差，让青峦的最后一程必须架桥。','Reserve enough cash to carry the mountain line up to Ridge.'],
 ['白天通勤，入夜发货。别让货列卡住下班的客车。','Work the night docks without holding up the last train home.'],
 ['首场台风在第 34 秒登陆。把长途货交给高架线。','Landfall in 34 seconds. Put long-haul freight on viaducts.'],
 ['吞吐达到 128 就能建成港城。把最繁忙的三座岛连起来。','Traffic of 128 builds a port. Connect the busiest three islands.'],
 ['最后一份委托抵达。通达七岛，并让五座岛的千家灯火亮起来。','Serve all seven islands and grow five villages into ports.']
]
const pict={
 signal:'M12 16v7M8 22h8M7 3h10v13H7zM14 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 high:'M1 7h22M4 7v14M20 7v14M4 18C4 7 20 7 20 18M4 4h16',
 deal:'M4 5H20V10C16 10 16 14 20 14V19H4V14C8 14 8 10 4 10ZM12 5V8M12 10V14M12 16V19',
 hold:'M8 4V20M16 4V20',
 gap:'M12 3a9 9 0 1 1-9 9 9 9 0 0 1 9-9M12 6v6l5 3',
 repair:'M20 4L16 8L13 5L17 1M17 1A6 6 0 0 0 9 9L2 16L7 21L14 14A6 6 0 0 0 20 4',
 visit:'M2 6h20v14H2zM6 6l2-3h8l2 3M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 
 hide:'M2 9V3H9M15 3H22V9M22 15V21H15M9 21H2V15M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12',
 atlas:'M2 6 9 3 15 6 22 3V18L15 21 9 18 2 21Z M9 3v15 M15 6v15',
 back:'M2 11 12 2 22 11M5 9V21H19V9M10 21V14H14V21',
 settings:'M2 6H9M14 6H22M2 18H14M19 18H22M9 3V9H14V3ZM14 15V21H19V15Z',
 mail:'M2 5h20v14H2zM2 5l10 8 10-8M2 19l7-8M22 19l-7-8',
 warning:'M12 2 23 21H1Z M12 8v6 M12 16v2',
 new:'M8 2 3 22 M16 2l5 20 M5 6h14 M4 11h16 M3 17h18',
 list:'M4 5h16 M4 12h16 M4 19h16 M9 2v6 M16 9v6 M8 16v6',
 cam:'M3 6Q3 2 12 2T21 6V16L18 19H6L3 16Z M4 11h16 M12 3v8 M7 19l-3 3 M17 19l3 3 M6 15h2 M16 15h2',
 map:'M2 6 9 3 15 6 22 3V18L15 21 9 18 2 21Z M9 3v15 M15 6v15',
 sky:'M4 10A8 8 0 0 1 20 10 M1 12h22 M5 16h14 M9 20h6',
 p:'M3 21V18Q3 13 12 13T21 18V21 M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 c:'M2 7 12 2 22 7V17L12 22 2 17Z M2 7l10 5 10-5 M12 12v10 M7 5l10 5',
 missions:'M4 2h16v20H4z M8 7h8 M8 12h8 M8 17h4',
 free:'M2 17Q5 14 8 17T14 17T22 17 M5 13h14L12 2v11 M9 6l-4 6'
}
const icon=(act)=>pict[act]?`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"><path d="${pict[act]}"></path></svg>`:''
const btn=(act,label,cls='',tip='')=>`<button data-act="${act}" class="${cls}" data-tip="${tip}">${icon(act)}${label}</button>`
const money=n=>'¥'+Math.round(n).toLocaleString('en'),skyName=()=>L(['朝霞','晴昼','星夜','暴雨'],['Dawn','Day','Night','Rain'])[s.storm?3:sky]
const options=()=>btn('lang',L('EN','中'))+btn('sound',mute?L('静音','Muted'):L('有声','Sound'))
function demo(){
 S.chart(8);view.chart=8;s=S.fresh(8);S.build(s,'01');S.order(s,s.lines[0],0);s.next=0;id='01';sky=0
 for(let i=0;i<146;i++)S.step(s)
 seen=s.seq;view.cam='title';reset(s)
}
function opening(){
 mode='intro';sky=0;id='24';focus=0;panel='';hide=false
 s=Intro.begin({sound,L,finish(quick){
  let veil=document.createElement('div');veil.id='veil';document.body.append(veil);setTimeout(()=>veil.remove(),900)
  const had=quick?0:s.cash;Intro.end();store.coach=1;pick=0;hard=false;$('news').replaceChildren();start(9);early=false
  if(had){wallet=had;msg(L('旧线通了，开办费到账　+','Old line saved. Funds granted　+')+money(s.cash-had));sound('cash')}
 }})
 seen=s.seq
}
function lesson(){
 let v=s.v,t=V.task(s),err=V.check(s,t),card=(p,b='')=>'<div class="cue'+(b?' buy':'')+'"><p>'+p+'</p>'+b+'</div>'
 if(v.active){
  // 车在路上的时候别让人干等:把下一单的线先铺好
  let going=L('学生过海　','Pupils across　')+Math.min(v.done,t.need)+' / '+t.need,next=V.task(s,1),line=S.byId(s,next.id),cars=line?.trains.length
  if(!early)return card(going,clock-rodeAt>3?btn('ahead1',L('趁车在路上，铺下一段','Lay the next stretch meanwhile')+'<b>›</b>','go'):'')
  if(!line)return lay?'':card(L('按住'+name(+next.id[0])+'，拖到'+name(+next.id[1]),'Hold '+name(+next.id[0])+' and drag to '+name(+next.id[1])))
  if(!cars&&s.cash>=95)return card(L('鹿湾等着收鱼','Stag is waiting for its fish'),btn('nextcar',L('买一列货车','Buy a freight train')+'<b>¥95</b>','go'))
  // 驾驶室里进度写到钱数下面,不压仪表
  if(view.cam==='cab')return '<p class="tally">'+going+'</p><div class="cue">'+btn('cam',L('看看外面','Look outside'),'quiet')+'</div>'
  return card(going,btn('cam',view.cam==='map'?L('坐回车上','Back on board'):view.cam==='ride'?L('进驾驶室','Step into the cab'):L('看看外面','Look outside'),view.cam==='map'?'go':'quiet'))
 }
 if(err==='rail')return lay?'':card(L('这回铺你自己的线：按住'+name(+t.id[0])+'，拖到'+name(+t.id[1]),'Now a line of your own: hold '+name(+t.id[0])+', drag to '+name(+t.id[1])))
 if(err==='train')return card(L('孩子们等着坐车上学','The children are waiting to go to school'),btn('firstcar',L('买一列新电车','Buy a new electric train')+'<b>¥95</b>','go'))
 return card(L('第一张运单：送 40 名学生过海','First order: take 40 pupils across'),btn('firstgo',L('接单发车','Accept and depart'),'go'))
}
// ---- 从一座岛拖到另一座岛:偏一点会吸过去,铺不了就说为什么
function survey(x,y){
 let a=lay.from,near=nearest(s,x,y,lay.reach),over=near&&near.i!==a?near:null,hit=snap(s,a,x,y,lay.reach*1.7),only=teaching()?V.task(s,+s.v.active).id:''
 Object.assign(lay,{x,y,id:'',ok:false,high:false,text:'',bad:false,to:null})
 if(over&&(!hit||hit.j!==over.i)&&over.d<lay.reach*.8){
  let k=S.key(a,over.i),via=S.stations.findIndex((_,c)=>S.open(s,c)&&S.links.includes(S.key(a,c))&&S.links.includes(S.key(c,over.i)))
  lay.bad=true;lay.to=over
  lay.text=S.byId(s,k)?L('这两座岛已经通车','Already connected'):via>=0?L('太远，先接到'+name(via),'Too far. Go through '+name(via)+' first'):L('太远，换近一点的岛','Too far. Pick a closer island')
  return
 }
 if(!hit)return
 lay.to=hit
 if(only&&hit.id!==only){lay.bad=true;lay.text=L('先接'+name(+only[0])+'和'+name(+only[1]),'Connect '+name(+only[0])+' and '+name(+only[1])+' first');return}
 let q=S.quote(s,hit.id),steep=q.error===2;if(steep)q=S.quote(s,hit.id,true)
 let spare=s.lines.some(l=>l.trains.length)?0:95,lack=Math.ceil(q.price+spare-s.cash)
 Object.assign(lay,{id:hit.id,high:steep})
 if(lack>0){lay.bad=true;lay.text=(steep?L('坡太陡，只能架桥，','Steep, needs a viaduct. '):'')+L('还差 ','Short by ')+money(lack)+(spare?L('（含首列车 ¥95）',' (incl. ¥95 first train)'):'')}
 else{lay.ok=true;lay.text=(steep?L('坡陡，架高桥　','Steep: viaduct　'):L('铺轨　','Track　'))+money(q.price)}
}
function release(){
 let q=lay;lay=null;view.laying=false
 if(!q.on)return
 if(q.ok&&S.build(s,q.id,q.high)){
  id=q.id;focus=0;sel=-1;undo={id,until:clock+8,price:S.byId(s,id).price};panel=teaching()?'':'line'
  feedback();save()
 }else if(q.bad){msg(q.text,true);sound('click')}
 render()
}
let sketch=document.createElementNS('http://www.w3.org/2000/svg','svg'),tag=document.createElement('div');sketch.id='sketch';tag.id='tag';$('sea').after(sketch);document.body.append(tag)
function sketching(){
 let show=!!lay?.on
 sketch.style.display=show?'block':'none';tag.style.display=show&&lay.text?'block':'none'
 if(!show)return
 let n=S.stations[lay.from],[x,y]=spot(n[2],n[4]+2,n[3]),end=lay.to?[lay.to.x,lay.to.y]:[lay.x,lay.y],c=lay.bad?'#e94b24':'#ffe098'
 let ok=S.links.filter(k=>k.includes(String(lay.from))&&S.open(s,k[0])&&S.open(s,k[1])&&!S.byId(s,k)).map(k=>{let n=S.stations[+k.replace(String(lay.from),'')];return spot(n[2],n[4]+2,n[3])})
 sketch.innerHTML=ok.map(([u,v])=>`<circle cx="${u|0}" cy="${v|0}" r="${26+3*Math.sin(clock*5)}" fill="none" stroke="#ffe098" stroke-width="2" stroke-dasharray="5 5" opacity=".75"/>`).join('')+`<path d="M${x|0} ${y|0}L${end[0]|0} ${end[1]|0}" stroke="${c}" stroke-width="5" stroke-linecap="round" ${lay.ok?'':'stroke-dasharray="3 11"'}/><circle cx="${x|0}" cy="${y|0}" r="9" fill="${c}"/><circle cx="${end[0]|0}" cy="${end[1]|0}" r="${lay.to?13:8}" fill="${c}"/>`
 if(lay.text){tag.textContent=lay.text;tag.className=lay.bad?'bad':'';tag.style.transform=`translate(${Math.max(100,Math.min(innerWidth-100,lay.x))|0}px,${Math.max(54,lay.y-(lay.reach>50?74:46))|0}px) translate(-50%,-50%)`}
}
addEventListener('pointerdown',e=>{
 if(lay){lay=null;view.laying=false;return}
 if(mode!=='play'||view.cam!=='map'||hide||s.result||s.v?.reward||e.button)return
 let b=e.target.closest?.('button');if(b?!/^s\d$/.test(b.dataset.act):e.target!==$('sea'))return
 let reach=e.pointerType==='touch'?58:42,hit=b?{i:+b.dataset.act[1]}:nearest(s,e.clientX,e.clientY,reach)
 if(!hit)return
 lay={from:hit.i,reach,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,pid:e.pointerId,label:!!b,on:false};view.laying=true
},true)
addEventListener('pointermove',e=>{
 if(!lay||e.pointerId!==lay.pid)return
 if(!lay.on&&Math.hypot(e.clientX-lay.x0,e.clientY-lay.y0)>9){lay.on=true;panel='';sel=-1;sound('clack')}
 if(lay.on){let was=lay.id;survey(e.clientX,e.clientY);if(lay.id&&lay.id!==was)sound('clack')}
},true)
addEventListener('pointerup',e=>{
 if(!lay||e.pointerId!==lay.pid)return
 let q=lay;release();if(!q.on&&!q.label&&!teaching())act('s'+q.from)
},true)
addEventListener('pointercancel',()=>{lay=null;view.laying=false},true)
function save(){
 if(mode==='play'&&!s.result)store[key()]=JSON.stringify([s,sky,id,focus])
}
function start(level,resume=false,day=0,expert=hard){
 mode='play';panel='';sel=-1;speed=1;focus=0;hide=false;id='';view.cam='map'
 if(resume)[s,sky,id,focus]=JSON.parse(store[key()])
 else {s=S.fresh(level,day,expert);sky=m()[10]}
 S.chart(s.level);view.chart=s.level;known=s.v?.n||0
 if(s.v){pick=s.v.idx;store.chapter=pick;hard=s.v.hard}
 if(s.v?.reward)speed=0;prev=1
 if(!resume&&s.v)store['ck'+slot]=JSON.stringify([s,sky,id,focus])
 if(!resume&&!s.v)store.removeItem('ck'+slot)
 seen=s.seq;reset(s);save()
}
const goalText=(s,brief=false)=>S.goals(s).map(([v,n],i)=>n?L(['客','货','通达','港城'],['Pax ','Cargo ','Served ','Ports '])[i]+(brief?'':v+'/')+n:'').filter(Boolean).join('　')
const times=()=>s.v?'★ '+s.v.medals:m()[4]?L('余 ','Left ')+Math.ceil(m()[4]-s.time)+'s':L('已开行 ','Run ')+Math.floor(s.time)+'s'
const msg=(t,alert=false)=>{
 let a=document.createElement('div');a.textContent=t;a.className=alert?'alert':'';$('news').append(a)
 if($('news').children.length>3)$('news').firstChild.remove()
 setTimeout(()=>a.remove(),2800)
}
function feedback(){
 for(let [k,j,v,seq] of s.notice)if(seq>seen){
  seen=seq
  if(hide)continue
  let text=k==='town'?name(j)+'  '+stages()[v]:({delivered:L('邮袋送达','Mail delivered'),late:L('错过邮船','Mail expired'),break:L('断桥！','Bridge down! ')+ (j?route(j):''),gale:L('台风过境','Typhoon'),p:L('客运','Passenger'),c:L('货运','Freight'),signed:L('已接限时单','Contract signed'),regular:L('特急转普单，延长 120 秒','Now regular, +120 s'),miss:L('订单到期','Expired'),bonus:L('准点交付','On time'),repair:L('抢修完成','Restored'),build:L('合龙','Rails joined'),order:L('新班次','New service'),signal:L('闭塞开通','Signals online'),high:L('高架通车','Viaduct open')})[k]
  msg(text+(v&&k!=='town'?'  '+(v>0?'+':'−')+money(Math.abs(v)):''),k==='break')
  sound(k)
 }
}
function linePanel(l){
 const extra=3*(s.v?.upgrade[1]||0)
 let task=s.contract,train=l.trains[focus],freight=l.trains[s.bonus%l.trains.length]?.kind;let item=(k,text,tip)=>btn(k,text+'　'+money(S.cost[k]),'',tip)
 return `<h2>${route(id)}</h2><p>${l.high?L('高架','High'):L('贴水','Low')}　${Math.round(l.len)} m　${l.grade.toFixed(1)}%　${l.broken?L('断桥','Broken'):S.flooded(s,l)?L('潮水限速','Slow'):l.signal?L('自动闭塞','Blocks'):L('单区间','Single block')}</p>
 ${l.broken?btn('repair',L('立即抢修','Repair')+(s.cash<48?L('　赊 ¥60','　credit ¥60'):'　¥48'),'go'):''}
 ${l.trains.length?board(l,L,name):''}
 <div class="rows">${l.trains.map((t,i)=>btn('car'+i,(t.bag?icon('mail'):'')+`<b>${i+1}　${t.kind?L('货','Cargo'):L('客','Pax')} ${t.load}</b> → ${name(t.to?l.b:l.a)} <em>${t.red?L('红灯','Red'):t.hold&&!t.run?L('停班','Held'):t.run?Math.round(t.v*3.6)+' km/h':L('候发','Wait')}</em>`,i===focus?'on':'' )).join('')}</div>
 ${l.trains.length<3?`<p>${L('签约增开　每列 ¥95','New service　¥95 each')}</p><div class="pair">${btn('p',L('客运','Passenger'),'ticket',(20+extra)+L(' 座，快速往返',' seats, fast'))+btn('c',L('货运','Freight'),'ticket',(14+extra)+L(' 吨，运价更高',' t, high fares'))}</div>`:''}
 <div class="rows">${train?btn('hold',train.hold?L('恢复发车','Resume train'):L('到站停班','Hold at stop')+'　#'+(focus+1)):''}
 ${train&&!task?btn('deal',L('抢单 ','Rush ')+(freight?L('货24','24t'):L('客33','33 pax'))+'　+¥125','',L('限时送达获得额外奖金，超时不扣钱','Earn a bonus before time runs out')):''}
 ${btn('gap',L('最短发车间隔','Headway')+'　'+l.interval+' s　⟳','',L('点击轮换 3 / 8 / 16 秒','Cycle 3 / 8 / 16 s'))}
 ${!l.signal?item('signal',L('安装自动闭塞','Add blocks'),L('同向可追踪，车距至少 34 米','Following trains keep 34 m')):''}
 ${!l.high?item('high',L('升为高架','Elevate'),L('免潮汐限速与风损','Stormproof and floodproof')):''}
 ${s.v&&train&&l.trains.length>1?btn('retire',L('撤下本班','Remove service')+'　#'+(focus+1),'',L('在途载荷损失','Onboard loads forfeited')):''}</div>`
}
let shownMail=[]
function sidebar(){
 if(panel==='line'&&cur()){
  let hand=''
  if(s.v&&!s.v.active&&!s.v.reward&&V.task(s).id===id&&innerWidth<=760){
   let err=V.check(s)
   if(!err)hand='<div class="pair">'+btn('send',L('签收普单','Accept'),'ticket')+btn('express',L('特急 ★','Express ★'),'go')+'</div>'
   else if(err==='stock'||err==='ice')hand=btn('supply',err==='ice'?L('补冰 ¥65','Ice ¥65'):L('调粮 ¥90','Supply ¥90'),'ticket')
  }
  return hand+linePanel(cur())
 }
 if(panel==='quote'){
  let q=S.quote(s,id),h=S.quote(s,id,true)
  return `<h2>${route(id)}</h2><div class="survey"><svg viewBox="0 0 300 64" fill="none" stroke="currentColor"><path d="M0 55H300 M12 16V56 M288 16V56" opacity=".5"/><path stroke-width="3" d="M12 40 Q150 1 288 40 M12 40 L288 ${40-q.grade*4}"/><path stroke-dasharray="2 16" d="M13 46H289" stroke-width="12"/><path d="M0 55H300"/></svg></div><p>${Math.round(q.len)} m　${L('最大地形坡度','Grade')} ${q.grade.toFixed(1)}%</p>
  <p>${L('贴水轨限坡 4%，涨潮减速，台风可冲断桥面。','Low rail up to 4%. Floods slow service. Storms can break it.')}</p>
  ${btn('low',q.error===2?L('坡陡，须架桥','Too steep'):L('铺贴水轨','Low rail')+'　'+money(q.price),q.error?'dim':'ticket')}
  <p>${L('钢桁高架抗风浪，可越陡坡。','Viaducts resist storms and climb hills.')}</p>${btn('bridge',L('架高桥','Viaduct')+'　'+money(h.price),h.error?'dim':'ticket')}
  <p>${L('每列车另计 ¥95','Reserve ¥95 per service')}</p>${btn('s'+sel,L('‹ 改选终点','‹ Change destination'))}`
 }
 if(panel==='station'){
  let n=s.nodes[sel]
  return `<h2>${name(sel)}　<small>${stages()[S.stage(n)]}</small></h2><p>${L('候车','Waiting ')} ${~~n.stock[0]}　${L('待运','Cargo ')} ${~~n.stock[1]} t　${L('吞吐','Traffic ')} ${n.traffic}</p>
  <div class="bar"><div style="width:${Math.min(100,n.traffic/1.28)}%"></div></div>
  <div class="town">${L('渔村','Village')}<span>${L('市镇 42','Town 42')}</span>${L('港城 128','Port 128')}</div>
  ${btn('visit',L('环岛观景','Tour this island'),'visit')}
  <p>${L('选择相邻站口','Select a connection')}</p><div class="rows">${S.links.filter(k=>k.includes(String(sel))&&S.open(s,k[0])&&S.open(s,k[1])).map(k=>btn('d'+k,'→　'+name(k.replace(sel,''))+'<em>'+(S.byId(s,k)?L('管理','Manage'):Math.round(S.quote(s,k).len)+' m')+'</em>')).join('')}</div>`
 }
 if(panel==='mail'){
  let mail=s.post,desk='<h2>'+L('海岛邮局','Island post')+'</h2>'
  if(mail){
   let route=Mail.itinerary(s)
   let q=mail.riding||route?.[0]?.id
   return desk+'<p class="letter">'+name(mail.from)+' → '+name(mail.to)+'　'+money(mail.pay)+'<br>'+L('余 ','Left ')+Math.ceil(mail.due-s.time)+' s　'+L('已转运 ','Legs ')+mail.hops+'</p><p>'+ (mail.riding?L('在途 ','On board ')+name(mail.riding[0])+' — '+name(mail.riding[1]):L('候车 ','Waiting at ')+name(mail.at))+'</p><p>'+(route?[mail.at,...route.map(x=>x.next)].map(name).join(' → '):L('中断，请抢修或恢复班次','Restore broken or suspended routes'))+'</p>'+(q?btn('d'+q,L('管理接驳线','Manage connection'),'ticket'):'')+btn('drop',L('退还邮袋','Return bag'))
  }
  let plans=shownMail=Mail.offers(s)
  return desk+'<p class="letter">'+L('把两条有车的铁路连在同一座岛。邮袋会随下一班车出发，到站后换乘。','Connect two active lines at one station. Bags transfer automatically on arrival.')+'</p><p>'+L('已寄达 ','Delivered ')+(s.posted||0)+'</p><div class="rows">'+(plans.length?plans.map((q,i)=>btn('mail'+i,(i?L('快邮','Express'):L('平邮','Standard'))+'　'+name(q.from)+' → '+name(q.to)+'<br>'+q.limit+' s　+'+money(q.pay))).join(''):btn('new',L('铺新线','Build more')) )+'</div>'
 }
 if(panel==='list')return chartlist(s,btn,L,route)
 if(panel==='help')return `<h2>${L('行车手册','Field guide')}</h2><p>${L('按住一座岛拖到旁边的岛就能铺轨，也可以先点起点再点终点。建成后签约客运或货运。带货到站才算通达，吞吐满 42 成镇、128 成港，客货增长加快。','Drag from one island to the next to lay track, or tap both ends. Then sign a service. Delivery serves both islands. Traffic of 42 / 128 unlocks a town / port with faster growth.')}</p><p>${L('每列 ¥95。单线会车看红灯，装闭塞后短班距可同向连发。涨潮超过 0.79 米贴水轨限速。台风会冲断一条低线，点调度抢修。','Each train costs ¥95. Signals allow close following. Low lines slow above 0.79 m and may need repairs during storms.')}</p><p>${matchMedia('(pointer:coarse)').matches?L('单指拖动转镜，双指缩放、平移。','Drag to orbit, two fingers to zoom and pan.'):L('拖动转镜，右拖平移，滚轮或双指缩放。暂停、跟车、隐藏键依次为 ','Drag to orbit. Right drag to pan. Pinch to zoom. Pause / ride / hide keys ')+B.layout[B.setup.keys].join(' / ').replace(/^ /,'Space').toUpperCase()}</p>${btn('retry',L('重新开局','Restart'))}`
 return ''
}
function patch(dst,src){
 let i=0
 for(const node of Array.from(src.childNodes)){
  let old=dst.childNodes[i++]
  if(!old)dst.append(node)
  else if(old.nodeName!==node.nodeName)old.replaceWith(node)
  else if(node.nodeType===3){if(old.data!==node.data)old.data=node.data}
  else {
   for(let a of Array.from(old.attributes))if(!node.hasAttribute(a.name))old.removeAttribute(a.name)
   for(let a of node.attributes)if(old.getAttribute(a.name)!==a.value)old.setAttribute(a.name,a.value)
   patch(old,node)
  }
 }
 while(dst.childNodes.length>i)dst.lastChild.remove()
}
let latest=''
function ledger(){
 if(s.v)return L('铁路 ','Lines ')+s.lines.length+'　'+L('客 ','P ')+s.pass+L('　货 ','　C ')+s.goods
 let entries=S.goals(s)
 if(!m()[4])return L('自由经营　','Free run　')+L('客 ','P ')+s.pass+L('　货 ','　C ')+s.goods
 return '<div class="goals">'+entries.map(([v,n],i)=>n?'<div class="'+(v>=n?'ok':'')+'">'+L(['客','货','通达','港城'],['Pax ','Cargo ','Served ','Ports '])[i]+v+'/'+n+'<div><i style="width:'+Math.min(100,v/n*100)+'%"></i></div></div>':'').join('')+'</div>'
}
function render(){
 if(mode==='intro'){
  document.body.className='opening';let html=Intro.html(btn,money)
  if(html!==latest){latest=html;let box=document.createElement('div');box.innerHTML=html;patch(ui,box)}
  if(marks.firstChild){marks.innerHTML='';marks.dataset.layout=''}
  return
 }
 let home=mode!=='play',map=view.cam==='map',l=cur(),r=s.result
 document.body.className=(home?'home ':'')+(teaching()?'lesson ':'')+(panel?'panel ':'')+(hide?'hide':'')
 if(hide){if(ui.firstChild?.className!=='reveal'){ui.innerHTML=btn('hide','','reveal');marks.innerHTML='';marks.dataset.layout=''}return}
 let html=''
 if(home){
  html='<header>'+btn('slots',L('存档 ','Slot ')+(slot+1))+btn('records',L('车票','Stamps'))+btn('settings',L('设置','Settings'))+options()+'</header>'
  if(mode==='home')html+=`<section class="title"><svg class="wing" viewBox="0 0 160 46" fill="none" stroke="currentColor" stroke-width="2.8"><path d="M1 9L62 21M13 18L62 27M28 27L62 32M159 9L98 21M147 18L98 27M132 27L98 32"></path><circle cx="80" cy="24" r="18"></circle><path d="M67 20L80 29L93 20"></path></svg><h1>${L('逐潮铁道','Tidebound')}</h1>
  <nav>${store[key()]?btn('cont',L('继续运营','Resume'),'go'):''}${btn('atlas',L('群岛纪事','Story'),store[key()]?'':'go')}${btn('missions',L('短途','Short trips'))}${btn('free',L('自由海域','Free waters'))}</nav></section>`
  else if(mode!=='pick')html+=B.pages(mode,pick,hard,slot,L,btn,en)
  else html+=`<article><h2>${L('航区委托','Campaign')}</h2><div class="rows">${S.missions.slice(0,8).map((v,i)=>btn('pick'+i,`0${i+1}　${v[en]} <em>${store['win'+i]?'✓　':''}${v[4]} s</em>`,i===chosen?'on':'')).join('')}</div><p class="letter">${stories[chosen][en]}</p><p>${goalText(S.fresh(chosen),true)}</p><div class="pair">${btn('back',L('返回','Back'))+btn('start',L('开始运营','Depart'),'go')}</div></article>`
 }else if(s.v?.reward){
  html='<article class="prize"><h2>'+L('季末授章','Season complete')+'</h2><p class="letter">'+L('领取本季纪念戳，选一项本章永久升级。','Choose an improvement for this chapter.')+'</p><div class="rows">'+L(['牵引力　+12%','单车容量　+3','供给　+34%'],['Speed　+12%','Capacity　+3','Supply　+34%']).map((a,i)=>btn('perk'+i,a+'<em>Lv. '+s.v.upgrade[i]+'</em>')).join('')+'</div></article>'
 }else if(r&&s.v){
  let v=s.v,last=v.idx===9&&!v.day
  html='<article><h2>'+ (r<0?L('运单逾期','Overdue'):last?L('海上长明','Everlasting light'):L('航区通车','Connected'))+'</h2><p class="letter">'+(r<0?L('这一单还差 ','Short by ')+Math.max(1,V.task(s).need-v.done)+(V.task(s).kind?L(' 吨货',' t of cargo'):L(' 位乘客',' passengers'))+L('。本季已送完 '+v.n%9+' 单，从季初再来。','. '+v.n%9+' of 9 orders done this season.'):last?L('灯塔重新点亮。第一班车上的孩子已经长大，今夜由他们接过调度台。','The beacon burns again. The children on that first train now run the railway.'):m()[en])+'</p><p>'+v.n+' / '+v.end+'　★ '+v.medals+'　'+Math.round(s.time/60)+' min</p>'+(r<0?btn('checkpoint',L('重试本季','Retry season'),'go'):last||v.day?'':btn('next',L('下一章：','Next: ')+V.charts[v.idx+1]?.[en],'go'))+btn('retry',L('重开','Restart'))+btn('back',L('车站','Title'))+'</article>'
 }else if(r){
  html=`<article><h2>${r>0?L('委托达成','Delivered'):L('工期已到','Time up')}</h2><p>${m()[en]}　${Math.ceil(s.time)} s</p><p>${goalText(s)}</p>${r<0?'<p class="letter">'+L('还差　','Still needed　')+S.goals(s).map(([a,n],i)=>a<n?(n-a)+L([' 位乘客',' 吨货',' 座岛通车',' 座港城'],[' passengers',' t of cargo',' stations served',' port cities'])[i]:'').filter(Boolean).join(L('、',', '))+'</p>':''}${r>0&&s.level<7?btn('next',L('下一航区：','Next: ')+S.missions[s.level+1][en],'go'):''}${btn('retry',L('重试','Retry'),r<0?'go':'')+btn('back',L('主菜单','Title'))}</article>`
 }else if(teaching()){
  html='<header>'+btn('back','','',L('存档并返回','Save and exit'))+options()+'</header><section class="purse">'+money(wallet)+'</section>'+lesson()+(undo&&!S.byId(s,undo.id)?.trains.length?'<div class="undo">'+btn('undo',L('撤回','Undo'))+'</div>':'')
 }else{
  let warn=s.next&&s.next-s.time<18,broken=s.lines.find(l=>l.broken),a=l?.trains[focus]
  html=`<header>${btn('back','','',L('存档并返回','Save and exit'))+btn('help','?')+options()}</header>
  <section class="stats"><b>${money(s.cash)}</b>　${m()[en]}　${times()}<div>${ledger()}</div></section>
  <section class="weather">${btn('sky',skyName()+L('　潮位 ','　Tide ')+S.tide(s).toFixed(2)+' m '+(Math.cos(s.time*Math.PI/36-.75)>0?'↑':'↓'),'',L('切换观景天气，不改变灾害','Scenery only, hazards unchanged'))}${broken?btn('d'+broken.id,L('断桥抢修','Repair!'),'go'):s.storm||warn?btn('warning',s.storm?L('台风','Typhoon'):L('台风 ','Storm ')+Math.ceil(s.next-s.time)+' s','go warning'):''}</section>
  ${s.v&&map?B.waybill(s,L,btn,route,en):''}
  ${s.contract?btn('d'+s.contract.id,L('限时单　','Rush　')+route(s.contract.id)+'　'+(s.contract.kind?L('货','C'):L('客','P'))+s.contract.done+'/'+s.contract.need+'　'+Math.ceil(s.contract.until-s.time)+' s','deal'):''}
  ${panel?'<aside>'+btn('close','×','close')+sidebar()+'</aside>':''}
  ${s.v&&map&&s.v.idx===0&&s.v.n<4&&innerWidth>760?'<div class="hint">'+(s.v.active?L(['点跟车，再点驾驶室，沿线看海','加速到 2×，试试调度所','单线相向要等红灯，闭塞允许同向追踪','点一座岛，看看港口如何成长'],['Ride and switch to cab view','Try 2× speed and open Lines','Signals allow trains to follow','Tour a growing port'])[s.v.n]:V.check(s)==='rail'?L('按住'+name(+V.task(s).id[0])+'，拖到'+name(+V.task(s).id[1])+'，松手就铺好','Hold '+name(+V.task(s).id[0])+', drag to '+name(+V.task(s).id[1])+' and let go'):L('点运单，看这一单还缺什么','Tap the order to see what it needs'))+'</div>':''}
  ${!s.v&&!panel&&map&&!s.lines.length?'<div class="hint">'+L('按住一座岛，拖到旁边的岛，松手就铺好','Hold an island, drag to a neighbour and let go')+'</div>':''}
  ${!map&&view.cam==='ride'&&a?'<div class="hint">'+route(id)+'　'+Math.round(a.v*3.6)+' km/h</div>':''}
  ${view.cam==='tour'?'<div class="hint">'+name(view.tour)+'　'+stages()[S.stage(s.nodes[view.tour])]+'　'+L('吞吐 ','Traffic ')+s.nodes[view.tour].traffic+'</div>':''}
  ${undo&&S.byId(s,undo.id)&&!S.byId(s,undo.id).trains.length?'<div class="undo">'+btn('undo',L('撤回这段　+','Undo　+')+money(undo.price))+'</div>':''}
  <footer>${btn('pause',speed?'Ⅱ':'▶',speed?'':'on')+btn('speed',(speed||prev)+'×')}<i></i>${btn('new',L('铺轨','Build'),panel==='station'?'on':'')+btn('list',L('调度','Lines'),panel==='list'?'on':'')+btn('mail',s.post?Math.ceil(s.post.due-s.time)+'s':L('邮运','Mail'),panel==='mail'?'on':'')+btn('cam',map||view.cam==='tour'?L('跟车','Ride'):view.cam==='ride'?L('驾驶室','Cab'):L('追随','Chase'))+btn('map',L('全景','Map'))+btn('hide','','',L('隐藏界面 ','Hide HUD ')+B.layout[B.setup.keys][2].toUpperCase())}</footer>`
 }
 if(html!==latest||!ui.firstChild||ui.firstChild.className==='reveal'){latest=html;let box=document.createElement('div');box.innerHTML=html;patch(ui,box)}
 let labels=!home&&!r&&!s.v?.reward&&map?S.stations.map((n,i)=>S.open(s,i)?btn('s'+i,(S.stage(s.nodes[i])===2?'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="4" r="2.7"></circle><path d="M12 7v14M6 10h12M3 14Q4 20 12 21Q20 20 21 14M2 18L3 14L7 16M17 16L21 14L22 18"></path></svg>':'')+name(i)+'<small>'+icon('p')+'<span></span>'+icon('c')+'<span></span></small>',sel===i?'active':'',stages()[S.stage(s.nodes[i])]+'　'+L('候车 / 货吨','Pax / cargo')):'').join('')+s.lines.map(q=>btn('d'+q.id,q.broken?'!':s.post?.riding===q.id?icon('mail'):icon('cam')+q.trains.length,q.broken?'bad link':q.trains.some(t=>t.red)?'bad link':q.high?'high link':'link')).join(''):''
 if(marks.dataset.layout!==labels){marks.innerHTML=labels;marks.dataset.layout=labels}
}
function act(k){
 if(mode==='intro'){
  if(k==='lang'){en=1-en;store.lang=en;document.documentElement.lang=en?'en':'zh'}else{if(k!=='skip')sound('click');Intro.act(k)}
  return render()
 }
 if(k==='firstcar'){id=V.task(s).id;panel='';k='p';undo=null}
 if(k==='firstgo'){act('send');view.cam='map';rodeAt=clock;if(s.v.active)act('cam');return}
 if(k==='ahead1'){early=true;id=V.task(s,1).id;view.cam='map';k='click'}
 if(k==='nextcar'){id=V.task(s,1).id;focus=0;undo=null;S.order(s,cur(),1);id=V.task(s).id;feedback();render();return save()}
 if(k==='undo'){
  let q=undo&&S.byId(s,undo.id);undo=null
  if(q&&!q.trains.length){s.lines.splice(s.lines.indexOf(q),1);s.cash+=q.price;id='';panel='';msg(L('已撤回　+','Undone　+')+money(q.price))}
  sound('click');render();return save()
 }
 if(k==='cam'&&view.cam==='cab')view.side=0
 if(k==='back')$('news').replaceChildren()
 if(k==='start'||k==='sail'||k==='free'||k==='cont'||k==='retry'||k==='checkpoint')$('news').replaceChildren()
 if(k==='warning')k='list'
 sound('click');$('tips').style.display='none'
 if(['records','atlas','settings','slots','credits'].includes(k))mode=k
 else if(k.startsWith('slot')){slot=+k[4];store.slot=slot;mode='home'}
 else if(k.startsWith('set')){B.configure(+k[3]);view.calm=B.setup.calm;sound('click')}
 else if(k==='hard')hard=!hard
 else if(/^ch[0-9]/.test(k))pick=+k[2]
 else if(k==='sail')start(9+pick)
 else if(k==='daily'){let n=Math.floor(Date.now()/86400000);start(9+n%10,false,1+n%9,false)}
 else if(k==='checkpoint'){store[key()]=store['ck'+slot];start(0,true)}
 else if(k==='job'||k==='ahead'){
  let t=V.task(s,s.v.n+(k==='ahead'?1:0));sel=+t.id[0];return act('d'+t.id)
 }
 else if(k==='send'||k==='express'){
  if(V.launch(s,k==='express')){id=V.task(s).id;focus=cur().trains.findIndex(t=>t.kind===V.task(s).kind);panel='';sel=-1;sound('order')}
 }
 else if(k.startsWith('perk')){
  V.learn(s,+k[4]);speed=1;sky=(sky+1)%4;hide=false;panel='';view.cam='map';save();store['ck'+slot]=store[key()]
 }
 else if(k==='supply'){
  if(!V.supply(s,V.check(s)))msg(L('周转金不足','Insufficient funds'))
 }
 else if(k==='retire'&&cur().trains.length>1){if(cur().trains[focus].bag)Mail.stop(s);cur().trains.splice(focus,1);focus=0}
 else if(k==='lang'){en=1-en;store.lang=en;document.documentElement.lang=en?'en':'zh'}
 else if(k==='mail0'||k==='mail1')Mail.sign(s,+k[4],shownMail[+k[4]])
 else if(k==='drop')Mail.stop(s)
 else if(k==='sound'){mute=!mute;store.quiet=+mute;sound('click')}
 else if(k==='missions')mode='pick'
 else if(k.startsWith('pick'))chosen=+k[4]
 else if(k==='start')start(chosen)
 else if(k==='free')start(8)
 else if(k==='cont')start(0,true)
 else if(k==='back'){save();mode='home';panel='';hide=false;demo()}
 else if(k==='retry')start(s.level,false,s.v?.day||0)
 else if(k==='next')start(s.level+1)
 else if(k==='pause'){if(speed){prev=speed;speed=0}else speed=prev}
 else if(k==='speed')speed=prev=speed===1?2:speed===2?4:1
 else if(k==='hide'){hide=!hide;marks.dataset.layout=''}
 else if(k==='sky'){if(s.storm)msg(L('台风过境中','Typhoon in progress'));else sky=(sky+1)%4}
 else if(k==='visit'){
  view.tour=sel;view.side=0;view.cam='tour';panel=''
 }
 else if(k==='close'){panel='';sel=-1}
 else if(k==='list'||k==='mail'||k==='help'||k==='new'||k==='map'){
  view.cam='map';panel=k==='new'||k==='map'?'':panel===k?'':k;sel=-1
  if(k==='map')reset(s)
  if(k==='new'){reset(s)}
  if(k==='new')msg(L('按住一座岛，拖到旁边的岛','Hold an island and drag to a neighbour'))
 }
 else if(/^s\d/.test(k)){
  let i=+k[1];if(sel>=0&&i!==sel&&panel==='station'){
   let pair=S.key(sel,i)
   if(S.links.includes(pair))return act('d'+pair)
   msg(L('接口不通，请选相邻站','No port, try a neighbour'))
  }else{sel=i;panel='station'}
 }
 else if(/^d\d/.test(k)){id=k.slice(1);focus=0;panel=cur()?'line':'quote';view.cam='map'}
 else if(k==='low'||k==='bridge'){
  let h=k==='bridge',q=S.quote(s,id,h)
  if(q.error===2)msg(L('坡度超限，请用高架','Use a viaduct'))
  else if(s.cash<q.price+(s.lines.some(l=>l.trains.length)?0:95))msg(s.lines.some(q=>q.trains.length)?L('资金不足','Insufficient funds'):L('资金不足，首列需留 ¥95','Reserve ¥95 for first train'))
  else if(S.build(s,id,h))panel='line'
 }
 else if(k==='p'||k==='c'){if(!S.order(s,cur(),+(k==='c')))msg(L('资金不足','Insufficient funds'));else focus=cur().trains.length-1}
 else if(k in S.cost){if(!S.improve(s,cur(),k))msg(s.lines.some(q=>q.trains.length)?L('资金不足','Insufficient funds'):L('首列需留 ¥95','Reserve ¥95 for first train'))}
 else if(k==='deal')S.accept(s,cur())
 else if(k==='hold'){let train=cur().trains[focus];train.hold=!train.hold}
 else if(k==='gap')cur().interval=({3:8,8:16,16:3})[cur().interval]
 else if(k.startsWith('car'))focus=+k[3]
 else if(k==='cam'){
  if(!cur()?.trains.length){let q=s.lines.find(l=>l.trains.length);if(!q)return msg(L('请先签约列车','Sign a service first'));id=q.id;focus=0}
  panel='';sel=-1;view.side=0;view.cam=view.cam==='ride'?'cab':'ride'
 }
 feedback();render();save()
}
document.addEventListener('click',e=>{let a=e.target.closest('button');if(a)act(a.dataset.act)})
document.addEventListener('pointerover',e=>{let a=e.target.closest('button'),t=$('tips');if(e.pointerType==='mouse'&&a?.dataset.tip){t.textContent=a.dataset.tip;Object.assign(t.style,{display:'block',left:Math.max(6,Math.min(innerWidth-235,e.clientX-85))+'px',top:(e.clientY>130?e.clientY-63:e.clientY+35)+'px'})}else t.style.display='none'})
let index=-1,lastPad=0,held=[]
function navigate(k){
 let buttons=[...document.querySelectorAll('button')].filter(b=>b.offsetWidth&&getComputedStyle(b).visibility==='visible')
 if(!buttons.length)return
 if(k==='ok'&&mode==='intro'&&!document.querySelector('.cue button'))return Intro.step()
 if(k==='ok'&&(mode==='intro'||teaching())&&index<0){let b=document.querySelector('.cue button');if(b)return b.click()}
 if(k==='ok'){let b=buttons.includes(document.activeElement)?document.activeElement:buttons[index];b?.click();index=-1}
 else if(k==='exit'){index=-1;act(mode==='intro'?'skip':mode!=='play'||s.result||s.v?.reward?'back':hide?'hide':panel?'close':'map')}
 else{
  index=(buttons.length+(index<0&&k<0?0:index)+k)%buttons.length
  buttons[index].focus({preventScroll:true});buttons[index].scrollIntoView({block:'nearest'})
 }
}
window.addEventListener('keydown',e=>{
 if((mode==='intro'||teaching())&&(e.key==='Enter'||e.key===' ')&&document.activeElement===document.body){let b=document.querySelector('.cue button');if(b){e.preventDefault();b.click();return}}
 if(e.key.startsWith('Arrow')){e.preventDefault();navigate(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1);return}
 if(e.key==='Escape')return navigate('exit')
 if(mode!=='play'||s.result||s.v?.reward)return
 let k=['pause','cam','hide'][B.layout[B.setup.keys].indexOf(e.key.toLowerCase())]
 if(k){e.preventDefault();act(k)}
})
function controller(t){
 let pad=navigator.getGamepads?.()[0]
 if(!pad)return
 let inputs=pad.buttons.map(b=>b.pressed)
 inputs[12]||=pad.axes[1]<-.6;inputs[13]||=pad.axes[1]>.6
 inputs.forEach((pressed,i)=>{
  if(!pressed||held[i]&&(i<12||t-lastPad<215))return
  lastPad=t
  if(i===0||i===1)navigate(i===0?'ok':'exit')
  else if(i>=12&&i<=15)navigate(i===12||i===14?-1:1)
  else if(mode==='play'&&!s.result&&!s.v?.reward&&[4,5,9].includes(i))act(i===9?'pause':i===4?'map':'cam')
 })
 held=inputs
}
let awardTime=0
let accum=0,stamp=0,last=0
function tick(delta){
 clock+=delta
 accum+=delta*(mode==='play'?speed:mode==='intro'?1:.39)
 while(accum>=S.dt){
  accum-=S.dt
  if(teaching()&&!s.v.active&&s.time>=3)continue // 第一单教完之前,钟先停着
  if(!s.result){
   S.step(s)
   if(mode==='intro');
   else if(mode!=='play'){seen=s.seq;let t=s.lines[0].trains[0];if(t.p>.82){t.p=.44;t.v=19}}
   else if(s.result){
    if(s.result>0&&!s.v?.day)store['win'+s.level]=1
    if(s.result<0&&s.v)store[key()]=store['ck'+slot]
    else store.removeItem(key())
    B.award(s,en);hide=false;panel='';render();sound('end');accum=0;break
   }else if(s.v?.n>known){
    if(store.coach&&s.v.n){store.removeItem('coach');view.cam='map';panel='';reset(s)}
    known=s.v.n;hide=false;msg(L('交付完成　','Delivered　')+known+' / '+s.v.end);sound('town')
    if(s.v.reward){speed=0;view.cam='map';panel='';accum=0;save();render();break}
    if(view.cam!=='map')msg(L('回全景接新单','Map for next order'))
   }
  }
 }
 if(mode==='intro'){
  Intro.update(delta)
  if(Intro.on)for(let t of s.lines[0].trains)if(t.run&&t.v>1&&clock>chuffAt){chuffAt=clock+Math.max(.15,3.1/t.v);chuff(t.v)}
 }else feedback()
 if(undo&&clock>undo.until)undo=null
 wallet+=(s.cash-wallet)*Math.min(1,delta*4);if(Math.abs(s.cash-wallet)<1)wallet=s.cash
 if(mode==='play'&&!s.result&&clock>awardTime){
  awardTime=clock+1
  for(let title of B.award(s,en))if(!hide)msg('✓　'+title)
 }
 if(clock>stamp){stamp=clock+.24;render()}
 if(clock>last){last=clock+3;save()}
 ambience(clock,s.storm||mode!=='intro'&&sky===3,view.cam==='map'?0:cur()?.trains[focus]?.v||0,mode==='play'?s.level%10+1:0)
 draw(s,clock,s.storm?3:sky,lay?.id||id,focus,panel==='quote'||!!lay?.id,delta)
 sketching();coaching()
}
function coaching(){
 let next=teaching()&&view.cam==='map'&&!lay&&V.task(s,+s.v.active),t=next&&!S.byId(s,next.id)&&(!s.v.active||early)&&next.id
 Intro.guide(t?[+t[0],+t[1]].map(i=>spot(S.stations[i][2],S.stations[i][4]+2,S.stations[i][3])):null,clock)
}
await init();if(newcomer)opening();else demo();render();$('load').remove()
let then=performance.now()
function frame(t){controller(t);if(!window.game?.manual)tick(Math.min(.15,(t-then)/1000));then=t;requestAnimationFrame(frame)}
requestAnimationFrame(frame)
addEventListener('pagehide',save)
if(location.search.includes('test'))window.game={get s(){return s},act,tick,view}
