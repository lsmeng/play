import {bay} from './hold.mjs'
import {connect,hasSupply,wholePercent} from './sim.mjs'
import {recovery,assignment} from './recovery.mjs'
import {deploy,moveClaw,guide,onMark} from './grip.js'
import {local,number,series} from './watch.mjs'
import {instruction} from './sounder.js'
import {tide} from './tide.js'
import {scope,input,calibrate} from './scope.js'
import {passages} from './voyage.mjs'
import {radio} from './pilot.js'
import {faunaInfo,challenge,medal} from './field.js'
import * as T from './vendor/three.webgpu.js'
import {expedition,nav,complete,tick,ping,need,select,sectors,clamp,speed} from './sim.mjs'
import {world} from './world.js'
import {loadMaps} from './reef.js'
import {camera,Water} from './water.js'
import {Cabin} from './cabin.js'
import {Sound} from './audio.js'
import {map,hud} from './instruments.js'
import {observatory,exercise} from './obs.js'
import {next,automatic,blend,motion} from './sim.mjs'
import {missions as dives,ending,intro,bonus} from './story.js'

const $=s=>document.querySelector(s),q=new URLSearchParams(location.search)
const touch=matchMedia('(pointer:coarse)').matches||q.has('touch'),low=touch||q.has('low')
const canvas=$('#view'),layer=$('#overlay'),ui=$('#ui'),pad=$('#touch')
const slot=+localStorage.getItem('jh.slot')||1,store='jinghai.watch.'+slot
let data={mod:0,en:false,done:{},boxes:{},correct:{},photos:{},medals:{},record:null}
try{Object.assign(data,JSON.parse(localStorage.getItem(store)||'{}'))}catch{}
const save=()=>{try{localStorage.setItem(store,JSON.stringify(data))}catch{
  try{localStorage.setItem(store,JSON.stringify({...data,photos:{}}))}catch{document.body.dataset.storage='full'}
 }}
