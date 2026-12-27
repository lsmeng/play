import {districts,ledger} from './district.mjs'
import {routes} from './routes.mjs'
import {pages} from './field.mjs'
import {levels} from './sim.mjs'
export const stock=['拆除|Clear','梁柱|Frame','斜撑|Brace','剪力墙|Wall','阻尼器|Damper','支座|Base']
const defaults=()=>({field:{},best:{},draft:{},last:0,route:0,lastFloor:0,attempts:{},volume:70,music:true,slot:1})
export function openSlot(n){let save=defaults();try{Object.assign(save,JSON.parse(localStorage.getItem('qt-full'+n)))}catch{}save.slot=n;save.en??=!!window.startEnglish
 // Anyone with work on file keeps the full instrument panels.
 save.expert??=[save.draft,save.best,save.attempts,save.field].some(o=>o&&Object.keys(o).length)
 return save}
export function desk(s,{btn,tr,save,draw,act,view,load,post}){
 const layer=document.createElement('div');document.body.append(layer);layer.id='curtain'
 let pane='',binding=null
 const line=(l,r)=>'<div class="row option">'+tr(l)+r+'</div>'
 let district=0
 const badges=()=>{
  const {best:b,field:f}=s.save
  return [...levels.map((l,i)=>[pages[i][0],b[i]!=null,pages[i][3]]),
   ...levels.map((l,i)=>[pages[i][1],f[i]?.stage===3||!!s.save.stamps?.[i],'现场签章|Field stamp']),
   ...levels.map((l,i)=>[tr('震后鉴定 |Survey ')+(i+1),(s.save.cases?.[i]?.solved||0)>=3,tr(l.name)+' × 3']),
   ...levels.map((l,i)=>[tr('压线 |Inverse ')+(i+1),!!s.save.calibration?.[i],tr(l.name)+' · '+(s.save.calibration?.[i]??'—')+'×']),
   ...districts.map(([label],j)=>[label,!!s.save.seals?.[j],'三站联保|District seal']),
   ...routes.slice(1).map(([name,desc],i)=>[name,levels.every((_,j)=>b[12*(i+1)+j]!=null),desc]),
   ['首席工程师|Chief engineer',Object.keys(b).length===120,'完成全部委托|All contracts'],
   ['不差一分|Exact change',s.save.exact,'用完每一万并通过|Pass at the budget limit'],
   ['回到震前|Rewind',s.save.replayed,'慢放回看|Review in slow motion'],
   ['第一份签名|First signature',Object.keys(b).length>0,'首次通过|First pass']]
 }
 function show(k){
  pane=k;s.modal=k;binding=null;layer.hidden=!k
  if(!k){layer.innerHTML='';return}
  let v=s.save,body='',title='',on=x=>x?'开|On':'关|Off'
  if(k==='settings'){
   title='工程台设置|Controls'
   body=line('画质|Quality',btn('low',v.low?'节能|Low':v.adaptive?'自动|Auto':'精细|High'))+line('总音量|Volume',btn('down','−')+'<b>'+v.volume+'%</b>'+btn('up','+'))+
    line('配乐|Music',btn('music',on(v.music)))+line('手记字号|Captions',btn('large',v.large?'大|Large':'标准|Normal'))+
    line('色弱标记|Colour aid',btn('contrast',on(v.contrast)))+line('减少晃动|Reduce motion',btn('still',on(v.still)))+
    (crisp.touch?'':line('试震 / 暂停|Run / Pause',btn('bind',v.key||'Space'))+line('手柄|Gamepad','<small>'+tr('方向键选择 · A 确认 · B 返回|D-pad · A confirm · B back')+'</small>'))+
    line('专业数据|Engineering data',btn('expert',on(v.expert)))+line('语言|Language',btn('en',v.en?'中文':'EN'))+btn('credits','制作名单|Credits')+btn('slots','存档|Saves')+btn('book','签章|Journal')
  }else if(k==='slots'){
   title='切换工作档案|Profiles'
   body=[1,2,3].map(n=>{let q=openSlot(n);return line('0'+n+'　'+Object.keys(q.best).length+'/120　'+tr(levels[q.last].name),btn('slot'+n,v.slot===n?'当前|Active':'切换|Use'))}).join('')
  }else if(k==='district'){
   title='三站联保|District bids'
   body=ledger(v,district,tr,btn,stock)
  }else if(k==='book'){
   let a=badges()
   title=tr('工程签章|Journal')+'　'+a.filter(t=>t[1]).length+' / '+a.length
   body=btn('district','三站联保|District bids')+(Object.keys(v.letters||{}).length?btn('album','回访我的楼 |My builds','main'):'')+'<div class="seals">'+a.map(([label,earned,note])=>'<div class="'+(earned?'ink':'')+'"><b>'+(earned?'✓ ':'◇ ')+tr(label)+'</b><small>'+tr(!earned&&pages.some(p=>p[0]===label)?'验收后拆信|Pass to open':note)+'</small></div>').join('')+'</div>'
  }else if(k==='credits'||k==='ending'){
   title=k==='credits'?'制作名单|Credits':'第十三封信|Letter thirteen'
   body=(k==='ending'?'<p>'+tr(pages.at(-1)[3])+'</p><p>'+tr('十二站里，已验收 |Stations signed ')+levels.filter(l=>v.best[l.id]!=null).length+' / 12</p>':'')+
   '<h2>'+tr('抗震高楼 · 十二站来信|Quake Tower · Twelve Letters')+'</h2><p>'+tr('原创设计、程序、美术与合成音乐　抗震高楼制作组 · Codex|Design, code, art and score · Quake Tower project / Codex')+'</p><p>Three.js · MIT<br>Poly Haven · CC0<br>Smiley Sans · OFL 1.1</p><p>'+tr('模拟城市和合成地震动，仅供教学。完整署名见 SOURCES.md。|Fictional places and synthetic motions. Educational use only. Credits in SOURCES.md.')+'</p>'+btn('book','签章册|Journal')+btn('home','标题|Title')
  }else if(k==='pause'){
   title='已暂停|Paused'
   body=btn('back','继续|Resume','main')+btn('settings','设置|Settings')+btn('home','标题|Title')
  }
  layer.innerHTML='<section class="list guide"><div class="row"><h2>'+tr(title)+'</h2>'+btn('back','✕')+'</div>'+body+'</section>'
 }
 function prefs(){
  document.body.classList.toggle('contrast',!!s.save.contrast)
  document.body.style.setProperty('--sub',s.save.large?'1.22em':'1em')
  view.resize?.()
 }
 function action(a){
  if(a==='district'){district=s.phase==='title'?0:Math.floor(s.i/3);show('district');return true}
  if(['book','credits','settings','slots','ending','suspend'].includes(a)){show(a==='suspend'?'pause':a);return true}
  return false
 }
 layer.onclick=e=>{
  let a=e.target.closest('button')?.dataset.a,v=s.save;if(!a)return
  if(action(a))return
  if(a.startsWith('zone')){district=+a.slice(4);show('district');return}
  if(a.startsWith('bid')){show('');load(+a.slice(3));return}
  if(a==='album'){show('');act(a);return}
  if(a==='bind'){binding=true;e.target.textContent=tr('请按键|Press key');return}
  if(a==='back'||a==='home'){show('');if(a==='home')act('home');return}
  if(a.startsWith('slot')){
   window.startEnglish=!!s.save.en;s.save=openSlot(+a.at(-1));save();prefs();show('');act('home');return
  }
  if(a==='low'){
   if(v.low){v.low=false;v.adaptive=true}
   else if(v.adaptive)v.adaptive=false
   else v.low=true
  }
  else if(a==='up'||a==='down'){v.volume=Math.min(100,Math.max(0,v.volume+(a==='up'?10:-10)));s.silent=v.volume===0}
  else v[a]=!v[a]
  save();prefs();draw();show(pane)
 }
 layer.hidden=true
 let last='',idx=0,next=0
 function pad(){
  const g=navigator.getGamepads?.().find?.(Boolean);if(!g)return
  let code=g.buttons.findIndex(b=>b.pressed)
  if(code<0)code=g.axes[0]>.6?15:g.axes[0]<-.6?14:g.axes[1]>.6?13:g.axes[1]<-.6?12:-1
  if(code===last&&(code<12||performance.now()<next))return
  next=performance.now()+(code===last?150:350);last=code
  let list=[...document.querySelectorAll((s.modal?'#curtain':'#ui')+' button')].filter(b=>b.offsetWidth>0)
  if(!list.length)return
  if([12,13,14,15].includes(code)){idx=(idx+([12,14].includes(code)?-1:1)+list.length)%list.length;list[idx].focus();list[idx].scrollIntoView({block:'nearest'})}
  if(code===0){
   const item=list[idx%list.length],action=item.dataset.a
   item.click()
   let fresh=[...document.querySelectorAll((s.modal?'#curtain':'#ui')+' button')].filter(b=>b.offsetWidth>0)
   let stay=fresh.findIndex(b=>b.dataset.a===action)
   idx=stay>=0?stay:Math.min(idx,Math.max(0,fresh.length-1))
   fresh[idx]?.focus()
  }
  if(code===1)escape()
  if(code===9)show(s.modal?'':'pause')
 }
 function escape(){if(s.modal)show('');else if(['help','list'].includes(s.phase))act('close');else show('pause')}
 function keyboard(e){
  if(e.key==='Escape'){escape();return true}
  if(binding){e.preventDefault();if(!e.key.startsWith('Arrow')&&!/^[1-5]$/.test(e.key)){s.save.key=e.key===' '?'Space':e.key;save();show('settings')}return true}
  return !!s.modal
 }
 prefs()
 return {action,pad,keyboard,show}
}
