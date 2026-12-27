import {skies,weather} from './sky.js'
let constellation=0
import {setup} from './view.js'
import {overlay} from './hud.js'
import {tick,start,opening,need,bot,names,labels} from './game.js'
import {renown,glazes,blank,finish,today,daily,awards,schemes,tips,lores,route,relics,nextRun,playback} from './book.js'
import {audio,fx,music} from './sound.js'
const q=new URLSearchParams(location.search),muted=q.has('mute'),touchMode=matchMedia('(pointer: coarse)').matches,mobile=touchMode||innerWidth<800
const key='jade-3',get=(k,d)=>{try{return JSON.parse(localStorage.getItem(key+k))??d}catch{return d}}
const defaults=['KeyA','KeyD','Space','KeyQ','KeyE','KeyW']
let opt=get('opt',{en:0,vol:60,quality:1,size:1,color:false,reduce:false,keys:[...defaults],slot:1})
if(!get('opt'))opt.en=+!!window.startEnglish
let p=get(opt.slot,blank()),en=opt.en,level=0,mode=0,s=start(),screen='title',parent='title',page=0,selected=-1
let mask=0,pointer=0,pad=0,padUI=0,waiting=-1,ptr=new Map(),actions=[],nav=-1,tape,ghost,auto=false,manual=q.has('manual'),last=0,acc=0,failSave=false,recording=false
// Newcomer flow. show: the fox waking (sim paused), held: waiting for the first flip.
let show0=0,ease=0,held=0,want=0,force=0,forceT=0,tap=0,hand=touchMode?'touch':'key',born=0
let view=await setup(world,q.has('gl')),ui=overlay(hud)
await document.fonts.load('48px Brush')
const F=(a,b)=>en?b:a,enterSound=()=>{if(!muted)audio(opt.vol)}
const code=c=>c==='Space'?F('空格','Space'):c.replace('Key','').replace('Arrow','')
function save(){
 try{localStorage.setItem(key+'opt',JSON.stringify(opt));localStorage.setItem(key+opt.slot,JSON.stringify(p))}
 catch{failSave=true}
}
function remember(){
 if(!s.end&&screen==='play'&&mode!==7){p.save={state:s,mode};save()}
}
function B(label,action,cls='',disabled=false){
 let n=actions.push(action)-1
 return '<button data-n="'+n+'" class="'+cls+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
}
let main=(label,action,disabled)=>B(label,action,'primary',disabled),row=t=>'<div class="row">'+t+'</div>',text=t=>'<p>'+t+'</p>',head=t=>'<h2>'+t+'</h2>',label=t=>'<small>'+t+'</small>'
function clear(){mask=pointer=pad=0;ptr.clear()}
function show(where,content,narrow=false){
 screen=where;clear();nav=-1
 menu.className=where==='title'?'home':''
 menu.innerHTML='<section class="'+(narrow?'narrow':'')+'">'+content+(failSave?text(F('存档空间不足','Storage unavailable')):'')+'</section>'
 touch.innerHTML=''
}
function init(){actions=[];waiting=-1;en=opt.en;document.documentElement.lang=en?'en':'zh';menu.style.setProperty('--size',opt.size)}
function back(f=home){return B(F('返回','Back'),f)}
function home(){
 init();s=start(level);mode=0
 let c=label(F('十 方 异 兽   ·   山 海 纪','THE TEN LANDS'))+(en?'<h1 class="latin">JADE<br>ORRERY</h1>':'<h1>山海弹珠</h1>')+label(F('T H E　 J A D E　 O R R E R Y','A  PINBALL  ODYSSEY'))+'<hr>'
 c+='<div class="stack">'
 if(p.save)c+=main(F('续玩 · ','Resume · ')+names[p.save.state.level][en],resume)
 c+=(p.save?B:main)(F('踏入山海','Begin journey'),()=>{mode=0;level=index();intro()})
 c+=B(F('十域选台 · 挑战','Tables & challenges'),map)
 c+=B(labels[3][en]+'   '+(p.day===today()?'✓':names[daily()][en]),()=>{mode=3;level=daily();intro()},'',p.day===today())
 c+='</div>'+row(B(F('藏印','Seals'),collection)+B(F('存档 ','Slot ')+opt.slot,slots)+B(F('设置','Settings'),()=>settings('title')))
 c+=row(B(F('制作','Credits'),credits)+B(en?'中文':'EN',()=>{opt.en=1-en;save();home()}))
 show('title',c)
}
function index(){let i=names.findIndex((_,i)=>!p.wins[i+'/0']);return i<0?0:i}
function map(){
 init();if(mode===3)mode=0;if(s.level!==level)s=start(level)
 let locked=[2,7].includes(mode)&&!p.ghost[level]
 const stars=i=>Object.keys(p.wins).filter(k=>k.startsWith(i+'/9/')).length
 let c=head(F('十方山海志','Atlas'))+row([0,1,2,4,5,6,7,8,9].map(i=>B(labels[i][en],()=>{mode=i;map()},i===mode?'active':'')).join(''))
 c+=label(schemes[mode][en])
 c+='<div class="grid">'+names.map((a,i)=>B(label(String(i+1).padStart(2,0)+' '+(mode===9?stars(i)+'/24':p.wins[i+'/'+(mode===7?0:mode)]?'◆':'◇'))+a[en]+label(a[2+en]),()=>{level=i;map()},i===level?'active':'')).join('')+'</div>'
 c+=text(names[level][4+en]+'　'+(mode===9?stars(level)+' / 24':F('最佳 ','Best ')+(p.high[level+'/'+(mode===7?0:mode)]||'—')))
 if(locked)c+=label(F('先在山海纪收下本台拓印','Win Journey on this table to record a ghost.'))
 c+=row(back()+main(mode===9?F('点星','Choose sky'):F('入卷','Enter'),mode===9?skyMenu:intro,locked))
 show('map',c)
}
function intro(){
 init();if(s.level!==level)s=start(level)
 let c=label(labels[mode][en]+'    /    '+String(level+1).padStart(2,0))+head(names[level][en]+' · '+names[level][2+en])
 c+=text(lores[level][en])+'<hr>'+text(tips[level][en])+(mode===9?text(skyDesc()):label(schemes[mode][en]))
 if(p.save&&mode!==7)c+=text(F('开新局将替换当前断点','A new game replaces this slot’s checkpoint.'))
 c+=row(back(mode===3?home:map)+main(mode===7?F('播放','Play'):F('开局','Launch'),launch,mode===3&&p.day===today()))
 c+=B(F('怎么玩','Controls'),()=>help(intro))
 show('intro',c,true)
}
function launch(){
 if(mode===3){if(p.day===today())return home();p.day=today()}
 tape=p.ghost[level]
 let seed=[2,7].includes(mode)?tape.seed:mode===3?today():Math.floor(Math.random()*4294967295)
 const taped=[2,7].includes(mode)&&tape.first
 s=mode===7&&taped?opening():start(level,mode===7?0:mode,seed,constellation);ghost=mode===2?(taped?opening():start(level,0,seed)):null
 if(mode===0&&!level&&!p.trained)return debut()
 if(mode!==7){p.save=null;save()}
 play()
}
// First visit: no menu. The ball is already on the plunger and any press fires it.
function debut(){
 level=mode=0;s=opening();ghost=null;p.simple=true;show0=ease=held=want=forceT=tap=0;born=performance.now()
 play()
}
function newcomer(){
 let fresh=a=>!a||!a.trained&&!a.feats?.length&&!Object.keys(a.wins||{}).length&&(!a.save||a.save.state?.first&&!a.save.state.stage)
 try{if(Object.keys(localStorage).some(k=>/^jade-[12]/.test(k)))return false}catch{}
 return [1,2,3].every(i=>fresh(get(i,null)))
}
function resume(){
 if(!p.save)return
 let r=p.save;s=r.state;mode=r.mode;level=s.level;constellation=s.sky||0;tape=p.ghost[level];ghost=null
 if(mode===2){ghost=tape.first?opening():start(level,0,tape.seed);while(!ghost.end&&ghost.t<s.t)playback(tape,ghost)}
 if(s.end==='win'&&mode===8)return branch()
 play()
}
function help(f){
 init()
 show('help',head(F('操盘','Controls'))+text(F('决战等红环唤灵破防，定击破两印。两次推进间前四次普通碰撞计分，150 秒内每省整秒奖千分。','Counter at red. Skill hits break two seals. First four rebounds per goal score. Save full seconds under 150s for 1,000 each.'))+text(F('按住蓄力，松开发球。长按接球，松开再击。双箭标出目标。开球五秒内掉珠免扣。','Hold and release to launch. Cradle, release and strike. Aim at the arrows. 5s launch save.'))+text(F('长按接稳出现金环，松开再击，出手后 1.5 秒内撞靶奖 3000 分，悬赏奖 12000。','Trap until the gold ring. Release, flip and hit a target in 1.5s for 3,000 or 12,000 in Bounty.'))+(touchMode?text(F('点左半边、右半边屏幕（或左板、右板）打球，两边可以一起按。推台太快会锁板。','Tap the left or right half (or the flipper buttons). Both at once works. Too much nudging locks flippers.')):text(keylabels().map((a,i)=>a+' '+code(opt.keys[i])).join(' · '))+text(F('鼠标左右键挡板，中键唤灵。推台太快会锁板。','Mouse L/R flip, middle spirit. Excess nudging locks flippers.'))+text(F('手柄 LB/RB 挡板 · A 发球 · X 唤灵 · LT/RT 推台 · Start 暂停','Pad LB/RB flip · A launch · X spirit · LT/RT nudge · Start pause')))+back(f),true)
}
function play(){
 init();lead=0;screen='play';menu.className='';menu.innerHTML='';clear();last=performance.now();acc=0;touchUI();remember()
}
let lead=0
// How close the last attempt came, in hits.
function shortBy(){
 let n=need(s)-s.progress,part=(s.hunt?4:s.stage+1)
 if(s.hunt)return F('只差 '+n+' 下就收服'+names[level][2],n===1?'One hit from taming it':n+' hits from taming it')
 return F('闯到第 '+part+' 阵，共四阵。这一阵'+(n<3?'只差 ':'还差 ')+n+' 下','Round '+part+' of 4, '+(n===1?'one hit short':n+' hits to go'))
}
function advice(){
 return s.hunt?F('红环出现时唤灵反击。撞兽身后挥板回击，定击可破两印。','Counter with Spirit at red. Hit the beast and flip again. A skill hit breaks two seals.'):tips[level][en]
}
function pause(){
 if(screen!=='play')return
 remember();init()
 let c=head(F('歇息','Paused'))+text(advice())+(mode===9?text(skyDesc()):'')+row(main(F('继续','Resume'),play))
 c+=row(B(F('操盘','Controls'),()=>help(pausePanel))+B(F('设置','Settings'),()=>settings('pause'))+B(F('回标题','Title'),home))
 show('pause',c,true)
}
function pausePanel(){screen='play';pause()}
function end(){
 show0=0;init();let w=s.end==='win'
 if(mode===7){return show('result',head(F('回响终了','Replay complete'))+text(s.score)+back(map),true)}
 let got=finish(p,s);selected=-1
 if(mode===8&&w&&s.path.length<9){p.save={state:s,mode};save();return branch()}
 p.trained=true;if(w&&!level)p.simple=false
 save();lead=performance.now()+450
 let outcome=!w?({heat:F('山火燎原','Forest burned'),axe:F('城防已破','Wall fell'),time:F('时辰已到','Time expired')}[s.reason]||F('玉珠散尽','Out of balls')):mode===2?(s.score>tape.score?F('胜过影子','Ghost beaten'):F('未超越影子','Ghost holds')):F('封印已成','Seal restored')
 let c=label(names[level][2+en]+'  ·  '+labels[mode][en])+head(outcome)
 c+='<span class="stamp">'+(en?'✦':'狐龟夔日山龙焰海战夜'[level])+'</span>'+head(s.score)
 c+=text((mode===2?F('影子 ','Ghost ')+tape.score+' · ':'')+Math.floor(s.t/240)+'s　'+F('最高连击 ','Peak chain ')+(s.maxCombo||0)+'　'+F('定击 ','Skill ')+(s.tricks||0)+'　'+F('余珠 ','Balls ')+s.left)
 if(s.hunt)c+=label(F('反击 ','Counters ')+s.parries+' / '+(s.parries+s.misses)+(w?F('　速胜 +','  Speed +')+s.rush:''))
 if(got.length)c+=label(got.map(n=>awards(en)[n]).join('  /  '))
 if(w){let a=glazes.find(e=>e[2]>renown(p));if(a)c+=text(F('下一釉彩 · ','Next glaze · ')+a[en]+'　'+renown(p)+' / '+a[2])}
 if(w&&mode===0&&level===9)c+=text(p.feats.includes(39)?F('日轮浮出海面。十方有了晨昏，守夜的烛龙终于睡去。','The sun rises. Dusk returns. The sleepless dragon can rest.'):F('烛龙睁眼，十方还有未归之印。','The dragon wakes. Other seals await.'))
 if(!w)c+=text(shortBy())+label(advice())
 const onward=w&&mode===0&&level<9
 if(onward)c+=text(F('下一域 · ','Next: ')+names[level+1][en]+' · '+names[level+1][2+en])+label(lores[level+1][en])
 c+=row((mode!==3?main(onward?F('去','Go to ')+names[level+1][en]:F('再来一局','Play again'),()=>{if(onward)level++;launch()}):'')+B(mode===9?labels[9][en]:F('选台','Atlas'),mode===9?skyMenu:map)+B(F('标题','Title'),home))
 show('result',c,true)
}
function branch(){
 init()
 let c=head(F('拾取法器','Relic choice'))+label((s.path.length+1)+' / 10　◆ '+s.left+'　'+s.score)
 c+=row(relics.map((a,i)=>B(a[en],()=>{selected=i;branch()},selected===i?'active':'',i>0&&i<4&&s.relics.includes(i)||i===5&&s.left<=1)).join(''))
 c+='<hr>'+label(F('选择下一域','Choose a path'))
 for(let id of route(s))c+=row(main(names[id][en],()=>{s=nextRun(s,id,selected);selected=-1;level=id;play()},selected<0)+text(tips[id][en]))
 show('branch',c+back(),true)
}
function keylabels(){return en?['Left','Right','Launch','Nudge L','Nudge R','Spirit']:['左板','右板','发球','左推','右推','唤灵']}
function settings(from=parent){
 parent=from;init()
 let c=head(F('设置','Settings')),toggle=(a,k,items,labels)=>B(a+'　<b>'+labels[items.indexOf(opt[k])]+'</b>',()=>{opt[k]=items[(items.indexOf(opt[k])+1)%items.length];save();enterSound();settings()})
 let on=[F('关','Off'),F('开','On')]
 c+=row(toggle(F('画质','Quality'),'quality',[.65,1,1.3],[F('轻','Low'),F('高','High'),F('精','Ultra')])+toggle(F('音量','Audio'),'vol',[0,20,40,60,80,100],[0,20,40,60,80,100])+toggle(F('字号','Text'),'size',[1,1.25],['100%','125%']))
 c+=row(toggle(F('色弱标记','Contrast'),'color',[false,true],on)+toggle(F('减少晃动','Reduce shake'),'reduce',[false,true],on)+toggle('文/A','en',[0,1],['中文','English']))
 if(!touchMode)c+='<hr>'+label(F('点选后按新键','Choose then press a key'))+row(keylabels().map((a,i)=>B(a+'　<b>'+code(opt.keys[i])+'</b>',()=>{waiting=i;menu.querySelector('[data-n="'+(6+i)+'"]').textContent='…'})).join(''))
 c+=row((touchMode?'':B(F('重置键位','Reset keys'),()=>{opt.keys=[...defaults];save();settings()}))+main(F('完成','Done'),parent==='pause'?pausePanel:home))
 show('settings',c)
}
function slots(){
 init();let c=head(F('三卷存档','Local saves'))
 for(let i=1;i<4;i++){let a=get(i,blank());c+=row(B(F('卷 ','Slot ')+i+'　  ◆ '+a.feats.length+' / 42　'+(a.save?names[a.save.state.level][en]:F('无断点','No checkpoint')),()=>{opt.slot=i;p=a;save();level=index();home()},opt.slot===i?'active':''))}
 show('slots',c+back(),true)
}
function collection(){
 init();let a=awards(en)
 let c=head(F('藏印阁','Seals'))+label(p.feats.length+' / '+a.length)+'<div class="list">'+a.slice(page*15,page*15+15).map((x,i)=>p.feats.includes(page*15+i)?'<b>◆ '+x+'</b>':'<span>◇ '+x+'</span>').join('')+'</div>'
 c+=row([0,1,2].map(i=>B(i+1,()=>{page=i;collection()},i===page?'active':'')).join('')+back())
 c+='<hr>'+label(F('釉彩 · 每个成就或天象星 +1　','Glazes · +1 per seal or star　')+renown(p))
 c+=row(glazes.map(([cn,eng,n],j)=>B((j===(p.glaze||0)?'◆ ':'')+(en?eng:cn)+' '+n,()=>{p.glaze=j;save();collection()},j===(p.glaze||0)?'active':'',renown(p)<n)).join(''))
 show('collection',c)
}
function credits(){init();show('credits',head(F('制作','Credits'))+text(F('山海弹珠　十方志','The Jade Orrery'))+text(F('设计 · 造型 · 编程 · 作曲　Codex','Game · Art · Code · Sound　Codex'))+label('Three.js · MIT / Ma Shan Zheng · OFL')+row(back()),true)}
function touchUI(){
 touch.innerHTML='<button class="pause" aria-label="Pause">Ⅱ</button>'
 touch.firstChild.onclick=pause
 if(mode===7)return
 if(mobile||innerWidth/innerHeight<1.26){
  const few=s.first&&!s.stage?[0,-1,1]:s.first?[0,5,1]:null
  for(let [j,i] of (few||[0,3,5,2,4,1]).entries()){
   if(i<0)continue
   let b=document.createElement('button');b.textContent=keylabels()[i];b.dataset.bit=1<<i
   b.style.left=(few?j*33.3+.4:j*16.55+.4)+'%';b.style.width=few?'32.4%':'16.3%';touch.append(b)
  }
 }
}
function activate(target){
 let b=target.closest('button')
 if(!b||b.disabled)return
 enterSound();fx('ui');actions[+b.dataset.n]?.()
}
menu.onclick=e=>activate(e.target)
function navigate(d){
 let list=[...menu.querySelectorAll('button:not(:disabled)')]
 if(!list.length)return
 nav=nav<0?0:(nav+d+list.length)%list.length
 list.forEach((b,i)=>b.classList.toggle('nav',i===nav))
 list[nav].scrollIntoView({block:'nearest'})
}
function accept(){
 if(performance.now()<lead)return
 activate(menu.querySelector('button.nav')||menu.querySelector('.primary:not(:disabled)')||menu.querySelector('button:not(:disabled)')||menu)
}
function esc(){
 if(screen==='play')pause()
 else if(screen==='pause')play()
 else if(screen==='settings'&&parent==='pause')pausePanel()
 else if(screen==='help')menu.querySelector('button')?.click()
 else home()
}
function bit(c){let i=opt.keys.indexOf(c);return i<0?({ArrowLeft:1,ArrowRight:2}[c]||0):1<<i}
onkeydown=e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter'].includes(e.code))e.preventDefault()
 enterSound()
 if(waiting>=0){
  if(e.code!=='Escape'&&/^Key[A-Z]$|^Space$|^Digit\d$|^Arrow(Left|Right|Down|Up)$/.test(e.code)){
   let collision=opt.keys.indexOf(e.code)
   if(collision!==-1)opt.keys[collision]=opt.keys[waiting]
   opt.keys[waiting]=e.code;save()
  }
  settings();return
 }
 if(e.code==='Escape')return esc()
 if(screen==='play'){hand='key';let v=bit(e.code)||(s.first&&!s.balls.length?4:0);mask|=v;press(v)}
 else if(e.code==='Enter'||e.code==='Space')accept()
 else if(e.code.startsWith('Arrow'))navigate(['ArrowUp','ArrowLeft'].includes(e.code)?-1:1)
}
onkeyup=e=>mask&=~(bit(e.code)||4)
// Short taps must survive a paused or slowed frame.
function press(v){
 if(!s.first||!v)return
 const t=performance.now()
 if(show0){if(t-show0>700&&t-show0<2100)show0=t-2100;return}
 tap|=v
 if(held>0&&(v&want||hand!=='key'&&v&3)){force=want;forceT=44;held=-1}
}
oncontextmenu=e=>e.preventDefault()
function pointers(){pointer=[...ptr.values()].reduce((a,b)=>a|b,0)}
onpointerdown=e=>{
 if(screen!=='play'||e.target.classList.contains('pause'))return
 enterSound()
 let value=Number(e.target.dataset.bit)||(e.pointerType==='mouse'?[1,32,2][e.button]:e.clientX<innerWidth*.5?1:2)
 if(value){hand=e.pointerType==='mouse'?'mouse':'touch';press(value);e.target.setPointerCapture(e.pointerId);ptr.set(e.pointerId,value);pointers();e.target.classList.add('held')}
}
onpointerup=onpointercancel=e=>{ptr.delete(e.pointerId);pointers();e.target.classList.remove('held')}
onblur=()=>{if(!(s.first&&!s.first.t0)&&!auto&&!manual)pause();clear()}
onpagehide=remember
function controller(){
 let gp=navigator.getGamepads?.()[0];if(!gp){pad=padUI=0;return}
 let m=gp.buttons.reduce((sum,b,i)=>sum|(b.pressed?1<<i:0),0),edge=m&~padUI;padUI=m
 if(edge)enterSound()
 if(edge&512)esc()
 else if(screen==='play')pad=[4,5,0,6,7,2].reduce((a,j,i)=>a|((m>>j&1)<<i),0)
 else if(edge&1)accept()
 else if(edge&2)esc()
 else if(edge&0xf000)navigate(edge&0x5000?-1:1)
}
function advance(m){
 if(mode===7)playback(tape,s)
 else{
  tick(s,m)
  if(ghost&&!ghost.end)playback(tape,ghost)
 }
 view.effects(s);ui.events(s)
 if(!muted)for(let [k,x,y,n] of s.events)fx(k,n,s.combo)
 if(recording)for(let [k,x,y,n] of s.events)window.track.push([window.clock,k,n,s.combo])
 if(s.end&&!manual&&!auto)return end()
 if(s.events.some(e=>e[0]==='fox')){show0=performance.now();p.trained=true;save();touchUI()}
 if(!auto&&!manual&&s.t%480===0)remember()
}
// First stroke of a newcomer: time slows as the ball comes down and waits for the flip.
function pace(n){
 if(!s.first||mode===7||auto)return 1
 if(n<ease)return Math.max(.25,1-.75*(ease-n)/600)
 let b=s.balls[0];want=0
 if(s.stage||s.hits||held<0||!b||b.rail||b.vy<0||b.y<560||Math.abs(b.x)>150){if(held>0)held=0;return 1}
 want=b.x<0?1:2
 if(b.y<782)return 1-(b.y-560)/222*.72
 held||=n
 if(n-held>7000){held=-1;return 1}
 return 0
}
function draw(now){
 let wake=show0?(now-show0)/1000:-1
 view.cue={wake,swoop:s.first&&born&&screen==='play'?(now-born-(s.first.t0?-900:700))/1300:1}
 let v=view.draw(s,['title','slots','collection','credits','map','intro'].includes(screen),opt.quality,opt.reduce,now,ghost,glazes[p.glaze||0])
 ui.draw(s,v,opt,ghost,touchMode?[...keylabels(),'Ⅱ']:opt.keys.map(code),['play','pause','result'].includes(screen),!s.level&&!s.mode&&(p.simple||s.first)&&{idle:screen!=='play',hand,want,held:held>0,wake,now})
}
function frame(n){
 if(manual)return
 controller()
 if(show0&&n-show0>2800){show0=0;ease=n+600}
 acc+=show0?0:Math.min(.10,(n-last)*.001)*pace(n);last=n
 if(screen==='play'){
  while(acc>=1/240&&screen==='play'&&!s.end&&!show0){
   if(auto&&s.t%4===0)mask=bot(s)
   advance(mask|pointer|pad|tap|(forceT>0&&forceT--?force:0));tap=0;acc-=1/240
  }
 }else acc=0
 if(!muted)music(screen==='play'?s.level:10,s.stage===2&&screen==='play')
 draw(n);requestAnimationFrame(frame)
}
newcomer()&&!manual&&!q.has('auto')&&!q.has('title')?debut():home()
window.live={
 get s(){return s},get page(){return screen},get options(){return opt},get profile(){return p},get renderer(){return view.renderer.info.render},get memory(){return view.renderer.info.memory},
 load(l,m=0,seed=73,id=0){level=l;mode=m;constellation=id;s=start(l,m,seed,id);ghost=null;screen='play';menu.className='';menu.innerHTML=touch.innerHTML='';clear();return s},
 step(n=4){for(let i=0;i<n&&!s.end;i++){if(!(s.t%4))mask=bot(s);advance(mask)}},
 draw(t=s.t/240*1000){draw(t)},home,map,pause,play,debut,finish:end,launch,settings,slots,collection,credits,
 set record(v){recording=v},get mode(){return mode},
 set auto(v){auto=v},get auto(){return auto}
}
if(q.has('auto')){live.load(+q.get('l')||0);auto=true}
draw(0);requestAnimationFrame(frame)
function skyMenu(){
 init()
 let pair=constellation>=12?12:0
 let count=Object.keys(p.wins).filter(k=>k.includes('/9/')).length
 let c=head(F('天象图','Zodiac')+'　'+count+' / 240')+label(names[level][en]+' · '+schemes[9][en])
 c+=row([0,12].map(id=>B(id?F('合象 · 一珠','Dual · 1 ball'):F('单象 · 两珠','Solo · 2 balls'),()=>{constellation=id+constellation%12;skyMenu()},pair===id?'active':'')).join(''))
 c+='<div class="grid sky">'+skies.map((a,i)=>B((p.wins[level+'/9/'+(i+pair)]?'◆ ':'◇ ')+a[en],()=>{constellation=i+pair;skyMenu()},i+pair===constellation?'active':'')).join('')+'</div>'
 c+=text(skyDesc())+label(F('最佳 ','Best ')+(p.high[level+'/9/'+constellation]||'—'))+row(back(map)+main(F('入卷','Enter'),intro))
 show('sky',c)
}
function skyDesc(){return weather(constellation,level).map(i=>skies[i][en]+' · '+skies[i][2+en]).join('　/　')}