let en=q.has('en')||data.en
const say=(a,b)=>en?b:a,tr=v=>v[+en],num=n=>String(n).padStart(2,'0'),count=o=>Object.keys(o).length
const sound=new Sound(q.get('mute')==='1'||data.mute)
const zones=[['透光海岭','Sunlit ridge'],['微光中层','Twilight shelf'],['无光陆坡','Midnight slope'],['热液烟林','Vent forest'],['深渊平原','Abyssal plain'],['海沟轴谷','Hadal trench']]
const mods=[['长航氧舱','Oxygen scrubber'],['加强壳体','Reinforced hull'],['节电阵列','Efficient array'],['矢量推进','Vector drive']]
const descriptions=[['氧耗减少 20%','20% less oxygen use'],['耐压余量增加 11 米','11 m extra depth margin'],['探灯省电 45%，声呐耗电 2%','45% less lamp drain, 2% sonar cost'],['航速提高 25%','25% more thrust']]
const label=i=>g.rescue&&i===0?say('起潜标','Launch beacon'):g.rescue&&i>=5?say('冷却舱 ','Coolant ')+(i===5?'A':'B'):i>=7?tr(g.points[i].name):i>=5?say('补给舱','Supply'):tr(dives[g.id].labels[i])
const zoneName=(id)=>tr(zones[id/3|0])+(id%3===2&&id<15?' → '+tr(zones[1+(id/3|0)]):'')
const r=new T.WebGPURenderer({canvas,forceWebGL:q.get('gl')==='1',antialias:false})
let lostDevice=false
function recover(missingFilter=false){
 if(lostDevice)return
 lostDevice=true
 const url=new URL(location.href)
 url.searchParams.set('gl','1')
 if(missingFilter)url.searchParams.set('basicFilter','1')
 const boot=$('#boot')
 boot.hidden=false
 boot.innerHTML='<p>'+say('绘图设备已断开，正在重新连接','Graphics device lost. Reconnecting…')+'</p>'
 const stamp=Number(sessionStorage.getItem('lastGraphicsRetry')||0)
 if(Date.now()-stamp>90000){
  sessionStorage.setItem('lastGraphicsRetry',String(Date.now()))
  setTimeout(()=>location.replace(url),900)
 }else{
  url.searchParams.set('low','1')
  boot.innerHTML='<a style="color:white" href="'+url.href+'">'+say('重新加载低画质模式','Reload in low detail')+'</a>'
 }
}
r.onDeviceLost=()=>{r._isDeviceLost=true;recover()}
const [maps]=await Promise.all([loadMaps(),r.init()])
const basicFilter=q.has('basicFilter')||(r.backend.isWebGLBackend&&!r.getContext().getExtension('EXT_texture_filter_anisotropic'))
function checkTextures(scene){
 if(!basicFilter)return
 for(const tex of Object.values(maps))tex.anisotropy=1
 scene.traverse(o=>{
  if(!o.material)return
  for(const m of [].concat(o.material))for(const k of ['map','normalMap','bumpMap','roughnessMap'])if(m[k])m[k].anisotropy=1
 })
}
r.shadowMap.enabled=!low;r.shadowMap.type=T.PCFShadowMap
const cam=camera(),water=new Water(r,low,maps),cabin=new Cabin(maps)
let g,W,t=0,clock=0,acc=0,last=0,keys={},stick={w:0,s:0},screen='home',page=0,chosen=0,returnTo='home',scale=low?.78:1,lastSave=-3,flash='',until=0,task,prev=0,lastGoal='',fcount=0,perfTime=0,slowWindows=0
function size(){
 const d=Math.min(devicePixelRatio,2),w=innerWidth,h=innerHeight
 const k=Math.min(scale,(low?1000:2220)/Math.max(w,h))
 layer.width=w*d;layer.height=h*d;layer.getContext('2d').scale(d,d)
 r.setSize(Math.round(w*k),Math.round(h*k),false);water.size(canvas.width,canvas.height)
 cam.aspect=w/h;cam.updateProjectionMatrix()
}
size();addEventListener('resize',size)
let external=false,capture=false,viewPhoto='',wonMedal=false
const special=i=>challenge(i)[+en]+'　'+challenge(i)[2+Number(en)]
function photograph(){
 const candidates=W.animals.filter(a=>a.visible).map(a=>{
  let point=a.position.clone().project(cam)
  return {obj:a,point,center:Math.hypot(point.x,point.y),distance:cam.position.distanceTo(a.position)}
 }).filter(e=>e.point.z<1&&e.point.z>0&&Math.abs(e.point.x)<.78&&Math.abs(e.point.y)<.7&&e.distance<33)
 candidates.sort((a,b)=>a.center-b.center)
 if(!candidates.length){toast(say('将生物移入视野中央，距离 33 米内','Center an animal within 33 m'));return}
 const subject=candidates.find(a=>a.obj.userData.mark===g.target)??candidates[0],kind=subject.obj.userData.kind
 if(!faunaInfo[kind])return
 let valid=need(g)==='photo'&&subject.obj.userData.mark===g.target
 let pic=document.createElement('canvas');pic.width=512;pic.height=Math.min(460,Math.round(512*canvas.height/canvas.width))
 pic.getContext('2d').drawImage(canvas,0,0,canvas.width,canvas.height,0,0,pic.width,pic.height)
 data.photos[kind]={image:pic.toDataURL('image/jpeg',.73),id:g.id,depth:g.depth.toFixed(1)}
 save();sound.play('sample');if(valid){beginTask('photo');return}viewPhoto=kind;returnTo='dive';show('photo')
}
function reset(){
 keys={};stick.w=stick.s=0;pad.querySelector('i').style.transform='';pad.querySelectorAll('.active').forEach(o=>o.classList.remove('active'))
}
function start(id,restore=false,mode='dive'){
 external=false;const fresh=expedition(id,data.mod,count(data.done));fresh.storm=!!(data.storm||data.daily);fresh.daily=!!data.daily;fresh.heard={};fresh.crossed=false
 if(mode==='dive'&&(restore?data.record?.rescue:data.rescue&&!data.daily))recovery(fresh)
 if(restore&&data.record?.id===id){
  const {flags,scanned,...saved}=structuredClone(data.record)
  Object.assign(fresh,saved);fresh.points.forEach((p,i)=>{p.done=!!flags[i];p.scanned=scanned?.[i]});motion(fresh)
 }
 if(!W||g.id!==id||!!g.rescue!==!!fresh.rescue){W?.dispose();g=fresh;W=world(g,low,maps);checkTextures(W.scene)}
 else {
  // Keep the references held by the scene, clear fields created after launch.
  fresh.points=fresh.points.map((p,i)=>Object.assign(g.points[i],p))
  for(const field of Object.keys(g))if(!Object.hasOwn(fresh,field))delete g[field]
  Object.assign(g,fresh)
 }
 t=g.time;cabin.last=-1;lastSave=-5;lastGoal='';flash='';show(mode)
 if(q.has('test'))Object.assign(window,{game:g,W})
 if(mode==='dive'){checkpoint();if(!restore){data.safe=data.record;save()}}
}
function checkpoint(){
 if(g.state==='won'||g.state==='lost'||screen==='home')return
 let snap={flags:g.points.map(p=>p.done),scanned:g.points.map(p=>!!p.scanned)}
 for(let k of ['vx','vy','vz','hit','quake','work','sampleTime','freedAt','tether','band','bandAt','drafts','rescue','payload','reserve','eye','pod','hunter','rings','bait','echo','noise','hush','bottle','cargo','lampAt','repels','strikes','arcs','float','deployed','flow','sampled','storm','daily','upgrade','casts','bonus','chain','heard','crossed','front','blackout','miss','id','mod','limit','target','score','air','hull','cell','time','x','y','z','pitch','yaw','light','pings','next','depth','pressure','lock'])snap[k]=g[k]
 data.record=structuredClone(snap);save();lastSave=g.time
}
const symbol='<svg width="53" height="40" viewBox="0 0 56 40" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 10Q28 48 55 10M1 4Q28 31 55 4M9 30L28 38 47 30M28 3V32"/></svg>'
const button=(id,text,cls='',hint='')=>'<button data-act="'+id+'" class="'+cls+'" '+(hint?'aria-description="'+hint+'"':'')+'>'+text+'</button>'
const closeBtn=()=>button('back','×','sub')
const row=html=>'<div class="row">'+html+'</div>'
const item=(a,b)=>'<div class="spread"><span>'+a+'</span><em>'+b+'</em></div>'
const sheet=(title,body,footer='',close=true,wide=false)=>'<div class="veil"><article class="sheet '+(wide?'wide':'')+'"><header class="spread"><h2>'+title+'</h2>'+(close?closeBtn():'')+'</header>'+body+(footer?'<footer class="row">'+footer+'</footer>':'')+'</article></div>'
const readSlot=i=>{try{return JSON.parse(localStorage.getItem('jinghai.watch.'+i))}catch{return null}}
const hotkeys=['KeyW','KeyS','KeyA','KeyD','Space','KeyC','KeyF','KeyR','KeyE','KeyL','KeyQ','KeyB','KeyV','ShiftLeft','Tab']
const legends=['前进','后退','左移','右移','上浮','下潜','对准','静航','作业','探灯','声呐','伴航','摄影','冲刺','航图']
const legendEN=['Thrust','Reverse','Port','Starboard','Rise','Sink','Face','Silent','Work','Lamp','Ping','Chase','Photo','Boost','Chart']
let bind='',padDown=[],padKeys={},joy=false
const codeFor=k=>data.layout?.[k]||k
const cap=k=>codeFor(k).replace('Key','').replace('Digit','')
function keyText(text){
 if(touch||!data.layout)return text
 return text.replace(/空格|\b(Space|Tab|Shift|[A-Z])\b/g,k=>{
  const code=k==='空格'?'Space':k==='Shift'?'ShiftLeft':k.length===1?'Key'+k:k
  return codeFor(code)===code?k:cap(code)
 })
}
const mapKey=k=>hotkeys.find(x=>codeFor(x)===k)||(hotkeys.includes(k)?'':k)
function apply(){
 document.documentElement.style.setProperty('--sub',data.large?'1.22em':'1em')
 document.body.classList.toggle('contrast',!!data.contrast)
 sound.level=(data.gain??4)*.145
 if(sound.out)sound.out.gain.value=sound.mute?0:sound.level
}
apply()
function logbook(){
 const c=o=>Object.keys(o||{}).length
 const items=series.map(i=>[tr(dives[i].name),data.done[i],say('完成测线 ','Complete ')+num(number(i))])
 function add(cn,eng,n,total,k){items.push([say(cn,eng),n>=total,k+'　'+Math.min(n,total)+' / '+total])}
 for(let [n,a,b] of [[1,'第一片叶','Leaf'],[5,'海洋制图员','Cartographer'],[12,'走遍陆坡','Slope survey'],[20,'全海域普查','Full survey']])add(a,b,c(data.casts),n,say('野外记录','Casts'))
 for(let [n,a,b] of [[1,'第一声','First voice'],[9,'留声机','Gramophone'],[11,'值班簿','Duty book']])add(a,b,c(data.boxes),n,say('匣子','Tapes'))
 add('取景框','Viewfinder',c(data.photos),1,say('摄影','Photo'))
 add('海洋图志','Marine atlas',c(data.photos),7,say('物种','Species'))
 add('无误差','Exact',c(data.correct),5,say('作业无失误','Clean'))
 add('破浪','Breaker',c(data.medals),3,say('挑战','Distinctions'))
 add('顶流','Into the current',c(data.hard),1,say('风暴通关','Storm clear'))
 add('一网打尽','Tow net',data.best||0,8,say('单关洋流记录','Drifts per line'))
 add('接力','Relay',data.relay||0,4,say('单关翼标','Gliders in a line'))
 add('冲浪手','Surfer',data.bestDraft||0,3,say('单关借流','Rides in one run'))
 add('冷藏室','Cold storage',c(data.salvage),1,say('打捞','Salvage'))
 add('最后的副本','Last copy',c(data.salvage),11,say('打捞','Salvage'))
 add('无损','Lossless',Object.values(data.salvage||{}).filter(x=>x>=95).length,3,say('完好率 ≥95%','Integrity ≥95%'))
 add('今日值班','Duty today',c(data.days),1,say('每日测线','Daily'))
 return items
}
const today=()=>{let t=new Date();return Math.floor(Date.UTC(t.getFullYear(),t.getMonth(),t.getDate())/86400000)}
function deck(name,back){
 const yes=v=>v?say('开','On'):say('关','Off')
 const pick=(id,a,b)=>button(id,'<span>'+a+'</span><em>'+b+'</em>','pick')
 if(name==='slots')return sheet(say('潜航档案','Dive files'),[1,2,3].map(i=>{
  const d=readSlot(i)
  return pick('slot'+i,(slot===i?'◆　':'')+num(i)+(d?.record?'　'+tr(dives[d.record.id].name):''),d?count(d.done)+' / 11':say('空白','Empty'))
 }).join('')+'<p>'+say('自动保存。切换时原档案保持不变。','Autosave. Switching preserves the previous file.')+'</p>',back)
 if(name==='settings')return sheet(say('驾驶台设置','Console'),
 pick('quality',say('画质','Rendering'),touch?say('触屏自适应','Touch auto'):low?say('流畅','Fast'):say('精细','Fine'))+
 pick('gain',say('总音量','Master'),(data.gain??4)*20+'%')+
 pick('large',say('大号字幕','Large captions'),yes(data.large))+
 pick('contrast',say('色弱辅助','Color assist'),yes(data.contrast))+
 pick('steady',say('减少晃动','Reduce shake'),yes(data.steady))+
 pick('keys',say('自定义键位','Rebind controls'),'›')+
 '<p>'+say('手柄　左杆驾驶，右杆转向，扳机升降，A 作业，B 灯，X 声呐，Y 对准，LB 伴航，RB 加速，方向键拍照 / 静航 / 航图。菜单用方向键、A 和 B。','Controller　Sticks move and look. Triggers change depth. A work, B light, X sonar, Y track, LB chase, RB boost. D-pad photo / cruise / chart. Navigate with D-pad, A and B.')+'</p>',back+listenBtn()+lang())
 if(name==='keys')return sheet(say('点选功能后按键','Select then press a key'),hotkeys.map((k,i)=>pick('bind'+i,(en?legendEN:legends)[i],bind===k?'…':cap(k))).join(''),button('resetkeys',say('默认','Reset'))+back)
 if(name==='badges'){
  let a=logbook()
  return sheet(say('值班荣誉　','Honours　')+a.filter(x=>x[1]).length+' / '+a.length,a.map(([title,done,k])=>item((done?'◆　':'◇　')+title,'<small>'+k+'</small>')).join('')+'<hr>'+Object.keys(data.casts||{}).map(key=>{
   let [id,idx]=key.split('-');return item(num(number(+id)),idx>=7?tr(passages[id].casts[idx-7].name):tr(dives[id].labels[idx]))
  }).join(''),back)
 }
 if(name==='credits')return sheet(say('制作名单','Credits'),'<p class="lead">'+say('静海回声　长航版','Echoes of Jinghai')+'</p>'+
 item(say('开发与美术','Design & development'),'Codex')+item(say('图形','Graphics'),'Three.js')+item(say('海岸岩石纹理','Coast texture'),'Poly Haven')+
 item(say('声场与配乐','Audio'),'Web Audio　/　11')+'<p>'+say('感谢 NOAA、WHOI、USGS 的公开科普资料。这里的海盆、人物和观测网均为虚构。','Thanks to NOAA, WHOI and USGS for public science resources. Fictional basin, crew and station network.')+'</p>',back)
}
function pollPad(){
 const j=Array.from(navigator.getGamepads?.()||[]).find(Boolean)
 if(!j){padKeys={};padDown=[];return}
 const axis=i=>Math.abs(j.axes[i])>.19?j.axes[i]:0,pressed=j.buttons.map(b=>b.pressed)
 const first=i=>pressed[i]&&!padDown[i]
 if(screen==='sample'){
  padKeys={ArrowRight:axis(0),ArrowDown:axis(1)}
  if(first(0))act('catch')
  else if(first(1))act('abort')
 }else if(screen==='dive'){
  padKeys={KeyW:Math.max(0,-axis(1)),KeyS:Math.max(0,axis(1)),KeyA:Math.max(0,-axis(0)),KeyD:Math.max(0,axis(0)),ArrowLeft:Math.max(0,-axis(2)),ArrowRight:Math.max(0,axis(2)),ArrowDown:Math.max(0,axis(3)),ArrowUp:Math.max(0,-axis(3)),Space:pressed[7],KeyC:pressed[6],ShiftLeft:pressed[5],KeyE:pressed[0]}
  for(let [i,k] of [[0,'KeyE'],[1,'KeyL'],[2,'KeyQ'],[3,'KeyF'],[4,'KeyB'],[8,'Tab'],[9,'Escape'],[12,'KeyR'],[13,'Tab'],[14,'KeyV'],[15,'KeyB']])if(first(i))command(k)
 }else{
  padKeys={}
  let list=[...ui.querySelectorAll('button:not(:disabled)')].filter(a=>a.getClientRects().length)
  let idx=list.indexOf(document.activeElement)
  if(idx<0)idx=Math.max(0,list.findIndex(a=>a.classList.contains('primary')))
  const delta=first(12)||first(14)?-1:first(13)||first(15)?1:0
  if(delta||first(0)){
   let it=list[(idx+delta+list.length)%list.length]
   it?.focus();it?.scrollIntoView({block:'nearest'})
   if(first(0)){
    const oldScreen=screen
    it?.click()
    if(screen===oldScreen){
     let next=[...ui.querySelectorAll('button:not(:disabled)')].filter(a=>a.getClientRects().length)
     next[idx]?.focus()
    }
   }
  }
  if(first(1)||first(9))ui.querySelector('[data-act=back],[data-act=abort],[data-cancel],[data-act=resume]')?.click()
 }
 padDown=pressed
}

