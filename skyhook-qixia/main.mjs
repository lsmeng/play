import {view} from './view.mjs'
import {route,districts} from './route.mjs'
import {state,step,dt,clamp} from './sim.mjs'
import {hud,clock,cue} from './hud.mjs'
import {Sound} from './audio.mjs'
import {fabrics,canWear,fresh,day,dailyID,stages,badges,savePoint,restore,contract,settle,pack,unpack,at} from './book.mjs'
const params=new URLSearchParams(location.search),qa=params.has('qa'),mute=params.has('mute')
const world=document.querySelector('#world'),ui=document.querySelector('#ui'),ctx=ui.getContext('2d'),menu=document.querySelector('main'),touch=document.querySelector('#touch')
const coarse=matchMedia('(pointer: coarse)').matches||params.has('touch'),sound=new Sound()
const read=(key,f)=>{try{return JSON.parse(localStorage.getItem('lx4'+key))??f}catch{return f}}
let storageFail=false
function write(key,v){try{localStorage.setItem('lx4'+key,JSON.stringify(v));return true}catch{storageFail=true;return false}}
const defaults={hook:'Space',glide:'ShiftLeft',dive:'KeyS',push:'KeyW',left:'KeyA',right:'KeyD',dash:'KeyE',reset:'KeyR'}
let opt=read('opt',{slot:0,en:false,volume:.6,quality:coarse?0:2,font:1,calm:false,contrast:false,keys:{...defaults}}),slot=()=>opt.slot
const T=(a,b)=>opt.en?b:a,say=(z,k)=>districts[z][k+(+opt.en)]
function loadBook(id){
 const data=read(id,fresh())
 // Earlier routes are different lengths. Keep unlocks and earned stamps, retire incompatible times.
 if(!data.slalom){
  for(const a of Object.values(data.clears)){delete a.time}
  data.slalom=true
 }
 return data
}
let book=loadBook(slot()),p=state(route(0)),panel='home',page=0,id=0,mode='story',back,selecting,finished,buttons=[],key={},held={},trace=[],ghost=[],ticks=0,rem=0,pad,prev=[],axis=0,toast='',until=0,frame=0,last=0,focus=0,ready=false
const bar=document.querySelector('#load i'),v=await view(world,params.has('gl'),k=>{if(bar)bar.style.transform='scaleX('+k.toFixed(3)+')'})
const byId=i=>stages(i,opt.en),title=i=>byId(i).join('　'),volume=()=>mute?0:opt.volume
const keyName=k=>opt.keys[k].replace('Key','').replace('Left','').replace('Right','').replace('Digit','')
function binds(){
 let b=Object.fromEntries(Object.keys(defaults).map(k=>[k,keyName(k)]))
 return pad?{hook:'RT',glide:'LT',dive:'X',push:'RB',dash:'Y'}:coarse?{hook:T('索','Hook'),glide:T('翼','Glide'),dive:T('潜','Dive'),dash:T('冲','Burst'),push:T('劲','Push')}:b
}
const save=()=>{write('opt',opt);write(slot(),book)}
function preserve(){
 if(p.win||!['play','pause','settings','keys'].includes(panel)||p.t===0)return
 let data={slalom:true,p:savePoint(p),trace:pack(trace),ticks}
 if(mode==='daily')write('daily',{day:p.route.seed,slot:slot(),data})
 else write('resume'+slot(),data)
}
// Only reduce overlay pixels under sustained frame pressure. Never resize the 3D view in flight.
let stressed=0,samples=0,overlay=1
function adaptOverlay(elapsed){
 if(overlay<1||innerWidth<1280||innerHeight<720)return
 samples++
 if(elapsed>.022)stressed++
 if(samples>=90){
  if(stressed>=24){
   overlay=Math.max(.6,Math.min(1,720/innerHeight))
   ui.width=Math.round(innerWidth*overlay);ui.height=Math.round(innerHeight*overlay)
  }
  stressed=samples=0
 }
}
function resize(){
 let w=innerWidth,h=innerHeight,s=[.6,.8,1][opt.quality]
 stressed=samples=0;overlay=1;ui.width=w;ui.height=h;v.resize(w,h,s)
 world.style.filter=opt.contrast?'contrast(1.18) saturate(.35)':'none'
}
onresize=resize;resize()
const button=(txt,fn,css='',disabled=false)=>{
 let idx=buttons.push(fn)-1
 return '<button class="'+css+'" data-n="'+idx+'" '+(disabled?'disabled':'')+'>'+txt+'</button>'
}
const main=(t,f)=>button(t,f,'main'),foot=(...items)=>'<footer>'+items.join('')+'</footer>'
const info=t=>'<p>'+t+'</p>',sub=t=>'<small>'+t+'</small>'
function pageUI(name,heading,build,ret,cls=''){
 ctx.clearRect(0,0,ui.width,ui.height);panel=name;back=ret;buttons=[];touch.hidden=true;menu.hidden=false;menu.className=cls;document.body.className=opt.en?'en':''
 document.documentElement.lang=opt.en?'en':'zh'
 document.title=T('凌霄','Skycord')
 menu.innerHTML=(heading?'<h2>'+heading+'</h2>':'')+build()+(ret?foot(button(T('返回','Back'),ret)):'')+(storageFail?info(T('存储已满或被禁用，无法保存','Storage full or disabled')):'')
 menu.scrollTop=0;focus=0;select(0)
}
function select(change){
 const list=[...menu.querySelectorAll('button:not(:disabled)')]
 if(!list.length)return
 focus=(focus+change+list.length)%list.length
 for(let el of list)el.classList.remove('focus')
 list[focus].classList.add('focus');list[focus].scrollIntoView({block:'nearest'})
}
function audio(){if(!mute)sound.start(opt.volume)}
menu.onclick=e=>{
 const el=e.target.closest('button');if(!el||el.disabled)return
 audio();sound.fx('menu');buttons[el.dataset.n]?.()
}
function home(){
 const r=read('resume'+slot()),today=read('daily'),todayDone=today?.day===day()&&!today.data
 p=state(route(0));ready=false;mode='story';key={};held={}
 pageUI('home','',()=>'<div class="banner"><h1>'+T('凌霄','Skycord')+'</h1></div><nav>'+
 button(r?T('续飞','Resume'):book.open>=60?T('重访云城','Revisit'):book.open?T('下一封','Next letter'):T('启程','Depart'),()=>r?resume(r):brief(Math.min(book.open,59),'story'))+
 sub(title(r?.p.id??Math.min(59,book.open)))+
 button(T('驿路与挑战','Routes & challenges'),()=>mapScreen(Math.min(9,Math.floor(book.open/6))))+
 button(todayDone?T('今日日签已投','Daily delivered'):T('每日一局','Daily flight'),daily,'',todayDone)+
 button(T('印记','Stamps')+'　'+book.badges.length+'/'+badges(T).length,wall)+
 button(T('存档','Save')+'　'+(slot()+1),slots)+button(T('设置','Options'),()=>settings(home))+
 button(T('制作名单','Credits'),credits)+'</nav>',null,'home')
}
function daily(){
 const date=day(),d=read('daily')
 if(d?.day===date&&d.data){
  opt.slot=d.slot;book=loadBook(slot());save();resume(d.data)
 }else if(d?.day!==date)brief(dailyID(date),'daily',date)
}
function slots(){
 pageUI('slots',T('驿簿','Saves'),()=>'<div class="stack">'+[0,1,2].map(i=>{
  let b=loadBook(i),a=read('resume'+i)
  return button((i===slot()?'◆ ':'')+T('存档 ','Slot ')+(i+1)+sub((a?byId(a.p.id)[1]+'  ':'')+b.open+'/60'),()=>{opt.slot=i;book=b;save();home()})
 }).join('')+'</div>',home)
}
function wardrobe(){
 const dyes=fabrics(T)
 pageUI('dyes',T('行衣','Cloaks'),()=>info(T('每完成一座城区可得一种新染色。','Finish a district to earn its dye.'))+
 '<div class="grid">'+dyes.map((d,i)=>button((i===(book.dye||0)?'◆ ':'')+d+sub(i?say(i-1,0):''),()=>{
  if(canWear(book,i)){book.dye=i;save();wardrobe()}
 },'',!canWear(book,i))).join('')+'</div>',wall)
}
function wall(){
 pageUI('wall',T('驿使印记','Stamps'),()=>button(T('更换行衣','Change cloak')+'　'+fabrics(T)[book.dye||0],wardrobe,'main')+info(book.badges.length+' / '+badges(T).length)+'<div class="grid">'+badges(T).map(([a,e],i)=>'<p style="opacity:'+(book.badges.includes(i)?1:.55)+'">'+(book.badges.includes(i)?'◆ ':'◇ ')+a+'　'+sub(e)+'</p>').join('')+'</div>',home,'wall')
}
function credits(){
 pageUI('credits',T('制作名单','Credits'),()=>info(T('凌霄　原创三维飞索游戏','Skycord　An original grappling game'))+info(T('策划、程序、绘景、作曲　Codex','Design, code, art & music　Codex'))+info('Three.js　/　Poly Haven')+info(T('马善政毛笔楷书　霞鹜文楷','Ma Shan Zheng / LXGW WenKai'))+info(T('献给每一个曾想从屋顶起飞的人。','For anyone who has dreamt of flight.')),home)
}
function mapScreen(z){
 page=z;p=state(route(z*6));let unlocked=Math.floor(book.open/6)
 pageUI('map',say(z,0),()=>info(say(z,2))+
 '<div class="row">'+districts.map((r,i)=>button((i===z?'◆':'')+(i+1),()=>mapScreen(i),'',i>unlocked)).join('')+'</div>'+
 '<div class="stack">'+Array.from({length:6},(_,j)=>{
 let i=z*6+j,a=book.clears[i]
 return button((i<book.open?'◆ ':'◇ ')+byId(i)[1]+sub(a?(a.gold?'★ ':'')+(a.duel?'♢ ':'')+(book.clears['t'+i]?'▲ ':'')+(a.time?clock(a.time):''):i>book.open?T('未通','Locked'):''),
 ()=>choices(i),'',i>book.open)
 }).join('')+'</div>'+info(T('★ 计分达标　♢ 胜影　▲ 试炼','★ Score　♢ Ghost beaten　▲ Trial')),home)
}
function choices(i){
 let a=book.clears[i],z=Math.floor(i/6)
 pageUI('mode',byId(i)[1],()=>info(a?.time?clock(a.time)+'   /   '+a.score+T(' 分',' pts'):say(z,2))+'<div class="stack">'+
 button(T('送信','Story'),()=>brief(i,'story'))+
 button(T('计分挑战','Score contract'),()=>brief(i,'score'))+
 button(T('竞逐最快影子','Race best ghost'),()=>brief(i,'race'),'',!a?.time||!read('g'+slot()+'.'+i))+
 button(T('风暴试炼','Storm trial'),()=>brief(i,'trial'),'',i>=book.open)+'</div>',()=>mapScreen(z))
}
const modeName=m=>({story:T('送信','Story'),trial:T('风暴试炼','Storm trial'),score:T('计分挑战','Score contract'),daily:T('每日一局','Daily flight'),race:T('竞影','Ghost race')})[m]
function brief(i,m,seed=0){
 id=i;mode=m;let r=route(i,m,seed),z=r.z,c=contract(r);p=state(r)
 let extra={score:T('至少 '+c.goal+' 分，收 '+c.min+' 盏侧灯。','Earn '+c.goal+' points and '+c.min+' side lights.'),race:T('赶在最快影子前抵达 ','Beat your ghost at ')+clock(book.clears[i]?.time||0),daily:T('每日一条新线，三档共用一次，可断点续飞。','One route per day across all saves. Resumable.'),trial:T('加长变线，歇脚檐更少，门更窄。','Longer remix. Fewer roofs, tighter gates.'),story:say(z,4)}[m]
 pageUI('brief',byId(i)[1],()=>info(modeName(m)+'　'+say(z,0)+'　'+r.end+' m')+info(extra)+info(say(z,2))+
 (r.nodes.some(n=>n.drift)?info(T((r.nodes.some(n=>n.chute)?'橙圈俯冲，青圈展衣。':'松索展衣穿青圈。')+'松开加劲转得更急。金心加 300 分，穿云可救场。',(r.nodes.some(n=>n.chute)?'Dive through amber, glide through teal. ':'Glide through teal rings. ')+'Ease off push to turn. Gold cores pay 300. Burst to escape.')):'')+
 (z===2?info(T('每组六灯，首次金弧收青灯多两秒。急潮时可穿云抢时间。','Earn 2 seconds on your first teal gold per six lights. Burst to beat high tide.')):'')+
 (r.nodes.some(n=>n.gale)?info(T('金翼风门验速度。连放金弧，超过 35 可蹬索、借青灯、上行轮或穿云。','Wing gates test speed. Chain gold. Above 35 m/s kick, use teal, rise or burst.')):'')+
 (r.nodes.some(n=>n.snow)?info(T('雪墙前俯冲，或从青圈一侧绕行借风。','Dive before snow walls, or ride the wind through the teal side.')):'')+
 (r.nodes.some(n=>n.leap)?info(T('长峡处要金弧松手，错过就展衣。','At a gulf, release on gold or open your cloak.')):'')+
 (r.nodes.some(n=>n.lock)?info(T('红索后有青圈。绕过去，或蓄三羽穿云破索得 500 分。','Take the teal ring or burst through red cords for 500 points.')):'')+
 info(T('按住拉索，金弧时放手。左右摆入朱门。','Hold to cast. Release on gold. Steer through red gates.'))+
 foot(main(T('起飞','Launch'),()=>begin()),button(T('身法','Controls'),()=>guide(()=>brief(i,m,seed)))),
 ()=>m==='daily'?home():choices(i))
}
function guide(ret){
 let b=binds()
 pageUI('guide',T('身法','Controls'),()=>info(T('左键或 '+b.hook+'　按住拉索，过灯松手。右键或 '+b.glide+'　展衣缓降。','LMB or '+b.hook+' holds the line. Release on gold. RMB or '+b.glide+' glides.'))+
 info(T('方向左右横摆，'+b.dive+' 俯冲，'+b.push+' 加劲。三次金弧蓄满，离索按 '+b.dash+' 穿云。','Steer left/right. '+b.dive+' dives, '+b.push+' accelerates. Collect three gold releases then '+b.dash+' to burst while free.'))+
 info(T('蹬索　松开 '+b.push+' 至少 0.35 秒，在普通灯金弧放手时重新按下，提至至少 40 m/s。过翼圈松开加劲更易急转。','Kick　Rest '+b.push+' for 0.35 s and press it on gold release at a main lamp for 40 m/s or more. Ease off push for tight turns in rings.'))+
 info(T('向青灯摆动再拉索，金弧收灯。过门 50 分，首次收侧灯 350 分，金弧 100 × 连段（最高八倍）。失足回檐，分数回滚。','Lean toward a side lamp and release on gold. Gates pay 50, new side lamps 350, gold 100 × chain (max 8). Falls rewind points.'))+
 info(T('手柄　左摇杆横摆　RT 索　LT 翼　X 潜　Y 冲　RB 加劲　Start 暂停　A 确认　B 返回','Pad　Stick to steer　RT hook　LT glide　X dive　Y burst　RB push　Start pause　A accept　B back')),ret)
}
function settings(ret){
 const adjust=(k,values,name,labels=values)=>button(name+sub(labels[values.indexOf(opt[k])]),()=>{
  opt[k]=values[(values.indexOf(opt[k])+1)%values.length];save();resize();settings(ret)
 })
 const toggle=(k,t)=>adjust(k,[false,true],t,[T('关','Off'),T('开','On')])
 pageUI('settings',T('设置','Options'),()=>'<div class="grid">'+
 adjust('quality',[0,1,2],T('画质','Quality'),[T('轻','Low'),T('中','Mid'),T('高','High')])+
 adjust('volume',[0,.2,.4,.6,.8,1],T('音量','Volume'),['0%','20%','40%','60%','80%','100%'])+
 adjust('font',[1,1.25,1.5],T('字幕','Captions'),['100%','125%','150%'])+
 adjust('en',[false,true],'Language',['中文','English'])+
 toggle('calm',T('减晕','Reduce motion'))+toggle('contrast',T('色弱高对比','High contrast'))+
 button(T('键位','Rebind'),()=>keysPanel(()=>settings(ret)))+button(T('身法','Controls'),()=>guide(()=>settings(ret)))+'</div>',ret)
}
function keysPanel(ret){
 pageUI('keys',T('键位','Rebind'),()=>'<div class="grid">'+Object.keys(defaults).map((k,i)=>button(T(['拉索','展衣','俯冲','加劲','向左','向右','穿云','回檐'][i],k)+sub(keyName(k)),()=>{
  selecting=code=>{let old=Object.keys(defaults).find(a=>opt.keys[a]===code);if(old)opt.keys[old]=opt.keys[k];opt.keys[k]=code;save();keysPanel(ret)}
  pageUI('listen',T('按下新键','Press a key'),()=>'',()=>{selecting=null;keysPanel(ret)})
 })).join('')+'</div>'+button(T('恢复默认','Defaults'),()=>{opt.keys={...defaults};save();keysPanel(ret)}),ret)
}
function begin(){
 p=state(p.route);trace=[];ticks=0;ready=false
 if(mode==='daily')write('daily',{day:p.route.seed,slot:slot(),data:{slalom:true,p:savePoint(p),trace:'',ticks}})
 else write('resume'+slot(),null)
 play()
}
function resume(data){
 if(!data.slalom){
  const {id,mode,seed}=data.p
  return brief(id,mode==='race'?'story':mode,seed)
 }
 p=restore(data.p);if(!p.anchor)p.hold=false;ticks=data.ticks;trace=unpack(data.trace);mode=p.route.mode;id=p.route.id;ready=false
 play()
}
function play(){
 if(!p.anchor)p.hold=false
 ghost=mode==='race'?unpack(read('g'+slot()+'.'+id,'')):[]
 key={};held={};touchUI();panel='play';menu.hidden=true;rem=0;toast='';until=0
}
function pause(){
 if(panel!=='play')return
 preserve();ready=false
 pageUI('pause',T('歇脚','Paused'),()=>info(title(id)+'　'+clock(p.t))+
 '<div class="stack">'+button(T('继续','Resume'),play)+
 button(T('就近回檐','Return to roof'),()=>{play();ready=true;advance({reset:true})})+
 (mode==='daily'?'':button(T('重新起飞','Restart'),begin))+
 button(T('设置','Options'),()=>settings(pauseMenu))+
 button(T('保存并回标题','Save & quit'),home)+'</div>',play)
}
function pauseMenu(){panel='play';pause()}
function finish(){
 const before=book.open
 finished=settle(book,p,T)
 if(!finished)return
 if(mode==='daily')write('daily',{day:p.route.seed,slot:slot()})
 else write('resume'+slot(),null)
 if(finished.update&&mode!=='trial')write('g'+slot()+'.'+id,pack(trace))
 save()
 let ending=id===59&&mode==='story'
 pageUI('finish',ending?T('天光重连','Daybreak'):finished.pass?T('信已送达','Delivered'):T('差一步','Try again'),()=>
 info(title(id)+'　'+modeName(mode))+
 (before!==book.open&&book.open%6===0?info(T('获得新行衣　','New cloak　')+fabrics(T)[book.open/6]+T('　可在印记中换装','　Equip in Stamps')):'')+
 (ending?info(T('火种落下，云下也亮起一万扇窗。两城之间，第一条不必割断的索，终于系好了。','A thousand windows kindle below. The two cities share a cord no one needs to cut.')):'')+
 info(clock(p.t)+'　'+p.score+T(' 分　最高连段 ',' pts　Best chain ')+p.best+'　'+T('失足 ','Falls ')+p.falls)+
 info(T('侧灯 ','Side lights ')+p.stars+'　'+(finished.update?T('最快纪录','Best time'):'')+'　'+finished.earned.join(' / '))+
 foot(mode==='story'&&id<59?main(T('下一封','Next letter'),()=>brief(id+1,'story')):'',mode!=='daily'?button(T('再飞一次','Retry'),begin):'',mode!=='daily'?button(T('驿路','Routes'),()=>mapScreen(p.route.z)):'',button(T('标题','Title'),home)),null)
}
function touchUI(){
 touch.hidden=!coarse
 touch.innerHTML=['left','right','push','dash','dive','glide','hook','pause'].map((k,i)=>'<button data-action="'+k+'" style="'+(i<3?'left:'+([1,17,9][i])+'vw;':'right:'+([0,0,0,16,32,16,1,1][i])+'vw;')+([2,3].includes(i)?'bottom:22vh':'')+'">'+T(['◁','▷','劲','冲','潜','翼','索','Ⅱ'][i],['◁','▷','Push','Burst','Dive','Glide','Hook','Ⅱ'][i])+'</button>').join('')
}
function pointer(e,down){
 if(panel!=='play')return
 let k=e.target.dataset.action
 if(!k)return
 if(down)e.target.setPointerCapture(e.pointerId)
 if(k==='pause'){pause();return}
 held[k]=down;audio()
}
touch.onpointerdown=ui.onpointerdown=e=>pointer(e,true)
touch.onpointerup=ui.onpointerup=touch.onpointercancel=ui.onpointercancel=e=>pointer(e,false)
// Pointer events only report the first press and final release of a mouse chord.
ui.onmousedown=e=>{
 if(panel!=='play')return
 if(e.button===0)held.hook=true
 if(e.button===2)held.glide=true
 audio()
}
window.addEventListener('mouseup',e=>{
 if(e.button===0)held.hook=false
 if(e.button===2)held.glide=false
})
oncontextmenu=e=>e.preventDefault()
function menuKey(code){
 if(code==='Escape'){back?.();return}
 if(selecting){let fn=selecting;selecting=null;fn(code);return}
 if(['ArrowUp','ArrowLeft'].includes(code))select(-1)
 if(['ArrowDown','ArrowRight'].includes(code))select(1)
 if(code==='Enter'||code==='Space')menu.querySelector('.focus')?.click()
}
onkeydown=e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.repeat)return
 e.preventDefault();pad=false;audio()
 if(panel!=='play')return menuKey(e.code)
 if(e.code==='Escape')pause()
 else key[e.code]=true
}
onkeyup=e=>key[e.code]=false
onblur=()=>{if(!qa)pause()}
onpagehide=()=>{if(panel==='play')preserve()}
function controls(){
 const a=navigator.getGamepads?.()[0],b=i=>!!a?.buttons[i]?.pressed
 if(a){
  for(let i of [0,1,9,12,13,14,15])if(b(i)&&!prev[i]){
   pad=true;audio()
   if(panel==='play'){if(i===9)pause()}
   else menuKey(({0:'Enter',1:'Escape',9:'Escape',12:'ArrowUp',13:'ArrowDown',14:'ArrowLeft',15:'ArrowRight'})[i])
  }
  prev=a.buttons.map(o=>o.pressed);axis=Math.abs(a.axes[0])>.14?a.axes[0]:0
  if(axis||b(7))pad=true
 }else axis=0
 const down=k=>!!(key[opt.keys[k]]||held[k])
 return {dir:clamp(axis+down('right')-down('left'),-1,1),hook:down('hook')||b(7),glide:down('glide')||b(6),dive:down('dive')||b(2),push:down('push')||b(5),dash:down('dash')||b(3),reset:down('reset')||b(4)}
}
function failMsg(){
 return T(({diveRing:'按住俯冲穿橙圈',hoop:'展衣横摆穿青圈',gale:'风门失速，借风或穿云',gap:'长峡须金弧松手或展衣',snow:'俯冲避雪或绕青圈',cord:'红索挡路，走青圈或穿云',drop:'落空，展衣缓降',gate:'偏离朱门',span:'松索后俯冲踩板',zap:'提前松开雷灯',watch:'走白灯一侧',kite:'过灯时按住展衣',tower:'提前下潜',seal:'金弧不足',race:'追灯超时',reset:'回檐'})[p.reason],({diveRing:'Dive through amber rings',hoop:'Glide and steer through the ring',gale:'Too slow. Ride a gust or burst',gap:'Release on gold or glide',snow:'Dive or take the teal opening',cord:'Take the teal ring or burst',drop:'Glide to slow falls',gate:'Missed gate',span:'Dive after release',zap:'Release earlier',watch:'Follow white',kite:'Hold glide at the kite',tower:'Dive earlier',seal:'More gold needed',race:'Out of time',reset:'Return'})[p.reason])
}
function advance(k,silent=false){
 if(panel!=='play')return
 if(!ready&&!k.hook&&!k.push&&!k.glide&&!k.dive&&!k.dir)return
 ready=true
 if(ticks%12===0&&trace.length<18000)trace.push([p.x,p.y,p.s])
 ticks++
 step(p,k)
 for(let e of p.events){
  if(!silent)sound.fx(e,p)
  if(e==='save'&&!silent)preserve()
  if(e==='bullseye'||e==='chime'||e==='break'||e==='dash'||e==='kick'||e==='under'||e==='seal'){toast=({bullseye:T('金心 +300','Bullseye +300'),chime:T('续灯 +2 秒','Teal +2 s'),break:T('破索 +500','Cord +500'),dash:T('穿云','Cloud burst'),kick:T('踏桥飞跃','Rebound'),under:T('乘风回升','Updraft'),seal:T('点灯','Lit')})[e];until=p.t+.65}
  if(e==='win'&&!silent)finish()
 }
 p.events.length=0
}
function draw(dt,k={}){
 const playing=panel==='play',intro=['home','slots','credits','brief','map','mode','wall','dyes'].includes(panel)
 if(intro)p.t=performance.now()*.001%1000
 let copy=playing?at(ghost,p.t):null
 const cam=v.draw(p,dt,{...opt,dye:book.dye||0,dir:k.dir},intro,copy)
 ctx.clearRect(0,0,ui.width,ui.height)
 if(playing){
  if(!params.has('manual'))adaptOverlay(dt)
  let b=binds(),extra='',r=p.route
  if(mode==='score'){let c=contract(r);extra=p.score+'/'+c.goal+'   '+T('侧灯 ','Lamps ')+p.stars+'/'+c.min}
  if(mode==='race')extra=copy?(p.s>copy.s?'+':'')+Math.round(p.s-copy.s)+' m':T('影子已到','Ghost finished')
  let hint=ready?cue(p,T,b):p.anchor?T('重新按住拉索继续','Hold hook to resume'):T('按住 '+b.hook+' 拉索起飞','Hold '+b.hook+' to cast')
  hud(ctx,p,cam,{...opt,touch:coarse,extra,name:title(id),failure:failMsg(),burst:b.dash+' '+T('穿云','Burst')},T,hint,p.t<until?toast:'')
 }
 return cam
}
function loop(t){
 let elapsed=Math.min(.066,(t-last)/1000||dt);last=t
 const k=controls()
 if(panel==='play'){
  rem+=elapsed
  while(rem>=dt&&panel==='play'){advance(k);rem-=dt}
 }
 if(panel==='play'||frame++%3===0)draw(elapsed,k)
 sound.tick(panel==='play'?p.route.z:10,panel==='play'?p.v:0,volume())
}
// 这台机器第一次打开:趁加载条还在,量画一帧要多久(等显卡画完)。跟不上 60 帧就先用低一档画质;以后玩家在设置里怎么选就怎么用,飞行中从不改分辨率
async function tune(){
 if(opt.tuned||coarse||qa&&!params.has('tune'))return
 const log=[];for(let i=0;i<6;i++)draw(1/60);await v.flush()
 for(;;opt.quality--,resize()){
  const a=[];for(let i=0;i<13;i++){const t=performance.now();draw(1/60);await v.flush();a.push(performance.now()-t)}
  a.sort((x,y)=>x-y);log.push([opt.quality,a[6]]);if(a[6]<14.5||!opt.quality)break
 }
 opt.tuned=true;write('opt',opt);return log
}
const tuned=await tune()
home();draw(1/60)
if(qa)window.lab={get p(){return p},get panel(){return panel},get book(){return book},get opt(){return opt},get render(){return v.renderer},view:v,tuned,draw,adaptOverlay,advance,controls,loop,home,brief,begin,play,pause,resize,menuKey,
 load(i,m='story',s=0){id=i;mode=m;p=state(route(i,m,s));ticks=0;trace=[];ready=true;play()},
 render(k,elapsed=1/30){draw(elapsed,k);return world}}
if(!params.has('manual'))v.renderer.setAnimationLoop(loop)
