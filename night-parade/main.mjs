import {print as emblem,relic} from './prints.mjs'
import {renderer} from './art.mjs'
import {tick,start,choose,items,arts,fusions,dt,clamp} from './core.mjs'
import {paint} from './paint.mjs'
import {pilot} from './pilot.mjs'
import {nights,trophies,fieldNotes} from './book.mjs'
import {audio} from './sound.mjs'
const params=new URLSearchParams(location.search),qa=params.has('qa'),mute=params.get('mute')==='1'
const stage=document.querySelector('#stage'),ink=document.querySelector('#ink'),ui=document.querySelector('#ui');let q=ink.getContext('2d',{willReadFrequently:true}),paintFrame=-1
let storage=true
function read(k){try{return JSON.parse(localStorage.getItem('np2'+k))}catch{return null}}
function write(k,o){try{localStorage.setItem('np2'+k,JSON.stringify(o))}catch{storage=false}}
const touch=matchMedia('(pointer:coarse)').matches
let config={vol:6,low:touch,large:false,cb:false,quiet:false,en:false,keys:['W','A','S','D','Space','J'],slot:0,touch,...read('prefs')}
config.keys.forEach((k,i)=>{if(k.startsWith('Arrow'))config.keys[i]=['W','A','S','D','Space','J'].find(x=>!config.keys.includes(x))})
let L=+config.en,T=(a,b)=>L?b:a,aud=audio(config,mute),save,g=start(),screen='title',back='title',night=0,kit=0,mode=0
let v,W,H,queue=[],held={},stick={},aim={},last=0,carry=0,focus=-1,bind=-1,folio=0,pad={},padState=[],page=0
function load(){save=read(config.slot)||{stars:[],a:[],run:null,best:0}}
load()
function store(){write(config.slot,save)}
function snap(){if(!g.end){save.run=JSON.parse(JSON.stringify({...g,fx:[]}));store()}}
function awards(){
 let a=[g.kills>=100,g.kills>=1000,g.kills>=10000,g.best>=10,g.best>=100,g.best>=1000,g.stats[1]>=100,g.stats[2]>=1000,g.stats[3]>=500,g.seals>=30,fusions.filter(([i,j])=>g.bag[i]>=2&&g.bag[j]>=2).length>=2,g.bosses===3,g.end===1&&g.mode===1,g.hp>=g.cap&&g.end===1,g.peak>=500,g.mode===2&&g.end===1,save.stars.filter(Boolean).length===12]
 a.forEach((ok,i)=>{if(ok)save.a[12+i]=1})
}
function finish(){
 if(g.end===1){
 save.records??=[]
 let old=save.records[g.n]||{}
 save.records[g.n]={best:Math.max(old.best||0,g.score),chain:Math.max(old.chain||0,g.best),rites:Math.max(old.rites||0,g.rites||0)}
 save.stars[g.n]=(save.stars[g.n]||0)|(1<<g.mode);save.a[g.n]=1}
 awards();save.best=Math.max(save.best,g.score);save.run=null;store();show('result')
}
function B(label,fn,c='',disabled=false){
 queue.push(fn);return '<button data-i="'+(queue.length-1)+'" class="'+c+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
}
function goto(label,k,c=''){return B(label,()=>show(k),c)}
function panel(title,s){return '<div class="veil"><div class="page"><h2>'+title+'</h2>'+s+'</div></div>'}
function row(s){return '<div class="row">'+s+'</div>'}
function list(s){return '<div class="list">'+s+'</div>'}
const exit=()=>goto(T('返回','Back'),back)
const titleBtn=()=>goto(T('回到标题','Title'),'title')
const phrase=s=>'<p>'+s+'</p>'
function begin(n=night,m=mode,k=kit){
 night=n;mode=m;kit=k
 let day=Math.floor(Date.now()/86400000)
 g=start(n,m,m===2?day:qa?1023:Math.floor(Math.random()*4294967296),k)
 snap();show('game')
}
function show(k){
 if(k==='title')g=start()
 ui.dataset.screen=k
 if(k==='pause')snap()
 if(k==='game'&&g.options)k='draft'
 if(k!=='settings')bind=-1
 if(k!=='game'){held={};stick={};aim={}}
 screen=k;paintFrame=-1;queue=[];focus=-1;carry=0
 L=+config.en;document.documentElement.lang=L?'en':'zh-CN';document.body.className=(L?'en ':'')+(config.large?'large':'')
 let h='',n=nights[night],names=[T('火纸','Oil'),T('雷雨','Storm'),T('钟燕','Bell')],modes=[T('夜行','Story'),T('逆夜','Rift'),T('日课','Daily')]
 let menu=(label,t)=>B(label,()=>{back=k;show(t)})
 if(k==='title'){
 h='<div class="splash"><h1>'+T('百鬼夜行','Night<br>Parade')+'</h1><div class="sub"><span class="seal">'+T('渡','渡')+'</span>'+T('一人对千妖','One against a thousand')+'</div><div class="nav">'+
 (save.run?B(T('续燃','Resume')+'  '+clock(save.run.t),()=>{g=structuredClone(save.run);night=g.n;mode=g.mode;kit=g.kit;show('game')},'main'):'')+
 B(T('提灯入夜','Light the lamp'),()=>{night=Math.max(0,nights.findIndex((n,i)=>!save.stars[i]));mode=0;show('intro')},save.run?'':'main')+
 goto(T('十二夜','Twelve nights'),'map')+menu(T('功簿','Feats'),'feats')+menu(T('调校','Settings'),'settings')+'</div><div class="foot">'+menu(T('灯簿 ','Slot ')+(config.slot+1),'slots')+menu(T('制作','Credits'),'credits')+B(T('English','中文'),()=>{config.en=!config.en;write('prefs',config);show(k)})+'</div></div>'
 }else if(k==='map'){
 const actions=T(['触灯引火','护车穿门','镜中换位','截杀守城','踏冰诱敌','借影潜行','采药解毒','抢礁避潮','借力绕星','引魂入城','控温破甲','离魂取灯'],['Light beacons','Guard the cart','Swap places','Hold the gate','Crack the ice','Hide in shade','Mix antidotes','Outrun tides','Orbit stars','Lead spirits','Temper steel','Recover flame'])
 h=panel(T('十二夜','Twelve nights'),phrase(T('任选一夜。通关一夜开雷雨，两夜不同开钟燕。','Choose any night. Clear one night for Storm, two distinct nights for Bell.'))+list(nights.map((a,i)=>B(emblem(i)+'<b>'+a[L]+'</b><small>'+('0'+(i+1)).slice(-2)+'　'+((save.stars[i]&1?'◆':'◇')+(save.stars[i]&2?'◆':'◇')+(save.stars[i]&4?'◆':'◇'))+'</small><span>'+actions[i]+'</span>',()=>{night=i;mode=0;show('intro')})).join(''))+row(B(T('今日日课','Daily run'),()=>{mode=2;night=Math.floor(Date.now()/86400000)%12;show('intro')},'main')+titleBtn()))
 }else if(k==='intro'){
 let open=save.stars.filter(Boolean).length
 h=panel(n[L],'<div style="width:7em;margin:auto">'+emblem(night)+'</div>'+phrase(n[6+L])+'<div class="line"></div><h3>'+n[4+L]+'</h3>'+phrase(T('守满十五分钟，击败妖王三次。','Survive 15 minutes. Defeat the king three times.'))+
 row(names.map((s,i)=>B(s+(open<i?' ◇':''),()=>{kit=i;show(k)},i===kit?'main':'',open<i)).join(''))+
 phrase([T('自动点火，穿阵铺纸，扇风传火','Auto ember, oil dash and spreading fan'),T('落雨导电，扇风推敌','Rain and chain lightning'),T('钟定群妖，穿阵飞刃','Bell stun and knife dash')][kit])+
 row(mode===2?modes[2]:[0,1].map(i=>B(modes[i],()=>{mode=i;show(k)},i===mode?'main':'')).join(''))+
 phrase(mode===1?T('每半分钟中线撕裂，妖群增援。','The center ruptures every 30s. Larger waves.'):config.touch?T('滑动移动　点踏穿阵　点风扇火','Drag to move • Tap Dash or Fan'):T('移动 '+config.keys.slice(0,4).join('')+'　踏纸 '+config.keys[4]+'　扇风 '+config.keys[5]+' 或点击',config.keys.slice(0,4).join('')+' move • '+config.keys[4]+' dash • '+config.keys[5]+' or click to fan'))+
 (save.run?phrase(T('出发将覆盖本档断点','Starting replaces this checkpoint.')):'')+row(goto(T('选夜','Chapters'),'map')+B(T('出发','Begin'),()=>begin(),'main')+titleBtn()))
 }else if(k==='game'){
 h=B('Ⅱ',()=>show('pause'),'pause')
 if(config.touch)h+='<span class="joy"><i></i></span>'+B(T('踏','Dash'),()=>held.tapDash=true,'touch')+B(T('风','Fan'),()=>held.tapFan=true,'touch')
 }else if(k==='draft'){
 h=panel(T('添一味灯油','Feed the flame'),phrase(g.art>=0?arts[g.art][L]+' · '+arts[g.art][L+2]:T('双二阶融合，首对定灯术。决战靠连锁破甲。','Fuse a rank II pair to gain an art. Chain reactions pierce the final shell.'))+'<div class="talents">'+g.options.map((x,i)=>{
 let id=x-1,a=items[id],pair=fusions.find(t=>t[0]===id||t[1]===id),other=pair[0]===id?pair[1]:pair[0]
 let art=arts[fusions.indexOf(pair)]
 let boon=g.art>=0?'':'<br><b>'+art[L]+' · '+art[L+2]+'</b>'
 return B(relic(id)+'<h3>'+a[L]+' '+(g.bag[id]+1)+'</h3><small>'+a[2+L]+'</small><p>+ '+items[other][L]+' '+Math.min(2,g.bag[other])+'/2<br>'+pair[2+L]+'<br>'+pair[4+L]+boon+'</p>',()=>{choose(g,i);snap();show('game')})
 }).join('')+'</div>'+phrase(T('按 1 / 2 / 3 取一件','Pick one • 1 / 2 / 3')))
 }else if(k==='pause'){
 h=panel(nights[g.n][L]+' '+clock(g.t),phrase(storage?T('已记下此刻','Checkpoint saved'):T('存档不可用','Storage unavailable'))+row(B(T('继续','Continue'),()=>show('game'),'main')+menu(T('调校','Settings'),'settings')+menu(T('法器谱','Relics'),'guide')+B(T('重开','Retry'),()=>begin(g.n,g.mode,g.kit))+titleBtn())+phrase(T('左摇杆移动，A 踏纸，X 扇风，菜单键暂停','Left stick move • A dash • X fan • Menu pause')))
 }else if(k==='guide'){
 h=panel(T('法器谱','Relics'),phrase(g.art>=0?arts[g.art][L]+' · '+arts[g.art][L+2]:T('首融后，爆燃、传雷、碎玉、回响或引灯可破王甲八秒','After fusion, oil blasts, arcs, Shatter, Resonance or Wisp expose the last king for 8s'))+list(items.map((a,i)=>'<div class="entry win">'+relic(i)+a[L]+' '+g.bag[i]+'<br><small>'+a[L+2]+'</small></div>').join(''))+fusions.map(([i,j,...s])=>phrase(items[i][L]+' + '+items[j][L]+'  /  '+s[L]+'　'+s[L+2])).join('')+row(exit()))
 }else if(k==='result'){
 let ok=g.end>0
 let ending=T('天亮了。河里漂着一千盏熄掉的灯。岸上，一千个人喊回了我的名字。','Day breaks. A thousand lamps drift dark on the river. A thousand voices return my name.')
 let why={claw:T('被妖群围住。穿阵脱身，再回身扇火。','Surrounded. Dash out and fan back.'),curse:T('未躲开朱印。留一次踏纸。','A curse hit. Save a dash.'),boss:T('妖王未尽，靠近七步内锁王。','Kings remain. Get within seven steps.'),rift:T('逆夜中线吞没了你。','The rift claimed you.')}[g.reason]||nights[g.n][4+L]
 h=panel(ok?T('破晓','Dawn'):T('灯灭','Extinguished'),phrase(ok?g.n===11?ending:nights[g.n+1][6+L]:why)+'<div class="line"></div><h3>'+clock(g.t)+'　'+g.kills+T(' 斩',' slain')+'　'+g.best+T(' 连',' chain')+'</h3>'+phrase(T('破阵 ','Kings ')+g.bosses+'/3　'+T('灯印 ','Seals ')+g.seals+'　'+T('祈愿 ','Rites ')+(g.rites||0)+'/9　'+T('最高分 ','Best ')+save.best)+row((ok?B(T('收录 · 妖王志','Bestiary'),()=>{back='title';folio=g.n;show('journal')}):'')+(ok&&g.n<11?B(T('下一夜','Next'),()=>{night=g.n+1;mode=0;show('intro')},'main'):'')+B(T('立即重开','Retry'),()=>begin(g.n,g.mode,g.kit),ok?'':'main')+goto(T('选夜','Chapters'),'map')+titleBtn()))
 }else if(k==='settings'){
 let update=fn=>()=>{fn();write('prefs',config);resize();show(k)}
 let toggle=(s,label,on=T('开','On'),off=T('关','Off'))=>B(label+' <small>'+(config[s]?on:off)+'</small>',update(()=>config[s]=!config[s]))
 h=panel(T('调校','Settings'),list(toggle('low',T('画质','Graphics'),T('轻量','Low'),T('精细','High'))+toggle('large',T('大字幕','Large text'))+toggle('cb',T('色弱警示','Contrast'))+toggle('quiet',T('减少晃动','Reduce shake'))+toggle('touch',T('触控','Touch'))+toggle('en','语言', 'English','中文'))+row(B('−',update(()=>config.vol=Math.max(0,config.vol-1)))+T('音量 ','Sound ')+config.vol+B('+',update(()=>config.vol=Math.min(10,config.vol+1))))+
 phrase(T('方向键固定移动，改键请用其他键','Arrow keys always move. Bind other keys.'))+row(config.keys.map((s,i)=>B((T(['上','左','下','右','踏','风'],['Up','Left','Down','Right','Dash','Fan'])[i])+' '+(bind===i?'…':s),()=>{bind=i;show(k)})).join(''))+row(exit()))
 }else if(k==='slots'){
 h=panel(T('灯簿','Slots'),[0,1,2].map(i=>{let a=read(i);return row(B('0'+(1+i)+'　'+(a?a.stars.filter(Boolean).length+'/12　'+(a.run?nights[a.run.n][L]+' '+clock(a.run.t):''):T('空白','Empty')),()=>{config.slot=i;write('prefs',config);load();kit=0;show('title')},config.slot===i?'main':''))}).join('')+row(exit()))
 }else if(k==='journal'){
 let a=nights[folio],record=save.records?.[folio],found=!!save.stars[folio]
 h=panel(a[2+L],'<div style="width:12em;margin:auto">'+emblem(folio)+'</div><h3>'+a[L]+'</h3>'+
 phrase(found?fieldNotes[folio][L]:T('守至破晓，收此夜妖王印记','Clear this night to reveal its seal.'))+
 (record?row(T('高分 ','Score ')+record.best+'　'+T('连斩 ','Chain ')+record.chain+'　'+T('祈愿 ','Rites ')+record.rites+'/9'):'')+
 row(B('‹',()=>{folio=(folio+11)%12;show(k)})+(folio+1)+' / 12'+B('›',()=>{folio=(folio+1)%12;show(k)})+goto(T('功簿','Feats'),'feats')+B(T('此夜再行','Play'),()=>{night=folio;mode=0;show('intro')},'main')))
 }else if(k==='feats'){
 h=panel(T('功簿','Feats')+' '+save.a.filter(Boolean).length+'/'+trophies.length,list(trophies.slice(page*10,page*10+10).map((a,i)=>'<div class="entry '+(save.a[page*10+i]?'win':'')+'">'+(save.a[page*10+i]?'◆ ':'◇ ')+a[L]+'</div>').join(''))+row(B(T('妖王志','Bestiary'),()=>{folio=Math.max(0,save.stars.findIndex(Boolean));show('journal')},'main')+B('‹',()=>{page=(page+2)%3;show(k)})+(page+1)+' / 3'+B('›',()=>{page=(page+1)%3;show(k)})+exit()))
 }else if(k==='credits')h=panel(T('制作名单','Credits'),phrase(T('策划、建模、程序与配乐　Codex','Design, art, code & music • Codex')+'<br>Three.js contributors　/　MIT<br>Ma Shan Zheng Project Authors　/　OFL 1.1')+row(exit()))
 ui.innerHTML=h
 let buttons=ui.querySelectorAll('.touch');buttons.forEach((b,i)=>b.style.right=i?'14px':'90px')
}
function clock(t){return [Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':')}
function activate(btn){if(!btn||btn.disabled)return;aud.wake();aud.tap();queue[btn.dataset.i]?.()}
ui.onclick=e=>activate(e.target.closest('button'))
function navigate(d){
 let all=[...ui.querySelectorAll('button:not(:disabled)')];if(!all.length)return
 all[focus]?.classList.remove('focus');focus=focus<0?0:(focus+d+all.length)%all.length
 let el=all[focus];el.classList.add('focus');el.scrollIntoView({block:'nearest'})
}
function esc(){
 if(screen==='game')show('pause')
 else if(screen==='pause')show('game')
 else if(screen==='intro')show('map')
 else if(['map','result'].includes(screen))show('title')
 else if(screen!=='title'&&screen!=='draft')show(back)
}
function keyName(e){return e.code.replace(/^(Key|Digit)/,'')}
onkeydown=e=>{
 aud.wake();let c=keyName(e)
 if(e.repeat)return
 if(c==='Escape'){bind=-1;esc();return}
 if(bind>=0){
 if(c.startsWith('Arrow')){e.preventDefault();bind=-1;show('settings');return}
 let i=config.keys.indexOf(c);if(i>=0)config.keys[i]=config.keys[bind];config.keys[bind]=c;bind=-1;write('prefs',config);show('settings');return
 }
 if(screen==='game'){e.preventDefault();held[c]=true;if(c===config.keys[4])held.tapDash=true;if(c===config.keys[5])held.tapFan=true;return}
 if(screen==='draft'&&['1','2','3'].includes(c)){activate(ui.querySelectorAll('button')[+c-1]);return}
 if(c==='Enter'||c==='Space'){e.preventDefault();activate(ui.querySelector('button.focus')||(screen==='intro'&&ui.querySelector('.row:last-child .main'))||ui.querySelector('button.main')||ui.querySelector('button'));return}
 if(c.startsWith('Arrow')){e.preventDefault();navigate(c==='ArrowUp'||c==='ArrowLeft'?-1:1)}
}
onkeyup=e=>delete held[keyName(e)]
onpointerdown=e=>{
 aud.wake()
 if(screen!=='game'||e.target.closest('button'))return
 if(config.touch)stick={x:e.clientX,z:e.clientY,id:e.pointerId}
 else {let [x,y]=v.project(g.x,0,g.z);aim={ax:e.clientX-x,az:(e.clientY-y)*1.39,id:e.pointerId};held.tapFan=true}
}
onpointermove=e=>{
 if(stick.id===e.pointerId){let x=e.clientX-stick.x,z=e.clientY-stick.z;stick.ax=x/36;stick.az=z/36
 let el=ui.querySelector('.joy i');if(el)el.style.transform='translate('+clamp(x,-24,24)+'px,'+clamp(z,-24,24)+'px)'}
}
onpointerup=onpointercancel=e=>{
 if(stick.id===e.pointerId){stick={};let el=ui.querySelector('.joy i');if(el)el.style.transform=''}
 if(aim.id===e.pointerId)aim=held.tapFan?{ax:aim.ax,az:aim.az}:{}
}
function gamepad(){
 let p=navigator.getGamepads?.()[0];pad={}
 if(!p)return
 let btn=p.buttons.map(b=>b.pressed),edge=i=>btn[i]&&!padState[i]
 if(edge(9)||edge(1))esc()
 else if(screen==='game'){
 pad={x:Math.abs(p.axes[0])>.2?p.axes[0]:0,z:Math.abs(p.axes[1])>.2?p.axes[1]:0,dash:btn[0],fan:btn[2]}
 }else if(edge(0))activate(ui.querySelector('button.focus')||(screen==='intro'&&ui.querySelector('.row:last-child .main'))||ui.querySelector('button.main')||ui.querySelector('button'))
 else if(edge(12)||edge(14))navigate(-1)
 else if(edge(13)||edge(15))navigate(1)
 padState=btn
}
function input(){
 let [w,a,s,d,h,j]=config.keys,k=(a,b)=>held[a]||held[b]?1:0
 let r={x:k(d,'ArrowRight')-k(a,'ArrowLeft')+(pad.x||0)+(stick.ax||0),z:k(s,'ArrowDown')-k(w,'ArrowUp')+(pad.z||0)+(stick.az||0),dash:held[h]||pad.dash||held.tapDash,fan:held[j]||pad.fan||held.tapFan||aim.id!=null,...aim}
 held.tapDash=held.tapFan=false;if(aim.id==null)aim={};return r
}
function resize(){
 W=innerWidth;H=innerHeight
 // Keep the 3D buffer native. The translucent effects are painted once per logic tick.
 const scale=Math.min(1,(config.low?870:1200)/W)
 ink.width=Math.round(W*scale);ink.height=Math.round(H*scale)
 q.setTransform(ink.width/W,0,0,ink.height/H,0,0);paintFrame=-1
 v.resize(W,H,config.low?.69:1)
}
function render(t,title=['title','intro','map','slots','credits','feats','journal'].includes(screen)||screen==='settings'&&back==='title'){
 v.draw(g,t,title,!config.quiet&&g.hit?Math.sin(t*85)*g.hit*.46:0,config.cb)
 if(screen!=='game'||g.f!==paintFrame||!g.f){
 paint(q,v,g,W,H,t,title,config,nights[g.n]);paintFrame=g.f
 }
}
function step(){
 for(let e of g.en){e.prevX=e.x;e.prevZ=e.z}
 g.prevX=g.x;g.prevZ=g.z
 tick(g,input())
 if(g.f%9000===0){awards();store()}
 if(g.end)finish()
 else if(g.options){snap();show('draft')}
 else if(g.f%300===0)snap()
}
function atFraction(p,alpha){
 if(p.prevX==null||Math.abs(p.prevX-p.x)>1.8||Math.abs(p.prevZ-p.z)>1.8)return
 p.afterX=p.x;p.afterZ=p.z
 p.x=p.prevX+(p.x-p.prevX)*alpha
 p.z=p.prevZ+(p.z-p.prevZ)*alpha
}
function restore(p){
 if(p.afterX!=null){p.x=p.afterX;p.z=p.afterZ;p.afterX=p.afterZ=null}
}
function interpolate(time){
 let alpha=clamp(carry/dt,0,1)
 atFraction(g,alpha)
 for(let e of g.en)atFraction(e,alpha)
 render(time,false)
 restore(g)
 for(let e of g.en)restore(e)
}
let manual=false
function animate(ms){
 if(!manual){
 gamepad()
 if(screen==='game'){
 carry+=Math.min(.18,(ms-last)*.001)
 while(carry>=dt&&screen==='game'){carry-=dt;step()}
 }
 if(screen==='game')interpolate(ms*.001);else render(ms*.001)
 aud.update(screen==='game'?g:null,screen==='game'?g.n:12)
 }
 last=ms;requestAnimationFrame(animate)
}
addEventListener('visibilitychange',()=>{if(document.hidden&&screen==='game'&&!qa)show('pause')})
addEventListener('pagehide',()=>{if(screen==='game'||screen==='draft')snap()})
await document.fonts.load('40px Brush')
v=await renderer(stage,params.has('gl')||!navigator.gpu)
onresize=resize;resize();show('title');requestAnimationFrame(animate)
if(qa){
 let u
 window.test={get state(){return g},get screen(){return screen},get config(){return config},get v(){return v},show,gamepad,
 play(n=0,kit=0,m=0,seed=1023){manual=true;night=n;g=start(n,m,seed,kit);show('game');u=null},
 seek(f,draw=true,stop=false){
 while(g.f<f&&!g.end){
 if(g.f%6===0||!u)u=pilot(g,g.kit)
 if(g.options){
 if(stop)break
 choose(g,pilot(g,g.kit).choice)
 }
 tick(g,u)
 }
 if(draw)render(g.t,false)
 return [g.t,g.hp,g.kills,g.en.length,g.bosses,g.reason]
 },render,swap(read=false,scale=1){
 let c=document.createElement('canvas')
 q.canvas.replaceWith(c);c.id='ink';c.width=1920*scale;c.height=1080*scale;q=c.getContext('2d',{willReadFrequently:read});q.scale(scale,scale)
 },ink:()=>paint(q,v,g,W,H,g.t,false,config,nights[g.n]),manual(x){manual=x}}
}
window.ready=true