const nextId=()=>{let i=series.find(i=>!data.done[i]);return i??0}
const homeBtn=()=>button('home',say('返回母船','Return to ship'))
const listenBtn=()=>button('mute',sound.mute?say('静音','Muted'):say('声音开','Sound on'),'sub')
const lang=()=>button('lang',say('English','中文'),'sub')
function show(name){
 screen=name;g.lastHud=0;reset();lastGoal='';pad.hidden=name!=='dive'||!touch
 layer.getContext('2d').clearRect(0,0,innerWidth,innerHeight)
 document.documentElement.lang=en?'en':'zh-CN';document.title=say('静海回声','Echoes of Jinghai')
 const D=dives[g.id],back=button('back',say('返回','Back')),resume=button('resume',say('继续驾驶','Resume'),'primary')
 let html=deck(name,back)||''
 if(html){}else if(name==='home'){
  html='<div class="home"><div class="spread"><div class="brand">'+symbol+say('静海海底观测网','Jinghai Seafloor Network')+'</div>'+row(button('slots',say('档案 ','File ')+num(slot))+button('settings',say('设置','Settings'))+lang())+'</div><main><h1 class="'+(en?'eng':'')+'">'+say('静海回声','Echoes of<br>Jinghai')+'</h1><p>'+say('三年前的那场地震，海底还留着母亲的声音。','Three years after the quake, her last call still lies on the seabed.')+'</p>'+row(button('begin',(data.record?say('继续下潜','Resume dive'):say('开始下潜','Begin dive'))+'<span>⟶</span>','primary')+button('list',say('测线档案','Expeditions'))+button('guide',say('驾驶手册','Guide'),'sub')+button('album',say('图鉴','Album'),'sub'))+'</main><footer>'+row(button('badges',say('成就','Honours'),'sub')+button('daily',say('今日值班','Daily'),'sub')+button('credits',say('制作名单','Credits'),'sub'))+'<small>'+say('测线已完成　','Surveys complete  ')+num(count(data.done))+' / 11</small><small>'+say('最大计划深度　8,500 米','Survey depth   8,500 m')+'</small></footer></div>'
 }else if(name==='dive'){
  html='<div class="navbar">'+button('chart',say('航图','Chart')+(touch?'':'  '+(codeFor('Tab')==='Tab'?'⇥':cap('Tab'))))+button('KeyB',touch?'◈':say('伴航 B','Chase B'))+button('KeyV',touch?'◎':say('摄影 V','Photo V'))+button('pause','Ⅱ')+'</div><div id="toast"></div><div class="action"></div>'
  if(!touch)html+='<div class="commands">'+[['KeyF','F',say('对准','Face'),say('32 米内对准，W 推进','Face target, then thrust with W')],['KeyR','R',say('静航','Silent'),say('低速推进，降低噪声','Slow, quiet thrust')],['KeyQ','Q',say('声呐','Ping'),say('发声暴露艇位，记录一圈水平距离','Scan nearby instruments')],['KeyL','L',say('探灯','Lamp'),say('关灯回充电池','Recharge by switching off')],['KeyE','E',say('作业','Work'),say('减速靠近后按住两秒','Hold for 2 seconds when close')]].map(([key,k,n,h])=>button(key,'<kbd>'+k+'</kbd> '+n,'',keyText(h))).join('')+'</div>'
  pad.querySelector('[data-hold=KeyE]').textContent=say('作业','Work')
  pad.querySelector('[data-key=KeyL]').textContent=say('探灯','Light')
  pad.querySelector('[data-key=KeyR]').textContent=say('静航','Hush')
  pad.querySelector('[data-key=KeyQ]').textContent=say('声呐','Ping')
  pad.querySelector('[data-key=KeyF]').textContent=say('对准','Face')
 }else if(name==='pause'){
  html=sheet(say('暂停驾驶','Dive paused'),item(tr(D.name),tr(zones[g.zone]))+'<p>'+(g.rescue?assignment(en):tr(D.brief))+'</p>'+row(button('settings',say('设置','Settings'))+button('badges',say('成就','Honours'))+button('chart',say('航图','Chart'))+button('guide',say('驾驶手册','Guide'))+button('album',say('图鉴','Album'))+listenBtn()+lang()+(touch?'':button('quality',low?say('切换高画质','Higher detail'):say('切换流畅模式','Performance mode'),'sub')))+'<hr>'+item(say('作业模块','Module'),tr(mods[g.mod])),resume+homeBtn()+button('retry',say('重潜','Retry'),'sub'))
 }else if(name==='album'){
  html=sheet(say('海洋生物图鉴','Field album'),'<p>'+say('在驾驶中把生物对准中央，按 V 或点摄影。每种保留最近一张。','Center a creature and press V or Photo. The last picture per species is kept.')+'</p>'+Object.keys(faunaInfo).map(k=>button('photo-'+k,tr(faunaInfo[k][0])+'<small>'+(data.photos[k]?data.photos[k].depth+' m　›':say('未拍摄','Not seen'))+'</small>','pick')).join(''),back)
 }else if(name==='photo'){
  let entry=faunaInfo[viewPhoto],record=data.photos[viewPhoto]
  html=sheet(tr(entry[0]),(record?'<figure><img src="'+record.image+'"><figcaption>'+item(num(number(record.id))+'　'+tr(zones[record.id/3|0])+'　'+tr(dives[record.id].name),record.depth+' m')+'</figcaption></figure>':'')+'<p>'+tr(entry[1])+'</p>',back)
 }else if(name==='guide'){
  html=sheet(say('驾驶手册','Pilot handbook'),[
   touch?say('左侧摇杆推进和横移，右手拖动转向。▲ ▼ 改变深度。≫ 加速。点「对准」朝向目标。◈ 切伴航。','Move with the left stick, drag to look. ▲ ▼ change depth. ≫ boosts. Tap Face to align. ◈ toggles chase view.'):say('W S 前进后退，A D 横移，拖动或方向键转向。空格上浮，C 下潜，Shift 加速。F 对准目标，R 低噪慢行。B 切伴航镜头。','W S thrust, A D strafe, drag or arrows to look. Space rises, C dives, Shift boosts. F aligns at close range, R runs quiet, B toggles chase view.'),
   say('通常在 32 米内对准，断电、浊流追逐及部分沉船区可远距对准。声盘朝上是艇首，绿色扇区给出粗略方向。Q 测平距，横移后再测。转向扇区里的两圆交点。↑ ↓ 表示深差。','F aligns within 32 m, farther in blackouts, front chases and parts of the wreck. Bow up. Ping with Q, strafe and ping again. Turn toward the crossing in the fan. Arrows show vertical offset.'),
   say('关灯回电。加力费氧还会盖住水听器。来影逼近时，开灯照它正面或发声后关灯静航离开。动物碰撞损失氧和艇体。','Lamp off recharges. Boost burns air and masks sound. Repel approaching shadows with the beam or ping and slip away in the dark. Impacts cost air and hull.'),
   say('8 米内松手减速，按住 E 作业。用方向键移爪，按 E 夹住标本，送回左下的筒口，再按 E。触屏可拖动。','Release thrust inside 8 m. Hold E to work. Move the arm with arrows or drag. E grips, then drop with E at the lower left tube.'),
   say('航速倍率可选。贴近发光水流，开灯借礁流，暗航追鱼层。鲸尾要连声呐也关掉。借流会加速，及时躲岩壁。','Optional speed boost. Stay in the glowing stream. Light for reef, dark for shoals, silent and dark for whales. Dodge the rocks.'),
   say('航图可改选匣子或补给。每日值班还有翼标接力和洋流采集。','Chart a detour for a recorder or supplies. Daily duty adds glider relays and drift casts.'),
   say('避免超过耐深，远离热泉红圈。地震会推开艇身。Tab 航图，Esc 暂停。每条完成的测线永久降低少量氧耗。','Stay above the depth rating and outside hot red circles. Quakes push the hull. Tab opens chart, Esc pauses. Each restored station improves oxygen efficiency.'),
   say('压力按定密度静水近似。上千米以下的蓝色轮廓为成像增强；回声、地震与喷流声均为合成演绎。','Pressure uses a constant-density approximation. Blue outlines in the dark are imaging assistance. Sonar, quake and vent sounds are synthesized.')
  ].map(x=>'<p>'+x+'</p>').join(''),back)
 }else if(name==='list'){
  html=sheet(say('测线档案','Expedition log'),'<div class="tabs">'+zones.map((z,i)=>button('zone'+i,tr(z),page===i?'sel':'')).join('')+'</div>'+sectors[page].map((d,i)=>{
   let j=page*3+i;if(!series.includes(j))return ''
   return button('pick'+j,'<span>'+num(number(j))+'　'+tr(dives[j].name)+'</span><small>'+d+' m　'+((data.salvage?.[j]?'◇'+data.salvage[j]+'%  ':'')+(data.medals[j]?'★':data.done[j]?'✓':'›'))+'</small>','pick')
  }).join('')+'<p>'+item(say('收回黑匣子','Recovered boxes'),count(data.boxes)+' / 11')+item(say('无失误完成','Clean runs'),count(data.correct)+' / 11')+item(say('挑战达成','Distinctions'),count(data.medals)+' / 11')+'</p>',back+(count(data.done)===11?button('end',say('终章','Finale')):''))
 }else if(name==='brief'){
  const d=dives[chosen],j=chosen/3|0
  html=sheet(num(number(chosen))+'　'+tr(d.name),row((data.daily?'':button('salvage',data.rescue?say('打捞航次','Salvage'):say('剧情航次','Story'),data.rescue?'sel':''))+button('storm',data.daily?say('今日值班　风暴','Daily storm'):data.storm?say('风暴　横流增强','Storm currents'):say('难度　标准','Standard'),'sel'))+item(zoneName(chosen),sectors[j][chosen%3]+' m')+(data.daily?'<p>'+say('翼标每枚 100，漂流采集每次 60，来影撞击扣 80。纪录 ','100 per glider, 60 per drift, −80 per predator hit. Best ')+(data.ranks?.[chosen]||0)+'</p>':'')+(chosen===0&&!data.rescue?'<p>'+tr(intro)+'</p>':'')+'<p class="lead">'+(data.rescue?assignment(en):tr(d.brief))+'</p><small>'+say('附加挑战　','Optional　')+(data.rescue?say('磁带完好率 ≥95%','Tape integrity ≥95%'):special(chosen))+'</small><hr><h3>'+say('选择装备','Equipment')+'</h3><div class="row" style="margin-top:1em">'+mods.map((v,i)=>button('mod'+i,tr(v),data.mod===i?'sel':'')).join('')+'</div><p><em>'+tr(descriptions[data.mod])+'</em></p>'+(data.record?'<small>'+say('出发会替换当前未完成的潜航。已归档的资料保留。','Launching replaces the active dive. Archived findings remain.')+'</small>':''),button('launch',say('释放潜水器','Launch'),'primary')+button('list',say('更换测线','Change line'))+(data.boxes[chosen]||data.done[chosen]?button('archive',say('查看记录','Read log')):''))
 }else if(name==='archive'){
  let d=dives[chosen];html=sheet(tr(d.name),(data.boxes[chosen]?'<p class="log">'+tr(d.log)+'</p>':'')+(data.done[chosen]?'<p>'+tr(d.report)+'</p><hr><p>'+tr(d.fact)+'</p>':''),back)
 }else if(name==='chart'){
  html=sheet(tr(D.name),'<div class="twin survey"><div><canvas class="map" width="640" height="640"></canvas><small>'+say('等深距 '+(g.drop?24:4)+' 米　红圈为热泉　+ 补给','' +(g.drop?24:4)+' m contours　Red vents　+ Supply')+'</small></div><div>'+(g.rescue?g.order:g.id===4?[...g.order,5,6]:[...g.order,2,5,6]).map(i=>{let p=g.points[i];return button('aim'+i,'<span>'+(p.kind==='cache'?'+':p.kind==='box'?'◇':g.order.indexOf(i)+1)+'　'+label(i)+'</span><small>'+(p.done?'✓':p.kind==='cache'||local(g,nav(g,p))?Math.round(nav(g,p).d)+' m':'—')+'</small>','pick'+(g.target===i?' sel':g.order.includes(i)&&i!==next(g)&&(!g.rescue||i===0)?' dim':''))}).join('')+'<p>'+(g.rescue?assignment(en):tr(D.brief))+'<br><em>'+(g.rescue?'':say('按序搜索　◇ 选做　+ 补给','Search in order　◇ optional　+ supply'))+'</em>'+'</p></div></div>',resume,true,true)
 }else if(name==='lost'){
  html=sheet(say('紧急抛载','Emergency ascent'),'<p class="lead bad">'+(g.payload===0?say('磁带已损毁','Tape damaged beyond repair'):g.air<=0?say('氧气耗尽，测线中止。','Oxygen depleted. Dive aborted.'):say('耐压壳受损，测线中止。','Pressure hull breached. Dive aborted.'))+'</p><p>'+(hasSupply(g)?say('补给舱能恢复氧气、电量和艇体。可在航图中主动选择。','Chart a course to a supply pod for oxygen, charge and repairs.'):say('补给舱已用完。','No pods left.'))+'</p>',button('retry',say('从上次作业重试','Retry last cast'),'primary')+homeBtn(),false)
 }else if(name==='rescued'){
  html=sheet(say('磁带已入冷库','Tape recovered'),item(tr(D.name),wholePercent(g.payload)+'%')+item(say('完好率纪录','Best integrity'),data.salvage[g.id]+'%')+item(say('回收海域','Sectors cleared'),count(data.salvage)+' / 11'),homeBtn()+button('list',say('测线档案','Expeditions')),false)
 }else if(name==='won'){
  html=sheet(say('测线已完成','Survey complete'),item(num(number(g.id))+'　'+tr(D.name),Math.floor(g.time/60)+' min '+num(Math.floor(g.time%60))+' s')+'<p class="lead">'+tr(D.report)+'</p><hr><p>'+tr(D.fact)+'</p>'+item(say('观测网','Network'),count(data.done)+' / 11')+item(say('回收录音','Recovered recordings'),count(data.boxes)+' / 11')+item(special(g.id),wonMedal?'★':'—')+
   (g.daily?item(say('值班积分 / 最佳','Score / best'),g.rank+' / '+data.ranks[g.id]):'')+
   item(say('借流　逼退　碰撞','Drafts   Repels   Contacts'),(g.drafts||0)+'　'+g.repels+'　'+g.strikes),button(count(data.done)===11?'end':'next',count(data.done)===11?say('终章','Finale'):say('下一条测线','Next dive'),'primary')+homeBtn(),false)
 }else if(name==='end'){
  html=sheet(say('纸船','Paper Boat'),'<p class="lead">'+tr(ending)+'</p><hr><p>'+(count(data.boxes)===11?tr(bonus):say('取回全部 11 个黑匣子，补齐最后一段录音。','Recover all 11 boxes for the final tape.'))+'</p>',button('credits',say('制作名单','Credits'))+homeBtn(),false)
 }else html=taskUI(name,D)
 const instrument=['scope','upgrade','quiz','hydro','station','box','sampled','sort','rhythm','crank','cable','range','pressure'].includes(name)
 ui.classList.toggle('instrument',instrument)
 ui.innerHTML=html
 if(!touch&&data.layout&&(name==='guide'||name==='album'))for(const p of ui.querySelectorAll('p'))p.textContent=keyText(p.textContent)
 if(!touch&&name==='dive')for(let o of ui.querySelectorAll('button kbd'))o.textContent=cap(o.parentElement.dataset.act)
 if(data.layout&&!touch&&name==='dive')for(let el of ui.querySelectorAll('.navbar [data-act^=Key]'))el.textContent=el.textContent.slice(0,-1)+cap(el.dataset.act)
 if(screen==='keys'&&bind)ui.querySelector('[data-act=bind'+hotkeys.indexOf(bind)+']')?.scrollIntoView({block:'center'})
 if(name==='chart')map($('.map'),g)
 if(name==='box'||name==='hydro'||name==='rhythm')drawTask()
 if(name==='list')$('.tabs .sel').scrollIntoView({block:'nearest',inline:'nearest'})
}
function toggle(i){
 for(let j=0;j<task.grid.length;j++)if(Math.abs(i%3-j%3)+Math.abs((i/3|0)-(j/3|0))<=1)task.grid[j]^=1
 task.moves.push(i)
}
function beginTask(kind){
 task={kind,index:g.target,round:0,start:clock,miss:false,grid:Array(g.zone<2?6:9).fill(1),moves:[],tune:g.id===3?16:0,signal:3+(g.id*7+g.pings)%11}
 external=false
 if(kind==='cable'){
  task.delay=4+2*((g.mod+g.pings+(g.storm?3:0))%7)
  task.cut=10;task.correct=task.delay/2-2
 }
 if(kind==='sample')g.arm=deploy()
 if(kind==='rhythm'){task.play=clock;task.song=g.storm?[1,0,1,1,0,0,1]:[0,0,1,0,1,1,0];task.song.forEach((v,i)=>sound.note(v?660:440,v?654:435,.45,.25,i*.39))}
 if(kind==='station')for(let j=0;j<2+g.zone;j++)toggle((g.id*3+j*5+1)%task.grid.length)
 if(kind.startsWith('obs')){
  const a=exercise(18+g.mod*4+(g.storm?5:0)).stations['ABC'.indexOf(kind[3])]
  finish()
  sound.note(307,210,.52,.23);sound.note(159,85,.79,.25,a.gap*.12)
  toast('OBS '+a.name+'   /   P  '+a.p.toFixed(1)+' s    S  '+a.s.toFixed(1)+' s');until=clock+5
 }else if(automatic[kind]||['cache','photo','dark','trace','ping','dock','core','trip','alarm'].includes(kind))finish()
 else if(kind==='locate'){
  show('locate');observatory(ui,en,18+g.mod*4+(g.storm?5:0),ok=>{if(!ok)g.miss=true;finish()},()=>act('abort'))
 }
 else if(kind==='last'){sound.play('duet');show('box')}
 else show(kind)
}
// Two traces plotted on one time base. All numeric inputs are in the prompt too.
function pulsePlot(kind,j){
 const isCable=kind==='cable',pressure=kind==='pressure'
 const times=isCable?[task.delay,20-task.delay]:pressure?[15,j===1?23:-11]:[j===1?.24:.48]
 const unit=isCable?' μs':pressure?' cm':' s'
 const rows=times.map((v,i)=>{
  const x=pressure?290+v*8:40+v*(isCable?31:955)
  const y=times.length===1?72:i*60+42,color=i?'#ffd3a9':'#85ecca'
  let d=''
  for(let t=20;t<590;t++){
   let u=t-x,echo=t-40
   let a=pressure?(t>=Math.min(290,x)&&t<=Math.max(290,x)?12:0):22*(Math.exp(-u*u/188)*Math.cos(u*.68)+Math.exp(-echo*echo/57)*Math.cos(echo*.76))
   d+=(t===20?'M':'L')+t+' '+(y-a).toFixed(1)
  }
  return '<path stroke="'+color+'" stroke-width="2" fill="none" d="'+d+'"/><path d="M'+x+' '+(y-30)+'v57" stroke="'+color+'" stroke-dasharray="3 3"/><text x="'+(x+8)+'" y="'+(y-9)+'" fill="'+color+'" font-size="18">'+v+unit+'</text>'
 })
 return '<svg class="trace" viewBox="0 0 610 140">'+rows.join('')+'</svg>'
}
function taskUI(name,D){
 const out=button('abort',say('脱离','Detach'),'sub'),ok=button('finish',say('收入档案','Archive'),'primary')
 const wave='<canvas id="wave" width="720" height="150"></canvas>'
 if(name==='scope'){
  const [title,body]=scope(g,task.scope,en,button,row)
  return sheet(title,body+(task.warn?'<p class="bad">'+say('未命中，再试一次。','Off target. Try again.')+'</p>':''),out,false)
 }
 if(name==='upgrade')return sheet(label(g.target),item(say('氧气  /  船体','Air / hull'),wholePercent(g.air)+'%　'+wholePercent(g.hull)+'%')+item(say('收录野外记录','Casts archived'),count(data.casts))+'<p>'+say('对接浮舱。选择接下来供电的设备，原设备将断开。','Choose a bus load for the next leg. It replaces your previous circuit.')+'</p>'+[
  [say('整流翼','Stabilizer'),say('侧流减半','Halve drift')],
  [say('余热回收','Recuperator'),say('关灯回充约 1.93 倍','Dark recharge ×1.93')],
  [say('陶瓷衬板','Ceramic liner'),say('减伤 45%','45% less damage')],
  [say('应急氧瓶','Reserve oxygen'),say('余氧低于 30% 自动补 34%，回电减半','+34% air when below 30%, half recharge')]
 ].map(([a,b],i)=>button('bus'+(i+1),a+'<small>'+b+'</small>','pick')).join(''),'',false)
 if(name==='sort'||name==='rhythm'||name==='crank'){
  const beats=name==='rhythm',sort=name==='sort'
  let seq=beats?task.song:sort?[2,0,1]:[0,1,0,1,0,1]
  task.seq=seq
  let keys=beats?say(['低','高'],['Low','High']):sort?say(['细砂','粉泥','粗砂'],['Fine sand','Silt','Coarse sand']):['↶','↷']
  return sheet(label(g.target),'<p>'+(sort?say('水流逐渐减弱。从先到后依次选出沉降的颗粒。','As the flow wanes, select the grains in settling order.'):beats?say('跟着搪瓷盆的声音，敲回七拍。','Echo the seven notes on the basin.'):say('左起交替转动手柄，接通发电机。','Turn left first, then alternate directions.'))+'</p><div class="strip">'+seq.map((a,i)=>'<b class="'+(i<task.round?'set':'')+'">'+(sort||beats?(i<task.round?keys[a]:'·'):keys[a])+'</b>').join('')+'</div>'+row(keys.map((v,i)=>button('step'+i,v,'primary')).join('')+(beats?button('listen',say('听一遍','Listen')):'')),out,false)
 }
 if(name==='pressure')return tide(g.target,en,button,sheet,label(g.target),out,task)
 if(name==='cable'){
  return sheet(label(g.target),pulsePlot(name,g.target)+'<p>'+say('海缆长 2 km。脉冲每微秒走 200 m。上图甲端，下图乙端，均为往返。把切刀移到断点。','2 km cable, 200 m per μs. Top trace from A, bottom from B, round trips. Move the cutter to the break.')+'</p><div class="blade"><i style="left:'+task.cut*5+'%"></i></div>'+
  item('A   '+task.cut*100+' m',(20-task.cut)*100+' m   B')+row(button('west','− 200 m')+button('east','+ 200 m')+button('splice',say('切断并桥接','Cut and bridge'),'primary'))+(task.miss?'<p>'+say('切刀错位。反射时间乘速度，再除二。','Miss. Multiply time by speed, then halve.')+'</p>':''),out,false)
 }
 if(name==='range'){
  const j=g.target
  let question=say('声速 1500 m/s。往返用时 ','Sound speed 1500 m/s. Round trip ')+(j===1?'0.24':'0.48')+say(' 秒，单程距离？',' s. One-way distance?')
  let options=['360 m','180 m','720 m'],correct=j===1?1:0
  task.correct=correct
  return sheet(label(j),pulsePlot(name,j)+'<p class="lead">'+question+'</p>'+options.map((v,i)=>button('solve'+i,v,'pick')).join('')+(task.miss?'<p>'+ (name==='pressure'?say('读数减去预测值。','Reading minus prediction.'):say('反射走了两趟，乘速度后除以二。','Multiply by speed, then halve for the return trip.'))+'</p>':''),out,false)
 }
 if(name==='sample')return '<div class="grip"><p>'+say('方向键或拖动移爪','Move claw with arrows or drag')+'　'+(g.arm.grip?say('送至左下筒口','Move to lower left tube'):say('对准漂动的样品','Aim for the drifting sample'))+'</p>'+row(out+button('catch',(touch?'':cap('KeyE')+'　')+(g.arm.grip?say('放入','Drop'):say('夹取','Grip')),'primary'))+'</div>'
 if(name==='hydro'){
  const kind=g.id===1?say('鲸声基频','Whale call'):g.id===3?say('鱼群谐波','Shoal harmonics'):say('回传脉冲','Relay pulse')
  return sheet(kind,'<p>'+say('拖动标尺或按 ← →，让白线贴合绿线。听到同一个音后锁定。','Drag the scale or use ← →. Align the white trace with green, then lock the unison.')+'</p><canvas id="wave" class="tuner" width="720" height="248"></canvas>'+row(button('minus','−')+'<b id="frequency">'+(40+task.tune*5)+' Hz</b>'+button('plus','+')+button('monitor',say('重听','Replay'))),button('tune',say('锁定信号','Lock signal'),'primary')+out,false)
 }
 if(name==='box')return sheet(task.kind==='last'?say('山顶与东堤','Hill and pier'):say('值班通话','Duty circuit')+'  /  '+num(number(g.id)),wave+'<p class="log">'+tr(D.log)+'</p>',ok,false)
 if(name==='sampled')return sheet(label(g.target),'<p>'+say('样品已密封。','Sample sealed.')+'</p><p class="lead">'+tr(D.fact)+'</p>',ok,false)
 if(name==='station')return sheet(say('修复供电矩阵','Restore power'),'<p>'+say('按下一个开关，同时翻转它和上下左右的开关。全部点亮即可送电。','Toggle a switch and its direct neighbors. Light every circuit to restore power.')+'</p><div class="puzzle" style="grid-template-columns:repeat(3,1fr)">'+task.grid.map((v,i)=>button('wire'+i,(v?'●':'○')+'　<small>'+num(i+1)+'</small>',v?'lit':'')).join('')+'</div>',button('hint',say('接通一步','Assist one step'))+button('again',say('复位','Reset'))+out,false)
 if(name==='quiz')return sheet(say('核验观测结果','Verify findings'),'<p class="lead">'+tr(D.question)+'</p>'+D.answers.map((a,i)=>button('answer'+i,tr(a)+'<span>›</span>','pick')).join('')+(task.miss?'<p>'+tr(D.fact)+'</p>':''),out,false)
 return ''
}
function hearDial(){
 const a=120+task.signal*15,b=120+task.tune*15
 sound.note(a,a,.45,.18,0,'sine',-.54)
 sound.note(b,b,.45,.18,.08,'sine',.54)
}
function dialTo(next){
 const v=clamp(next,0,16)
 if(task.tune===v)return
 task.tune=v;$('#frequency').textContent=(40+v*5)+' Hz';hearDial();drawTask()
}
function tunePointer(e){
 const r=$('#wave').getBoundingClientRect()
 dialTo(Math.round(((e.clientX-r.x)*720/r.width-40)/40))
}
function drawTask(){
 if(screen==='rhythm'){
  const i=Math.floor((clock-task.play)/.39)
  ui.querySelectorAll('.strip b').forEach((el,j)=>{
   if(j>=task.round)el.textContent=i===j?(task.seq[j]?say('高','High'):say('低','Low')):'·'
   el.classList.toggle('pulse',j===i)
  })
 }

 let c=$('#wave')?.getContext('2d')
 if(!c)return
 c.clearRect(0,0,720,248)
 if(screen==='hydro'){
  c.fillStyle='#154045'
  for(let y=10;y<=170;y+=20)c.fillRect(0,y,720,1)
  c.textAlign='center';c.font='24px Arial'
  for(let i=0;i<=16;i++){
   const x=40+40*i
   c.fillStyle=i%4?'#36615e':'#588582';c.fillRect(x,180,2,i%4?9:17)
   if(i%4===0){c.fillStyle='#c9e4df';c.fillText(40+5*i,x,226)}
  }
  c.fillStyle='#f6f3df'
  c.beginPath();c.moveTo(28+40*task.tune,169);c.lineTo(52+40*task.tune,169);c.lineTo(40+40*task.tune,188);c.fill()
  for(let j=0;j<2;j++){
   const f=(40+(j?task.tune:task.signal)*5)/20
   c.strokeStyle=j?'#fff':'#63eac2';c.lineWidth=j?3.3:8;c.beginPath()
   for(let x=0;x<720;x++){
    const u=x/720,a=Math.PI*2*f*u+clock*.65
    const v=g.id===3?.67*Math.sin(a)+.33*Math.sin(a*2):g.id===17?Math.sin(a)*(.54+.46*Math.cos(u*Math.PI*4)):Math.sin(a)
    c.lineTo(x,87+61*v)
   }
   c.stroke()
  }
  return
 }
 c.fillStyle='#215054';for(let i=0;i<720;i+=30)c.fillRect(i,0,1,150)
 {
  for(let j=0;j<(screen==='box'?1:2);j++){
   let f=3+(j?task.tune:task.signal)*.25
   c.strokeStyle=j?'white':'#69eac2';c.lineWidth=j?2:5;c.beginPath()
   for(let x=0;x<720;x++){
    let h=screen==='box'?Math.sin(x*.3+clock*8)*Math.cos(x*.027)*Math.sin(x*.12)*Math.cos(x*.004+clock):Math.sin(x/720*6.283*f+clock*2)
    c.lineTo(x,75+55*h)
   }
   c.stroke()
  }
 }
}
function finish(){
 let idx=g.target
 if(task.miss)g.miss=true
 if((idx===9&&g.id!==6||!g.id&&idx===3)&&!task.mapped){task.scope=calibrate(g);show('scope');return}
 if(!g.rescue&&g.order.includes(idx)){
  data.casts??={}
  data.casts[g.id+'-'+idx]=true
 }
 if(!g.rescue&&idx===g.order[Math.floor(g.order.length/2)]){
  if(!task.upgrade){show('upgrade');return}
  connect(g,task.upgrade)
 }
 if(idx===2)data.boxes[g.id]=true
 const oldAir=g.air,oldHull=g.hull
 g.state='dive';complete(g)
 if(g.state==='won'){
  data.bestDraft=Math.max(data.bestDraft||0,g.drafts||0)
  if(g.rescue){
   data.salvage??={}
   data.salvage[g.id]=Math.max(data.salvage[g.id]||0,wholePercent(g.payload))
   data.rescue=false;data.record=data.safe=null;save();sound.play('won');show('rescued');return
  }
  if(g.storm)(data.hard??={})[g.id]=true
  if(g.daily){
   (data.days??={})[today()]=true
   data.ranks??={}
   g.rank=Math.max(0,100*g.chain+60*g.bonus-80*g.strikes)
   data.ranks[g.id]=Math.max(data.ranks[g.id]||0,g.rank)
  }
  data.daily=false
  data.relay=Math.max(data.relay||0,g.chain)
  data.best=Math.max(data.best||0,g.bonus)
  data.safe=null
  data.done[g.id]=true;if(!g.miss)data.correct[g.id]=true;wonMedal=medal(g,!g.miss);if(wonMedal)data.medals[g.id]=true
  data.record=null;save();sound.play('won')
  show('won')
 }else{
  show('dive');sound.play('ok');if(g.points[idx].kind==='alarm')sound.play('quake')
  toast(g.id===1&&!g.rescue&&idx===3?say('网松开了！幼鲸正在离开','Net clear! The calf is free'):g.rescue?(idx===2?say('录音匣上艇，关灯保护磁带','Recorder aboard. Go dark.'):say('冷却完成','Tape cooled')):g.blackout?say('主电断开 · 北向流最高 1.48 m/s','Main power offline · up to 1.48 m/s north'):idx>=7?label(idx)+say('  /  记录入库　氧 +','  /  Logged　O₂ +')+Math.round(g.air-oldAir)+say('　艇 +','　Hull +')+Math.round(g.hull-oldHull):idx>=5?say('补给完成','Resupplied'):label(idx)+say('　已归档',' archived'))
  checkpoint();data.safe=data.record;save()
 }
}
function wrong(){
 sound.play('error');$('.sheet')?.animate([{transform:'translateX(-6px)'},{transform:'translateX(7px)'},{transform:'none'}],{duration:210})
}
function act(a){
 if(!a)return
 sound.open();sound.play('click')
 if(a.startsWith('Key')){command(a);return}
 let n=parseInt(a.match(/\d+$/)?.[0]||0)
 if(a.startsWith('op')){
  let status=input(task.scope,a.slice(2));task.warn=status<0
  if(status>0){task.mapped=true;sound.play('ok');finish()}
  else{show('scope');if(task.warn){task.miss=true;wrong()}}
  return
 }
 if(a.startsWith('slot')&&n){localStorage.setItem('jh.slot',n);start(0,false,'home');location.reload();return}
 else if(a.startsWith('bind')){bind=hotkeys[n];show('keys')}
 else if(a.startsWith('bus')){task.upgrade=n;finish()}
 else if(a.startsWith('photo-')){viewPhoto=a.slice(6);show('photo')}
 else if(a.startsWith('zone')){page=n;show('list')}
 else if(a.startsWith('pick')){data.daily=false;chosen=n;show('brief')}
 else if(a.startsWith('mod')){data.mod=n;save();show('brief')}
 else if(a.startsWith('aim')){if(g.order.includes(n)&&n!==next(g)&&(!g.rescue||n===0)){sound.play('error');}else if(!g.points[n].done){select(g,n);show('dive')}}
 else if(a==='listen'){task.play=clock;task.seq.forEach((v,i)=>sound.note(v?660:440,v?654:435,.45,.25,i*.39))}
 else if(a.startsWith('step')){
  sound.note(n?660:440,n?654:435,.45,.25)
  if(n!==task.seq[task.round]){task.miss=true;task.round=0;show(task.kind);wrong();if(task.kind==='rhythm')act('listen')}
  else if(++task.round===task.seq.length)finish()
  else show(task.kind)
 }
 else if(a.startsWith('solve')){
  if(n===task.correct&&(task.kind!=='pressure'||task.lag===task.arrival))finish()
  else {task.miss=true;show(task.kind);wrong()}
 }
 else if(a.startsWith('wire')||a==='hint'){
  let i=a==='hint'?task.moves.find(x=>task.moves.filter(v=>v===x).length%2===1):n
  if(i!=null)toggle(i)
  let ready=task.grid.every(Boolean)
  if(ready&&g.id!==0)finish();else show(ready?'quiz':'station');if(ready)sound.play('ok')
 }else if(a.startsWith('answer')){
  if(n===dives[g.id].correct)finish()
  else{task.miss=true;show('quiz');wrong()}
 }else switch(a){
 case 'slots':case 'badges':case 'settings':case 'credits':returnTo=screen;show(a);break
 case 'large':case 'contrast':case 'steady':data[a]=!data[a];apply();save();show(screen);break
 case 'gain':data.gain=((data.gain??4)+1)%6;apply();save();show(screen);break
 case 'resetkeys':bind='';data.layout={};save();show('keys');break
 case 'salvage':data.rescue=!data.rescue;show('brief');break
 case 'daily':data.rescue=false;data.daily=true;chosen=series[today()%series.length];show('brief');break
 case 'storm':data.storm=data.daily?false:!data.storm;data.daily=false;save();show('brief');break
 case 'quality':{
  if(touch)break
  if(screen==='pause'||returnTo==='pause'&&screen==='settings')checkpoint()
  const u=new URL(location.href)
  if(low)u.searchParams.delete('low');else u.searchParams.set('low','1')
  location.replace(u)
  break
 }
 case 'lang':en=data.en=!en;save();show(screen);break
 case 'mute':sound.toggle();data.mute=sound.mute;save();show(screen);break
 case 'home':if(screen==='pause')checkpoint();start(0,false,'home');break
 case 'begin':data.rescue=false;if(data.record){start(data.record.id,true);data.daily=false;break}
 case 'next':data.daily=false;chosen=nextId();page=chosen/3|0;show('brief');break
 case 'list':page=chosen/3|0;show('list');break
 case 'launch':data.safe=null;start(chosen);data.rescue=false;data.daily=false;save();break
 case 'retry':if(data.safe?.id===g.id){data.record=data.safe;start(g.id,true)}else start(g.id);break
 case 'album':returnTo=screen;show('album');break
 case 'guide':returnTo=screen;show('guide');break
 case 'resume':show('dive');break
 case 'back':bind='';if(screen==='brief')data.daily=false;show(({keys:'settings',badges:returnTo,credits:returnTo,settings:returnTo,slots:'home',album:returnTo,photo:returnTo==='dive'?'dive':'album',archive:'brief',brief:'list',list:'home',guide:returnTo,pause:'dive',chart:'dive'})[screen]||'home');break
 case 'abort':if(task?.miss)g.miss=true;g.state='dive';show('dive');break
 case 'finish':finish();break
 case 'catch':
  if(!onMark(g.arm)){
   task.miss=true;g.arm.closed=.56;sound.play('error')
   $('.grip p').animate([{color:'#ff8e74'},{color:'#fff'}],{duration:450})
  }else if(!g.arm.grip){
   g.arm.grip=true;sound.play('click');show('sample')
  }else{sound.play('ok');show('sampled')}
  break
 case 'west':case 'east':task.cut=clamp(task.cut+(a==='west'?-2:2),4,16);sound.play('click');show('cable');break
 case 'splice':
  if(task.cut===task.delay)finish()
  else{task.miss=true;show('cable');wrong()}break
 case 'earlier':case 'later':task.lag=clamp(task.lag+(a==='later'?1:-1),0,8);show('pressure');break
 case 'minus':case 'plus':dialTo(task.tune+(a==='plus'?1:-1));break
 case 'monitor':hearDial();break
 case 'tune':if(task.signal===task.tune)finish();else{task.miss=true;wrong()}break
 case 'again':beginTask('station');break
 default:show(a)
 }
}
function toast(s){flash=s;until=clock+2.3}
function command(k){
 if(screen!=='dive'){
  if(k==='Escape'&&['slots','settings','credits','keys','badges','album','photo','list','archive','brief','guide','pause','chart'].includes(screen)||k==='Tab'&&screen==='chart')act('back')
  if(screen==='sample'){
   if(k==='KeyE')act('catch')
   else if(k==='Escape')act('abort')
   else g.arm.to=null
  }
  if(screen==='cable'&&k.startsWith('Arrow'))act(k==='ArrowLeft'?'west':'east')
  if(screen==='hydro'&&k.startsWith('Arrow'))act(k==='ArrowLeft'?'minus':'plus')
  return
 }
 sound.open()
 if(k==='KeyB'){external=!external;lastGoal=null;g.lastHud=0;sound.play('click')}
 if(k==='KeyV')capture=true
 if(need(g)==='blind'&&['KeyR','KeyF'].includes(k)){toast(say('先发声呐','Ping first'));return}
 if(k==='KeyF'){
  if(bay(g))return toast(say('进侧舱需手动驾驶','Steer into a bay manually'))
  if(local(g,nav(g)))g.lock=!g.lock
  else toast(say('仅限 32 米内。用声呐测距','Within 32 m only. Ping to range.'))
 }
 if(k==='KeyL'){
  if(g.lampAt>g.time)return toast(say('绞盘冷却','Winch cooling')+'  '+Math.ceil(g.lampAt-g.time)+' s')
  if(g.blackout){toast(say('主电已断，去手摇发电','Main power offline. Find the crank.'));return}
  if(g.cell>1||g.light){g.light=!g.light;sound.play('click')}
  else toast(say('电池充电中','Charging'))
 }
 if(k==='KeyQ'){
  if(g.blackout)return toast(say('主电已断，声呐离线','No power. Sonar offline.'))
  let n=nav(g)
  if(ping(g)){sound.play('ping',n.d,n.delta);if(touch&&navigator.vibrate)navigator.vibrate(20)}
  else toast(g.echo>5?say('声呐冷却','Ping cooling down'):say('关灯回充','Switch lamp off to recharge'))
 }
 if(k==='KeyR'){g.hush=!g.hush;toast(g.hush?say('静航　低噪低速','Silent drive'):say('正常推进','Normal drive'))}
 if(k==='Escape'||k==='KeyP')act('pause')
 if(k==='Tab'||k==='KeyM')act('chart')
}
ui.addEventListener('click',e=>{let a=e.target.closest('button')?.dataset.act;if(a!=='KeyE')act(a)})
onkeydown=e=>{
 if(bind){
  e.preventDefault()
  let code=e.code
  if(/^(Key[A-Z]|Digit[0-9]|Space|Tab|ShiftLeft)$/.test(code)&&!['KeyP','KeyM'].includes(code)){
   let old=hotkeys.find(k=>codeFor(k)===code)
   data.layout??={}
   if(old)data.layout[old]=codeFor(bind)
   data.layout[bind]=code
   save()
  }
  bind='';show('keys');return
 }
 if(['Space','Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&(screen==='dive'||screen==='chart'||screen==='hydro'))e.preventDefault()
 if(e.repeat)return
 let code=mapKey(e.code);keys[code]=1;command(code)
}
onkeyup=e=>keys[mapKey(e.code)]=0
let drag=null
onpointerdown=e=>{
 let el=e.target.closest('button')
 if(screen==='hydro'&&e.target.id==='wave'){e.target.setPointerCapture(e.pointerId);drag={id:e.pointerId,dial:true};tunePointer(e);return}
 if(screen==='sample'&&!el){
  canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,arm:true};armTo(e);return
 }
 if(screen!=='dive')return
 if(el){
  const code=el.dataset.hold||el.dataset.key||(el.dataset.act==='KeyE'?'KeyE':null)
  if(code){el.setPointerCapture(e.pointerId);el.classList.add('active');keys[code]=1;command(code)}
 }else if(e.target===canvas){drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)}
}
function armTo(e){
 g.arm.to=[.5+(e.clientX-innerWidth*.5)/Math.min(innerWidth,1.32*innerHeight),e.clientY/innerHeight]
}
onpointermove=e=>{
 if(drag?.dial&&drag.id===e.pointerId&&screen==='hydro')tunePointer(e)
 if(drag?.arm&&drag.id===e.pointerId&&screen==='sample')armTo(e)
 if(drag?.id===e.pointerId&&screen==='dive'){
  g.lock=false;g.yaw+=(e.clientX-drag.x)*.004;g.pitch=clamp(g.pitch-(e.clientY-drag.y)*.004,-1.37,1.37)
  drag.x=e.clientX;drag.y=e.clientY
 }
}
onpointerup=onpointercancel=e=>{
 if(drag?.id===e.pointerId)drag=null
 let el=e.target.closest('button')
 if(el){keys[el.dataset.hold||el.dataset.key||el.dataset.act]=0;el.classList.remove('active')}
}
const joystick=$('#stick')
let finger
function steer(e){
 if(finger!==e.pointerId)return
 let b=joystick.getBoundingClientRect(),x=e.clientX-b.x-b.width/2,y=e.clientY-b.y-b.height/2,l=Math.max(1,Math.hypot(x,y)/(b.width*.37))
 x/=l;y/=l;stick.w=-y/(b.width*.37);stick.s=x/(b.width*.37)
 joystick.firstChild.style.transform='translate('+x+'px,'+y+'px)'
}
joystick.onpointerdown=e=>{finger=e.pointerId;joystick.setPointerCapture(finger);steer(e)}
joystick.onpointermove=steer
joystick.onlostpointercapture=()=>{finger=null;stick.w=stick.s=0;joystick.firstChild.style.transform=''}
onblur=()=>{reset();if(screen==='dive'){checkpoint();show('pause')}}
onpagehide=()=>{if(screen==='dive')checkpoint()}
const held=k=>keys[k]||padKeys[k]||0
function event(k){
 if(touch&&navigator.vibrate&&['hit','quake','lost'].includes(k))navigator.vibrate(k==='hit'?75:[90,70,90])
 if(k==='retrieve'||k==='refill'){
  const taped=k==='retrieve'
  if(taped)data.boxes[g.id]=true
  toast(taped?say('磁带到手　绞盘占电 18 秒','Tape recovered. Lamp out for 18 s'):say('应急气阀已开　补气充电','Emergency supply connected'))
  sound.play(taped?'box':'ok');checkpoint();data.safe=data.record;save();return
 }
 if(k==='bottle'){sound.play('ok');toast(say('备用瓶已接通　氧 +34','Reserve released  O₂ +34'));return}
 if(k==='ride'){
  sound.note(390,620,.54,.16);sound.note(640,880,.43,.11,.12)
  toast(say('搭上顺流　电 +9','Current caught   Cell +9'));return
 }
 if(k==='ear'){
  const a=nav(g)
  sound.note(a.y>0?610:320,490,.58,.1,0,'sine',Math.sin(a.delta));return
 }
 if(k==='hooked'){sound.play('box');toast(say('挂钩已扣，慢慢拉','Hook secure. Easy astern'));return}
 if(k==='slip'){sound.play('error');toast(say('网绳脱钩，靠近重挂','Hook slipped. Approach to reset'));return}
 if(k==='took'){sound.note(630,110,.8,.27);toast(say('巨鱿咬住了回放器','Squid took the decoy'));return}
 if(k==='repel'){sound.note(710,162,.64,.24);toast(say('逼退来影　电 −8','Contact repelled   Cell −8'));return}
 if(k==='stalk'){sound.note(140,48,1.3,.32);return}
 if(k==='slice'){sound.note(524,740,.21,.07);return}
 if(k==='spawn'){
  const s=g.float.side
  sound.note(490,710,.51,.13,0,'sine',s*.9)
  if(g.chain<2)toast(say('选做　接近翼标，借流加速','Optional   Skim the glider for a boost'))
  return
 }
 if(k==='triple'){
  sound.play('ok');sound.note(880,1320,.57,.15)
  toast(say('三连！　艇体 +10　氧 +8　顺流 26 秒','Triple!   Hull +10   Air +8   Flow 26 s'))
  return
 }
 if(k==='draft'){
  sound.play('ok')
  if(g.float){
   const up=g.float.base>g.y
   sound.note(540,up?980:320,.46,.15,0,'sine',g.float.side*.9)
   toast(say('顺流助力　追下一枚  ','Boost   Next glider  ')+(g.float.side>0?'→':'←')+(up?' ↑':' ↓'))
  }else toast(say('接力 ×','Slipstream ×')+g.chain+say('　顺流 14 秒　电 +22','   Flow 14 s   Cell +22'))
  return
 }
 if(k==='cast'){
  sound.play('ok');toast(say('洋流记录 ×','Drift casts ×')+g.bonus+say('　氧 +4　电 +12','　Air +4　Cell +12'));return
 }
 sound.play(k)
 if(g.state==='task')beginTask(k)
 if(k==='lost'){data.record=data.safe||null;save();show('lost')}
}
const driftOrders=[['松开推进漂流 2 秒','Coast for 2 s'],['关灯推进 2 秒','Thrust in the dark for 2 s'],['上浮 2 秒','Rise for 2 s']]
function simulate(){
 tick(g,{w:stick.w+held('KeyW')-held('KeyS'),s:stick.s+held('KeyD')-held('KeyA'),up:held('Space')-held('KeyC'),turn:held('ArrowRight')-held('ArrowLeft'),tilt:held('ArrowUp')-held('ArrowDown'),boost:held('ShiftLeft')||held('ShiftRight'),work:held('KeyE'),stop:held('KeyE')},1/60,event)
 if(screen==='dive'&&g.windowOpen){
  const slot=g.windowOpen
  if(slot!==g.lastCall){
   g.lastCall=slot;sound.note(660,440,.76,.1)
   toast(say('洋流采集　','Drift cast　')+tr(driftOrders[slot%3]));until=clock+8
  }
 }
 if(screen==='dive'&&g.cell>0&&g.air<26&&hasSupply(g)&&!g.lowSignal){
  g.lowSignal=true;sound.play('power');toast(say('航图上的 + 可以补充氧气','Use + on the chart to resupply'))
 }
 if(g.air>30)g.lowSignal=false
 if(screen==='dive'&&g.time-lastSave>4){
  if(clock>until){
   const msg=radio(g,en,sound)
   if(msg){toast(msg);until=clock+5.7}
  }
  checkpoint()
 }
}
function display(){
 if(external){
  if(!g.lastHud||t-g.lastHud>.029||t<g.lastHud){
   g.lastHud=t
   let c=layer.getContext('2d'),w=innerWidth,h=innerHeight
   c.clearRect(0,0,w,h)
   c.textAlign='left';c.font='600 '+Math.max(13,w*.011)+'px Arial';c.shadowColor='#001722';c.shadowBlur=6;c.fillStyle='#e3ffff'
   c.fillText('JH-07    /    3.8 m',w*.03,w<500?25:h*.064)
   c.fillStyle='#a3ffde';c.fillText(g.depth.toFixed(1)+' m     O₂ '+wholePercent(g.air)+'%     '+say('艇 ','Hull ')+wholePercent(g.hull)+'%',w*.03,h*.93)
   c.shadowBlur=0
  }
  $('.action').textContent='';$('#toast').textContent=''
  ui.querySelector('.commands')?.classList.add('quiet')
  return
 }

 let n=nav(g),status=need(g,n),goal=label(g.target)
 let prompts={
  arc:(touch?say('横移环扫','Strafe to scan'):say('F 对准后按住 A 或 D 环扫','Face and strafe A / D'))+'　'+(g.arcs?.[g.target]?.filter(x=>x===1).length||0)+' / '+(g.points[g.target].kind==='edge'?10:7),
  thrust:say('向前穿过航门','Thrust through the gate'),ready:touch?say('按住作业','Hold Work'):say('按住 E 作业','Hold E to work'),
  split:g.z>10?say('离底不超过 6 米穿梁　舱内二选一','Stay below the 6 m beam. Choose a bay'):
   g.z< -8?say('倒车回舱中　左低取匣，右高补气','Back into the hold. Low port tape or high starboard air'):
   say('左低橙灯取磁带　右高绿灯补气','Low orange port locker or high green starboard valve'),
  retrieve:(touch?'':'E  ')+say('收卷磁带　熄灯 18 秒','Winch tape. Lose lamp for 18 s')+'   '+Math.floor(g.work*100)+'%',
  refill:(touch?'':'E  ')+say('应急补氧 25%，充满电','Take 25% air and recharge')+'   '+Math.floor(g.work*100)+'%',
  recordCall:(g.echo>5?Math.ceil(g.echo-5)+' s   ':'')+(touch?'':'Q   ')+say('把声呐录进浮标','Ping beside the repeater'),
  lightsOut:say('巨鱿追来！熄灯，离开刚才的声源','Squid incoming! Go dark and leave the ping'),
  breakAway:say('倒车离开声源 7 米，别加力','Back 7 m away. No boost'),
  observe:g.time-g.bait?.caughtAt<2.5?say('它上钩了','It took the bait'):(touch?'':'E  ')+say('收回浮标','Recover buoy'),
  ambush:say('保持暗航，等巨鱿咬住回放器','Stay dark and wait for the squid to strike')+'   '+Math.max(0,Math.ceil(30-g.time+(g.bait?.t||0)))+' s',
  fright:say('鲸群受惊，关灯松开加力','Pod scattering. Lamp and boost off'),
  scald:say('喷发！退至 14 米外','Jet surge! Back off to 14 m'),
  isolate:say('隔振　熄灯松手，等余震过去','Isolate sensor. Lights off, coast until steady'),
  climb:say('上浮越过泥墙','Climb over the front'),
  trackDepth:(n.y>0?(touch?'▲':'Space'):(touch?'▼':'C'))+say('　追上鱼层 ','   Match shoal ')+Math.abs(n.y).toFixed(1)+' m',
  flank:say('游到鲸群侧面，缩小南北差','Move abeam. Reduce north–south gap'),
  narrow:say('靠近幼鲸，保持 9–20 米','Keep 9–20 m from the calf'),
  hook:(touch?'':'E  ')+say('按住，扣上渔网拉环','Hold to clip onto the net')+'  '+Math.floor(g.work*100)+'%',
  strain:say('拉力过大，松开推进','Too much tension. Coast!'),
  tow:(g.hush?(touch?say('摇杆向后','Stick back'):say('S 慢速倒车','S  Slow reverse')):(touch?say('开静航，倒车','Hush, then reverse'):say('R 静航，再按 S 倒车','R Silent drive, then S reverse')))+'    '+Math.max(0,g.tether?.draw||0).toFixed(1)+' / 6 m',
  locked:say('按航图顺序作业','Follow chart order'),
  hold:say('保持状态','Hold')+'  '+Math.floor(g.work*100)+'%',
  quiet:say('关灯，等待声呐静默','Lamp off, wait for silence'),back:say('太近，后退','Too close, reverse'),
  blind:say('发声呐显示航向','Ping to reveal course'),ping:say('发声呐扫描','Ping to scan'),level:say('与标记同深 ±3 m','Match depth ±3 m'),
  steady:say('上浮至骨架上方并悬停','Hover above the bones'),coast:say('松开推进，随流漂移','Release thrust and drift'),
  lure:say('亮灯一秒引巨鱿入镜','Light the squid for one second'),
  lowLight:say('熄灯一秒，等诱饵亮起','Go dark for a second to see the lure'),
  rush:say('冲撞！切灯后撤','Incoming! Change light and reverse'),
  photo:say('对准生物，按摄影','Center animal and take photo'),
  dark:say('开启探灯','Turn on lamp'),aim:say('对准目标，调整朝向','Face to face target'),
  slow:say('松开推进，等待减速','Release thrust to slow down'),
  out:instruction(g,n,touch,en)
 }
 if(['edge','orbit'].includes(g.points[g.target].kind)&&n.d<60){
  if(status==='out')prompts.out=say('距目标 9–16 米，对准后横移环扫','Approach to 9–16 m. Face and strafe.')
  if(status==='level')prompts.level=say('高度差需在 6 米内','Match depth within 6 m')
 }
 if(g.blackout&&status==='out')prompts.out=say('应急舵 ','Jets ')+Math.ceil(g.reserve)+' s   '+say('松手蓄压，随流向北','Coast north to recharge')
 if(g.front!==null&&status==='out')prompts.out=touch?say('按住 ≫ 冲刺','Hold ≫ to boost'):say('按住 Shift 冲刺','Hold Shift to boost')
 if(g.id===4&&g.target===3&&g.z>9&&g.z<36&&g.y>6.45)prompts.out=say('舱梁限高　下潜至离底 6 米','Low beam   Dive to 6 m clearance')
 let prompt=(status==='locked'&&n.d>11?'':prompts[status])||''
 ui.querySelector('.commands')?.classList.toggle('quiet',g.time>6||n.d<11||!!prompt)
 $('.action').classList.toggle('intro',g.time<6&&n.d>=11)

 if(g.daily&&g.windowOpen&&status==='out')prompt=tr(driftOrders[g.windowOpen%3])+'　'+Math.floor((g.sampleTime||0)*50)+'%'
 if(g.flow>0&&n.d>32&&status==='out')prompt=say('顺流加速 ','Slipstream ')+Math.ceil(g.flow)+' s'
 const incoming=g.hunter?.mode==='hunt'&&nav(g,g.hunter)
 const alarm=incoming&&incoming.d<57
 if(alarm&&!g.blackout&&g.front===null){
  const angle=incoming.delta,side=Math.abs(angle)<.5?'↑':Math.abs(angle)>2.58?'↓':angle>0?'→':'←'
  const bearing=side+' '+Math.ceil(incoming.d)+' m'
  const advice=(g.id===6&&g.bait?.loop&&g.target===9)||['split','retrieve','refill'].includes(status)||n.d<9?prompt:
   g.light&&Math.abs(angle)<.5&&g.cell>=9?say('照住它，倒车','Hold the beam. Reverse'):
   g.cell<9||g.lampAt>g.time?say('熄灯，静航离开','Go dark. Slip away'):
   say('转向它开灯，或熄灯静航','Face it with the lamp, or go dark and quiet')
  prompt=bearing+'    '+advice
 }
 $('.action').classList.toggle('threat',!!alarm)
 if(g.lampAt>g.time)prompt=say('绞盘 ','Winch ')+Math.ceil(g.lampAt-g.time)+' s    '+prompt
 prompt=keyText(prompt)
 if(prompt!==lastGoal){$('.action').textContent=prompt;lastGoal=prompt}
 let m=clock<until?flash:''
 if($('#toast').textContent!==m)$('#toast').textContent=m
 for(let [k,v] of [['KeyF',g.lock],['KeyR',g.hush],['KeyQ',g.echo>5],['KeyL',g.light],['KeyE',['ready','hook','retrieve','refill'].includes(status)]])ui.querySelector('[data-act='+k+']')?.classList.toggle('sel',v)
 if(!g.lastHud||t-g.lastHud>.029||t<g.lastHud){g.lastHud=t;hud(layer,g,en,touch,t,tr(zones[g.zone+Number(g.drop>0&&blend(g.z)>.5)])+'　'+tr(dives[g.id].name),goal,touch?say('声呐','Ping'):cap('KeyQ'))}
}
function render(dt){
 let home=screen==='home',active=screen==='dive'
 g.sampling=screen==='sample'
 if(g.sampling)guide(layer.getContext('2d'),g.arm,en)
 if(home||active||g.sampling)t+=dt
 let shake=active&&!data.steady?g.hit*.064+g.quake*.003:0
 let roll=active&&!data.steady?(g.vx*Math.cos(g.yaw)+g.vz*Math.sin(g.yaw))*(-.014):0
 W.boat.visible=active&&external
 if(home){
  let at=t*.42+.8
  cam.position.set(0,g.y+.42,g.z+(cam.aspect<1?6:2))
  cam.rotation.set(.085,(cam.aspect<1?-.14:.21)+.035*Math.sin(at*.29),-.022,'YXZ')
  W.update(at,cam)
  let a=.53*Math.sin(t*.106)
  W.animals[1].visible=false;let whale=W.animals[0];whale.position.set(1.5+a*4,g.y+1.35+Math.sin(at)*.51,g.z-12.4+Math.cos(t*.135))
  whale.rotation.set(.05,2.8+a*.54,.063,'YXZ')
 }else{
  cam.position.set(g.x+shake*Math.sin(t*52),g.y+(data.steady?0:.064)*Math.sin(t*1.26)+shake*Math.sin(t*43),g.z)
  cam.rotation.set(g.pitch,-g.yaw,roll+shake*Math.cos(33*t),'YXZ')
  if(W.boat.visible){
   W.boat.userData.spin(t*3.9+g.z*4)
   W.boat.position.copy(cam.position)
   W.boat.rotation.copy(cam.rotation)
   const distance=cam.aspect<1?7.5:6.85
   const offset=new T.Vector3(2.14,1.96,distance).applyQuaternion(cam.quaternion)
   cam.position.add(offset)
   cam.position.y=Math.max(g.floor(cam.position.x,cam.position.z)+1,cam.position.y)
   cam.rotation.set(g.pitch-.063,-g.yaw+.05,roll*.32,'YXZ')
  }
  W.update(t,cam)
 }
 water.draw(W.scene,cam,g,t)
 if((g.sampling||ui.classList.contains('instrument'))&&!touch)cabin.draw(r,g,t,cam.aspect,en)
 if(active){
  if(capture){capture=false;photograph();if(screen!=='dive')return}
  if(!touch&&!external)cabin.draw(r,g,t,cam.aspect,en)
  display()
 }
 sound.frame(g,active)
}
function frame(ms){
 if(lostDevice)return
 pollPad()
 const dt=Math.max(0,Math.min(.128,(ms-last)*.001));last=ms;clock+=dt
 if(screen==='dive'){
  acc+=dt
  while(acc>=1/60&&screen==='dive'){simulate();acc-=1/60}
 }else if(screen==='sample'){
  acc+=dt
  while(acc>=1/60){
   moveClaw(g.arm,held('ArrowRight')-held('ArrowLeft')+held('KeyD')-held('KeyA'),held('ArrowDown')-held('ArrowUp')+held('KeyS')-held('KeyW'),1/60)
   acc-=1/60
  }
 }else{acc=0;drawTask()}
 if(screen==='home'||screen==='sample'||screen==='dive'||prev!==screen){
  try{render(dt)}catch(err){
   // The device can disappear between enumerating and binding an extension.
   const missingFilter=String(err).includes('TEXTURE_MAX_ANISOTROPY_EXT')
   if(r.backend.isWebGLBackend&&(missingFilter||r.getContext().isContextLost()))return recover(missingFilter)
   throw err
  }
  prev=screen
  if(!window.ready){$('#boot').hidden=true;window.ready=true}
  if(!perfTime){perfTime=ms;fcount=0}
  if(++fcount>=50||ms-perfTime>1800){
   let fps=(fcount-1)*1000/Math.max(1,ms-perfTime)
   slowWindows=fps<(low?29:53)?slowWindows+1:0
   if(slowWindows>=2&&scale>.59&&!q.has('fixed')){
    scale=Math.max(.57,scale-(low?.12:fps<40?.18:.085));size();slowWindows=0
   }
   fcount=0;perfTime=ms
  }
 }else{fcount=0;perfTime=0}
}
start(0,false,'home')
if(q.has('test'))Object.assign(window,{start,act,show,render,command,uiTest:()=>({screen,data,task,t,clock,scale,triangles:r.info.render.triangles}),sound})
r.setAnimationLoop(frame)
if(q.has('test')){
 window.advance=(dt,inputs={})=>{Object.assign(keys,inputs);frame(last+dt*1000)}
 window.freeze=()=>r.setAnimationLoop(null)
 window.setTime=value=>{t=value}
}
if(q.has('test'))window.driveInput=(b,steps=6)=>{
 keys={KeyW:b.w>0,KeyS:b.w<0,KeyA:b.s<0,KeyD:b.s>0,Space:b.up>0,KeyC:b.up<0,ArrowLeft:b.turn<0,ArrowRight:b.turn>0,ArrowUp:b.tilt>0,ArrowDown:b.tilt<0,ShiftLeft:b.boost,KeyE:b.work}
 for(let j=0;j<steps&&screen==='dive';j++){clock+=1/60;simulate()}
}
