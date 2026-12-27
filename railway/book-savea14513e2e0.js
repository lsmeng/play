import * as V from './voyage.js'
import {missions,stage,byId,stations} from './sim.js'
const store=window.__saveStore
export const setup={quality:0,vol:3,keys:0,large:0,safe:0,calm:0,...JSON.parse(store.setup||'{}')}
export const layout=[[' ','v','h'],['p','c','i'],['z','x','a']]
export function style(){
 document.documentElement.className=(setup.large?'large ':'')+(setup.safe?'safe ':'')+(setup.calm?'calm':'')
 store.setup=JSON.stringify(setup)
}
style()
export function configure(k){
 let key=['quality','vol','keys','large','safe','calm'][k]
 setup[key]=(setup[key]+1)%([3,5,3,2,2,2][k])
 style()
}
const badges=[
 ['第一根枕木','First sleeper',s=>s.lines.length],
 ['第一张车票','First ticket',s=>s.pass],
 ['一舱鲜鱼','First catch',s=>s.goods],
 ['百人专列','100 passengers',s=>s.pass>=100],
 ['千人同行','1000 passengers',s=>s.pass>=1000],
 ['货轮接驳','100 tons',s=>s.goods>=100],
 ['重载运输','1000 tons',s=>s.goods>=1000],
 ['水上长虹','Viaduct',s=>s.lines.some(l=>l.high)],
 ['自动闭塞','Automatic signals',s=>s.lines.some(l=>l.signal)],
 ['三班轮转','Three shifts',s=>s.lines.some(l=>l.trains.length===3)],
 ['抢修队','Restoration crew',s=>s.repairs],
 ['风眼常客','Ten repairs',s=>s.repairs>=10],
 ['急件专递','Rush order',s=>s.bonus],
 ['千金','First thousand',s=>s.cash>=1000&&s.pass+s.goods>0],
 ['万金','Ten thousand',s=>s.cash>=10000],
 ['首座港城','First port',s=>s.nodes.some(n=>stage(n)===2)],
 ['七港争辉','Seven ports',s=>s.nodes.every(n=>stage(n)===2)],
 ['环线成网','Eight routes',s=>s.lines.length>=8],
 ['潮头交单','First express',s=>s.v?.medals],
 ['金牌调度','Nine expresses',s=>s.v?.medals>=9],
 ['过冬','First season',s=>s.v?.n>=9],
 ['每日航班','Daily complete',s=>s.v?.day&&s.result>0],
 ['逆风航行','Expert win',s=>s.v?.hard&&s.result>0],
 ['跨海信使','Sea mail',s=>s.posted],
 ['海上邮局','Ten mailbags',s=>s.posted>=10],
 ...V.charts.map((c,i)=>[c[0],c[1],s=>s.v?.idx===i&&!s.v.day&&s.result>0])
]
export function award(s,en){
 let out=[]
 badges.forEach(([cn,eng,test],i)=>{if(!store['badge'+i]&&test(s)){store['badge'+i]=1;out.push(en?eng:cn)}})
 return out
}
export function pages(mode,pick,hard,slot,L,btn,en){
 let html='',back=btn('back',L('返回车站','Back'))
 if(mode==='atlas'){
  let c=V.charts[pick]
  html='<h2>'+L('群岛纪事','Island journals')+'</h2><div class="chapters rows">'+V.charts.map((r,i)=>btn('ch'+i,'<b>'+String(i+1).padStart(2,'0')+'</b> '+r[en]+(store['win'+(i+9)]?' ✓':''),pick===i?'on':'')).join('')+'</div><p class="letter">'+c[6+en]+'</p><p>'+L('四季 · 36 张运单　季末 ','4 seasons · 36 orders　')+c[8+en]+'</p><div class="pair">'+btn('hard',hard?L('困难','Expert'):L('标准','Standard'))+btn('sail',L('本章启程','Begin'),'go')+'</div><div class="pair">'+back+btn('daily',L('今日挑战 · 9 单','Daily · 9 orders'))+'</div>'
 }else if(mode==='records'){
  let n=badges.filter((_,i)=>store['badge'+i]).length
  html='<h2>'+L('纪念车票','Souvenirs')+'　'+n+' / '+badges.length+'</h2>'+back+'<div class="stamps">'+badges.map((b,i)=>'<span class="'+(store['badge'+i]?'earned':'')+'">'+(store['badge'+i]?'✓ ':'')+b[en]+'</span>').join('')+'</div>'
 }else if(mode==='slots'){
  html='<h2>'+L('值班簿','Save slots')+'</h2><p>'+L('选定一册后，新开局会覆盖该册的自动存档。','A new run overwrites the selected slot.')+'</p><div class="rows">'+[0,1,2].map(i=>{
   let s=JSON.parse(store['rail'+i]||'[]')[0]
   return btn('slot'+i,'0'+(i+1)+'　'+(s?missions[s.level][en]+'<em>'+Math.floor(s.time/60)+' min</em>':L('空白','Empty')),i===slot?'on':'')
  }).join('')+'</div>'+back
 }else if(mode==='settings'){
  let yes=L('开','On'),no=L('关','Off')
  html='<h2>'+L('设置','Settings')+'</h2><div class="rows">'+[
   [L('画质 · 刷新生效','Quality · reload'),L(['自动','节能','高'],['Auto','Low','High'])[setup.quality]],
   [L('总音量','Volume'),setup.vol*25+'%'],
   [L('暂停 / 跟车 / 隐藏','Pause / Ride / Hide'),layout[setup.keys].join(' ').replace(/^ /,'Space').toUpperCase()],
   [L('大号字幕','Large captions'),setup.large?yes:no],
   [L('色弱辅助','Color assist'),setup.safe?yes:no],
   [L('减少晃动','Reduce motion'),setup.calm?yes:no]
  ].map(([label,v],i)=>i===2&&matchMedia('(pointer:coarse)').matches?'':btn('set'+i,label+'<em>'+v+'　↻</em>')).join('')+'</div><p>'+(matchMedia('(pointer:coarse)').matches?'':L('手柄方向键选项，A 确认，B 返回，Start 暂停，肩键切视角。','D-pad selects, A confirms, B returns, Start pauses, shoulder buttons change views.'))+'</p><div class="pair">'+back+btn('credits',L('制作名单','Credits'))+'</div>'
 }else if(mode==='credits'){
  html='<h2>'+L('制作名单','Credits')+'</h2><p>'+L('创意与监制　项目委托人<br>设计、程序、美术、作曲　Codex<br>独立评审　Opus','Direction　Project creator<br>Game, code, art & music　Codex<br>Independent review　Opus')+'</p><p>Three.js　Three.js Authors<br>Ma Shan Zheng　Ma Shan Zheng Project Authors</p>'+back
 }
 return '<article class="'+mode+'">'+html+'</article>'
}
export function waybill(s,L,btn,route,en){
 let v=s.v,t=V.task(s),err=V.check(s,t),line=byId(s,t.id),ch=V.charts[v.idx],next=v.n+1<v.end?V.task(s,v.n+1):null
 let load=kind=>kind?L('货','Cargo '):L('客','Pax ')
 let todo={
  rail:L('先铺这段轨道','Build this route'),train:L('签约或恢复','Sign or resume ')+load(t.kind)+L('运',''),
  signal:L('安装自动闭塞','Install signals'),ice:L('补冰 3 单 · ¥65','Ice ×3 · ¥65'),gap:L('班距调至 3 秒','Set 3 s gap'),high:L('升为高架','Elevate'),
  c:L('增开或恢复货运','Add or resume cargo'),p:L('增开或恢复客运','Add or resume passengers'),extra:L('增开或恢复第二列','Add or resume second ')+load(t.kind),
  stock:L('等第二站备足 40 或 ¥90 调粮','Wait for 40 at end or buy ¥90'),repair:L('修好再发车','Repair first'),
  relay:L('邻线有车在途时发车','Wait for adjacent train in motion'),fleet:L('七岛都建成港城','Develop all seven ports')
 }
 let title=(v.day?L('每日','Daily'):V.seasonNames[t.a][en])+'　'+(v.n+1)+' / '+v.end
 if(t.i===8)title=ch[8+en]+'　'+(v.n+1)+' / '+v.end
 let body=btn('job','<em>'+title+'</em>'+route(t.id)+'<strong>'+load(t.kind)+(v.active?v.done+'/':'')+t.need+(v.active?' · '+Math.max(0,Math.ceil(v.deadline-s.time))+' s':'')+'</strong>','manifest')
 if(v.active){
  let progress=Math.min(100,v.done/t.need*100)
  body+='<div class="bar"><div style="width:'+progress+'%"></div></div>'
  if(next)body+=btn('ahead',L('下一单　','Prepare　')+route(next.id)+'　'+load(next.kind),'prepare')
  if(v.fast)body+='<small>★　'+L('特急奖金','Express')+' ¥380</small>'
 }else if(err)body+=btn(err==='ice'||err==='stock'?'supply':'job',todo[err]+'　›','ticket')
 else body+='<div class="pair">'+btn('send',L('签收普单','Accept'),'ticket')+btn('express',L('特急 ★','Express ★'),'go',L('限时冲刺，多得 ¥380 和一枚金章，超时转普单','Beat the timer for ¥380. Late orders become regular.'))+'</div>'
 return '<section class="bill">'+body+'</section>'
}
