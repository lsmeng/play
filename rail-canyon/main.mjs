import {atelier} from './art.mjs'
import {startLap,roll,strikeLap,gates} from './drive.mjs'
import {sim,tick,dt,clip,dist,rad,run} from './sim.mjs'
import {band,prepare,press,depart} from './tempo.mjs'
import {level,bench,answer,slalom,concert} from './map.mjs'
import {directional,kit,place,adjust,hint,parsePlan} from './controls.mjs'
import {cities,words,tutorial} from './words.mjs'
import {music,sound,start} from './music.mjs'
import {lacks,waiting,openSpots,looseParts,todo,bones,arm,nearest,reachOf,putBack,seat,pull,shot,sketch,inSpot,spotOf} from './first.mjs'
const TOUCH=matchMedia('(pointer:coarse)').matches // 手机:不写键盘手柄
const ui=document.querySelector('#ui'),view=await atelier(),cv=view.lens.renderer.domElement
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('hour'+k))||d}catch{return d}}
const put=(k,v)=>{try{localStorage.setItem('hour'+k,JSON.stringify(v))}catch{}}
const fresh=()=>({wins:{},stars:{},medals:{},daily:0,free:0,attempts:0,perfect:0})
const cfg=get('options',{en:+!!window.startEnglish,q:innerWidth<900?0:1,vol:4,big:0,contrast:0,calm:0,key:0,slot:0})
const slots=get('slots',[fresh(),fresh(),fresh()])
let data=slots[cfg.slot],l=level(0,0,true),b,sel=0,mode='title',overlay='',t=0,trace=[],follow=!cfg.calm
let lap,score=null,forecast
let axis={},lean=null,aim=null,padLean=null
let seek=-1,ghost=null,usedPlan=false,usedTrace=false,streak=0,grade=0
let held=false,drag,undo=[],tool='',message,book=0,chapter=0,leg=0,help=0,slow=false,tally=0,clock=0,acc=0,events=0,earned='',zoom=1,preview=false
const tx=(zh,en)=>cfg.en?en:zh
const name=k=>words[k]?.[cfg.en]||k
const title=(ch=chapter)=>cities[ch][cfg.en]
const which=()=>Math.floor(l.n/6)
const goal=()=>l.pieces[leg+1]
const rule=k=>words[k]?.[2+cfg.en]||tx('按序入座','Follow the numbers')
const ranks=()=>tx(['巡演','变奏','协奏'],['Tour','Variations','Concertos'])
const id=()=>l.book*72+l.n
const button=(a,s,cl='',tip='')=>'<button data-a="'+a+'" class="'+cl+'" data-tip="'+tip+'">'+s+'</button>'
const btn=button,main=(a,s)=>btn(a,s,'primary')
const wrap=(head,body,cl='')=>'<div class="cover center"><section class="panel '+cl+'"><h2>'+head+'</h2>'+body+'</section></div>'
const row=s=>'<div class="row">'+s+'</div>'
const back=()=>btn('back',tx('返回','Back'))
const count=o=>Object.keys(o).length
const span=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('')
function toast(s){let e=document.querySelector('#toast');e.textContent=s;clearTimeout(message);message=setTimeout(()=>e.textContent='',2400)}
function persist(){
 if(mode!=='title'&&!l.arcade&&!l.concert){if(l.free)data.desk=l;else data.last={...l,usedPlan,usedTrace,tally}}
 put('slots',slots);put('options',cfg)
}
function awards(){
 let out=[[tx('初鸣','First chime'),count(data.wins)>0],[tx('孤星','First star'),count(data.stars)>0],[tx('造物','Maker'),data.free>0],[tx('日晷','Sundial'),data.daily>0],[tx('一气呵成','First take'),data.perfect>0],[tx('百次试音','Hundred trials'),data.attempts>=100],[tx('百星','Star atlas'),count(data.stars)>=100],[tx('十二城','Twelve towns'),Array.from({length:72},(_,i)=>data.wins[i]).every(Boolean)]]
 for(let i=0;i<12;i++)for(let j=0;j<2;j++){
 let ids=Array.from({length:6},(_,m)=>6*i+m)
 out.push([title(i)+' '+(j?'★':'♫'),j?ids.every(x=>data.stars[x]):ids.every(x=>data.wins[x])])
 }
 return out
}
function finish(){
 events=0;mode='end';earned=''
 if(b.status==='win'){
 if(!l.arcade&&!l.concert&&!l.free&&!l.first)lap=startLap(l)
 grade=l.free||l.arcade?0:l.first?1+Number(b.stars>0)+Number(!l.fails):1+Number(b.stars>0)+Number(!usedPlan&&!usedTrace&&l.pieces.filter(q=>q.user).length<=answer(l).pieces.filter(q=>q.loose).length)
 if(l.concert){
 data.shows??={}
 data.shows[which()]=Math.max(data.shows[which()]||0,score.count)
 }else if(l.arcade){data.races??={};data.races[which()]=Math.min(data.races[which()]||99,b.t)}
 else if(l.free)data.free++
 else{
 let k=id();data.grades??={};data.grades[k]=Math.max(data.grades[k]||0,grade);data.wins[k]=Math.min(data.wins[k]||100,b.t)
 if(b.stars)data.stars[k]=true
 if(l.first?!l.fails:tally===1&&!usedPlan)data.perfect++
 if(l.daily&&l.daily!==data.day){data.daily++;data.day=l.daily}
 }
 if(l.first)l.done=true
 awards().forEach(([s,ok],i)=>{if(ok&&!data.medals[i]){data.medals[i]=1;earned+=s+' '}})
 persist()
 }
 show()
}
function settings(){
 let list=[
 ['q',tx('画质','Quality'),tx(['轻量','标准','精细'],['Lite','Normal','Fine'])],
 ['vol',tx('音量','Volume'),['0','1','2','3','4','5','6','7','8']],
 ...(TOUCH?[]:[['key',tx('键位','Keys'),['← → / Space / R','A D / F / T']]]),
 ['big',tx('字幕字号','Type size'),['100%','120%']],
 ['contrast',tx('色弱辅助','High contrast'),['○','◉']],
 ['calm',tx('减少晃动','Steady view'),['○','◉']],
 ['en','语言 / Language',['中文','English']]]
 return wrap(tx('工坊设置','Settings'),list.map(([k,s,vs])=>'<div class="setting">'+s+btn('cfg:'+k,vs[cfg[k]])+'</div>').join('')+(TOUCH?'':'<p>'+tx('手柄方向键选项，A 确定，B 返回，Y 放珠，X 选座，肩键调角。','D-pad selects, A confirms, B backs out, Y runs, X cycles docks, shoulders turn.')+'</p>')+back())
}
function library(){
 return wrap(tx('十二座城','Twelve towns'),row(ranks().map((s,i)=>btn('book:'+i,s,book===i?'sel':'')).join('')+btn('daily',tx('今日一曲','Daily')))+
 '<div class="cities">'+cities.map((_,i)=>btn('ch:'+i,title(i)+'　'+span(6,j=>data.grades?.[book*72+i*6+j]===3?'♛':data.stars[book*72+i*6+j]?'★':data.wins[book*72+i*6+j]?'◆':'·'),chapter===i?'sel':'')).join('')+'</div><p>'+cities[chapter][2+cfg.en]+'</p>'+row(span(6,j=>btn('pick:'+j,(j+1)+(data.encore?.[book*72+chapter*6+j]?' ♫'+data.encore[book*72+chapter*6+j]:'')+(data.wins[chapter*6+book*72+j]?' · '+data.wins[chapter*6+book*72+j].toFixed(1)+'s':'')))+back()),'library')
}
function panel(){
 switch(overlay){
 case 'concerts':return wrap(tx('巡城合奏','Live recital'),'<p>'+tx('整台机关已经搭好。指针进黄区就点一下，锁住下一座的发条。空击会卡住 0.55 秒，等红条消失再补拍。','The machine is built. Tap in the yellow zone to lock the next dock. A miss jams the key for 0.55 s. Wait for red to clear before retrying.')+'</p><div class="cities">'+cities.map((_,j)=>btn('concert:'+j,title(j)+(data.shows?.[j]?' ♫ '+data.shows[j]:''))).join('')+'</div>'+back())
 case 'races':return wrap(tx('倾台追星','Star slalom'),'<p>'+tx('45 秒内收齐金星，再撞铜钟。方向键倾斜桌面，或按住台面向任意方向拖动。','Collect every star then ring the bell in 45 seconds. Tilt with arrows or drag in any direction.')+'</p><div class="cities">'+cities.map((_,j)=>btn('race:'+j,title(j)+(data.races?.[j]?' '+data.races[j].toFixed(1)+'s':''))).join('')+'</div>'+back())
 case 'levels':return library()
 case 'options':return settings()
 case 'slots':return wrap(tx('三册手记','Save books'),slots.map((s,i)=>'<p>'+btn('slot:'+i,tx('手记 ','Book ')+(i+1)+'　　 ♫ '+count(s.wins)+'　★ '+count(s.stars),i===cfg.slot?'sel':'')+'</p>').join('')+back())
 case 'about':return wrap(tx('制作名单','Credits'),'<p>'+tx('百刻工坊　原创机械沙盘<br>设计、编程、造型、配乐　Codex<br>三维引擎　Three.js 作者群','The Hourwright<br>Design, code, models and sound by Codex<br>Engine by the Three.js authors')+'</p>'+back())
 case 'awards':return wrap(tx('珐琅章','Enamel badges')+'　'+count(data.medals)+'/32','<div class="cities">'+awards().map(([s,ok])=>'<span class="'+(ok?'won':'')+'">'+(ok?'◆ ':'◇ ')+s+'</span>').join('')+'</div>'+back())
 case 'story':return '<div class="prologue"><section class="panel"><h2>'+title(which())+'</h2><p>'+cities[which()][2+cfg.en]+'</p>'+main('back',tx('打开表盖','Open the case'))+'</section></div>'
 case 'ending':return wrap(tx('终曲','Coda'),'<p>'+tx('最后一响穿过了十二座城。倒转的时钟走完祖父缺席的那一分钟，指针向前挪了一格。工坊的钥匙，现在归你了。','The last chime crosses twelve towns. The clock plays back the minute Grandfather missed, then ticks forward. The keys are yours.')+'</p>'+main('levels',tx('另选一曲','Choose another score')))
 case 'menu':
 if(l.arcade||l.concert)return wrap(tx('暂停','Paused'),row(main('back',tx('继续','Resume'))+btn('restart',tx('重开','Restart'))+btn(l.arcade?'races':'concerts',tx('选台','Choose'))+btn('options',tx('设置','Settings'))+btn('home',tx('标题','Title')))+'<p>'+(l.arcade?tx(TOUCH?'45 秒内收齐星星再敲钟，拖动倾斜。':'45 秒内收齐星星再敲钟，方向键或拖动倾斜。',(TOUCH?'Drag to tilt.':'Tilt with arrows or drag.')+' Collect all stars then ring in 45 s.'):tx('每座发射前，指针入黄区时'+(TOUCH?'点一下':'点击或按空格')+'。',''+(TOUCH?'Tap in':'Tap or press Space in')+' yellow before each launch.'))+'</p>')
 if(l.first)return wrap(tx('暂停','Paused'),row(main('back',tx('继续','Resume'))+btn('restart',tx('重来','Start over'))+btn('levels',tx('选关','Scores'))+btn('options',tx('设置','Settings'))+btn('home',tx('标题','Title')))+'<p>'+tx('把缺的补上,机关自己会跑到钟响。断在哪儿,就从哪儿接着来。','Fill the gaps and the machine runs itself to the bell. If a link breaks, you pick up from there.')+'</p>')
 return wrap(tx('暂停','Paused'),row(main('back',tx('继续','Resume'))+btn('reset',tx('返回编辑','Edit'))+btn('restart',tx('重置沙盘','Restore'))+btn('levels',tx('选关','Scores'))+btn('options',tx('设置','Settings'))+btn('home',tx('标题','Title')))+'<p>'+tx('数字座按顺序接珠，铜钟收尾。拖动空白处瞄准，点发条改力度'+(TOUCH?'':'，滚轮微调')+'。放珠后按住踏板，临时反转供能状态（供电关）。图纸、试线会失去精工。','Visit numbered docks in order, then the bell. Drag to aim, tap spring for power'+(TOUCH?'':', scroll to trim')+'. Use the pedal on powered boards. Plan or Trace costs the Master grade.')+'</p>')
 case 'box':return wrap(tx('零件匣','Parts box'),row(kit.filter(k=>l.free||!['star','pit','dock'].includes(k)).map(k=>btn('add:'+k,name(k),'',rule(k))).join('')+back())+'<p>'+tx('选取后点台面，拖动移位。选中用 ± 旋转。','Pick and place on the board. Drag to move. Rotate with ±.')+'</p>')
 }
 return ''
}
// Unlock controls when they can affect the machine, including optional parts.
const powered=()=>l.free||l.live&&l.pieces.some(q=>['wheel','jet','mag','leaf','flip'].includes(q.need)||['wheel','jet','mag'].includes(q.type))
const delayed=()=>l.free||l.live&&l.pieces.some(q=>['beat','boat','rope','wheel'].includes(q.need)||['rope','wheel'].includes(q.type)||q.delay)
const pedalActive=()=>powered()||l.pieces.some(q=>q.need==='beat')
const lesson=()=>!l.free&&!l.book&&l.n===1&&!l.pieces.some(q=>q.type==='line')
function guide(){
 if(help)return hint(l,leg)
 if(lesson())return {piece:hint(l,0).piece}
}
function diagnose(h){
 let n=h.index+1,g=h.stops[n]
 if(!g)return ''
 let into=g.type==='cup'?'♫':n+1
 let reason=words[h.status]?.[2+cfg.en]||name(h.status)
 if(['stall','time'].includes(h.status)&&h.closest){
 let {x,z,d,y}=h.closest
 let side=Math.abs(x)>Math.abs(z)?(x<0?tx('左','left'):tx('右','right')):(z<0?tx('上','above'):tx('下','below'))
 reason=d<.64&&y>=.34?tx('经过时太高，跳台前移','Too high · jump earlier'):tx('最近在目标'+side+'方 '+d.toFixed(1)+' 格','Closest: '+d.toFixed(1)+' '+side)
 }
 if(h.status==='pit')reason=tx('落坑，绕开或起跳','Pit · detour or jump')
 if(h.status==='wheel'&&l.sockets)reason=tx('检查蓝座与供电','Check mill and power')
 if(h.status==='miss')reason=tx('漏拍，黄区按下','Missed cue · strike on gold')
 return n+' → '+into+'　'+reason
}
function show(){
 document.documentElement.lang=cfg.en?'en':'zh'
 document.body.className=(cfg.contrast?'contrast ':'')+(cfg.big?'big':'')
 let p=l.pieces[sel],g=goal(),ch=which(),head='<div class="read"><span class="name">'+(l.free?tx('自由搭建','Workshop'):title(ch))+'</span>'+(l.free?'':(l.stage?tx('锁拍','Live'):l.jig?tx('装配','Fit'):ranks()[l.book])+' '+(l.n%6+1))+'</div>'
 if(overlay){ui.innerHTML=panel();return}
 if(mode==='title'){
 ui.innerHTML='<div class="cover"><div class="intro"><h1>'+tx('百刻工坊','The Hourwright')+'</h1>'+btn('play',data.last?tx('继续修造','Continue'):tx('开始修造','Start'))+btn('levels',tx('十二座城','Twelve towns'))+btn('concerts',tx('巡城合奏','Live recital'))+btn('races',tx('倾台追星','Star slalom'))+btn('free',tx('自由搭建','Workshop'))+btn('slots',tx('手记 ','Save ')+(cfg.slot+1)+'　 ♫ '+count(data.wins))+btn('awards',tx('珐琅章','Badges')+'　'+count(data.medals)+'/32')+btn('options',tx('工坊设置','Settings'))+btn('about',tx('制作名单','Credits'))+'</div></div>';return
 }
 if(l.first)return firstShow()
 let reset=btn('reset',tx('重调','Edit')+(TOUCH?'':cfg.key?' T':' R')),pause=btn('menu','Ⅱ')
 if(l.concert||l.stage&&mode==='run'){
 let again=l.stage?reset:btn('concert:'+which(),tx('重奏','Restart')),home=btn('home',tx('标题','Title'))
 if(mode==='run')ui.innerHTML='<div class="top">'+head+'<div class="strip">'+again+btn('cam',tx('镜头','View'))+home+pause+'</div></div><div class="note" id="meter"></div><button data-a="strike" class="rhythm"><span id="beatname"></span><i><b id="needle"></b></i>'+tx((TOUCH?'黄区时点 · ':'黄区按空格 · ')+'空击卡 0.55 秒',(TOUCH?'Tap on gold':'Space on gold')+' · miss jams 0.55s')+'</button>'
 if(mode==='end')ui.innerHTML='<section class="panel end"><h2>'+(b.status==='win'?tx('合奏礼成','Bravissimo'):tx('错拍','Off beat'))+'</h2><p>♫ '+score.count+' / '+score.n+'　'+tx('空击 ','Missed ')+score.errors+'</p>'+row(again+home+main('concert:'+((which()+1)%12),tx('下一台','Next')))+'</section>'
 return
 }
 if(l.arcade){
 let race=btn('race:'+which(),tx('重开','Restart')),home=btn('home',tx('标题','Title'))
 if(mode==='run')ui.innerHTML='<div class="top">'+head+'<div class="strip">'+race+home+pause+'</div></div><div id="meter" class="note"></div><div id="stick"></div><div class="foot">'+tx('方向键或拖动倾斜桌面，收齐星星再敲钟','Tilt with arrows or drag. Get all stars, then ring the bell.')+'</div>'
 if(mode==='end')ui.innerHTML='<section class="panel end"><h2>'+(b.status==='win'?tx('星轨合拢','All stars home'):name(b.status))+'</h2><p>'+b.t.toFixed(2)+'s　★ '+b.stars+'</p>'+row(race+home+main('race:'+((which()+1)%12),tx('下一台','Next')) )+'</section>'
 return
 }
 if(mode==='edit'){
 let dock=p.type==='dock',need=lesson()?'line':g?.need,selectable=need&&kit.includes(need)&&(!['wheel'].includes(need)||l.sockets)
 let ruleText=l.free?tx('点零件匣，搭一条通往钟的路','Open Parts and build a path to the bell'):!l.book&&l.n<3?tutorial[l.n][cfg.en]:rule(need)
 if(!l.free&&!l.book&&l.n===1&&!lesson())ruleText=tx('点 1、2 号座分别瞄准，先撞首牌','Aim docks 1 and 2. Hit tile one.')
 if(need==='wheel'&&l.sockets)ruleText=tx('水轮放在蓝座，发条通电提闸','Fit mill on blue pad and power dock')
 if(l.stage)ruleText=tx((TOUCH?'黄区时点 · ':'黄区按空格 · ')+'','Strike on gold · ')+ruleText
 if(l.jig)ruleText=tx('固定发条 · ','Locked · ')+ruleText
 let info=lesson()&&tool==='line'?tx('点 ⊕ 装骨牌','Tap ⊕ to fit tiles'):tool?name(tool)+'　'+tx('点台面放置','Tap to place'):ruleText
 let clue=hint(l,leg)
 if(help&&clue){
 let q=clue.p,r=clue.piece
 info=tx('发条 ','Aim ')+q.a+'°　'+['Ⅰ','Ⅱ','Ⅲ'][q.p]+(q.auto?'　'+tx('通电','ON'):'')+(q.delay?'　+'+(q.delay*.2).toFixed(1)+'s':'')+(r?'　'+name(r.type)+(directional(r)?' '+r.a+'°':'')+'　'+tx('对准虚影','Fit guide'):'')
 }
 forecast=ghost=preview?run(l):null
 trace=forecast?.trail||[]
 let dest=(leg+1)+' → '+(g?.type==='cup'?'♬':leg+2)
 ui.innerHTML='<div class="top">'+head+'<div class="strip">'+(l.free?btn('file',tx('导入','Open'))+btn('export',tx('导出','Save'))+btn('skin',tx('换景','Theme')):btn('hint',tx('图纸','Plan'),help?'sel':'',tx('使用图纸不能获精工','Plan forfeits Master')))+btn('undo',tx('撤回','Undo'))+pause+'</div></div><div class="note"><em>'+dest+'</em>　'+info+'</div>'+
 '<div class="bot"><div class="strip">'+btn('cycle',dock?'№ '+(sel+1):name(p.type))+(p.locked||!directional(p)?'':btn('left','−')+'<b class="num">'+p.a+'°</b>'+btn('right','+'))+(p.locked?btn('tune',tx('已校准','Preset')):dock?btn('power',tx('发条 ','Spring ')+['Ⅰ','Ⅱ','Ⅲ'][p.p])+(powered()?btn('auto',p.auto?tx('通电','On'):tx('断电','Off'),p.auto?'sel':''):'')+(delayed()?btn('delay','+'+((p.delay||0)*.2).toFixed(1)+'s'):'')+(p.user?btn('del',tx('拆除','Remove')):''):(p.type==='cup'?'':btn('del',tx('拆除','Remove')))+(directional(p)?btn('turn','↻ 15°'):''))+'</div><div class="tools">'+(selectable?btn('add:'+need,'＋'+name(need),tool===need||lesson()&&need==='line'?'sel':''):'')+btn('box',tx('零件匣','Parts')+' '+(l.limit-l.pieces.filter(q=>q.user&&q.type!=='cup').length))+btn('preview',tx('试线','Trace'),preview?'sel':'',l.free?'':tx('试线不能获精工','Trace forfeits Master'))+'</div>'+btn('run',tx('放珠 ▷','Run ▷'),'primary run')+'</div><div id="mark"></div>'
 if(preview&&ghost){
 let predicted=ghost.status==='win'?(l.stage?tx('通路就绪 · 还需锁拍','Linked · lock on beat'):tx('已接通','Linked')):diagnose(ghost)
 ui.insertAdjacentHTML('beforeend','<div class="scrub strip"><span>'+tx('慢看','Scrub')+'</span><input type="range" min="0" max="1000" value="'+Math.max(0,seek*1000)+'"><b>'+predicted+'</b></div>')
 let bar=ui.querySelector('input')
 bar.oninput=()=>seek=bar.value/1000
 }
 }
 if(mode==='run')ui.innerHTML='<div class="top">'+head+'<div class="strip">'+btn('cam',tx('镜头','View'))+btn('slow',slow?'½×':'1×')+reset+pause+'</div></div><div id="meter" class="note"></div><div class="bot"><div></div>'+(pedalActive()?btn('hold',tx('按住踏板','Hold pedal'),'primary run'):'')+'</div>'
 if(mode==='end'){
 let win=b.status==='win'
 if(lap&&lap.u<1){
 ui.innerHTML='<div class="top">'+head+'<div class="strip">'+reset+btn('cam',tx('镜头','View'))+main('next',tx('下一曲','Next'))+'</div></div><div id="lap" class="note"></div><button class="lap" data-a="clutch">'+tx((TOUCH?'金环亮时点 · ':'金环按空格 · ')+'空击卡 0.55 秒',(TOUCH?'Tap on gold':'Space on gold')+' · miss jams 0.55s')+'<i><b id="needle"></b></i></button>'
 return
 }
 ui.innerHTML='<section class="end panel"><h2>'+(win?(l.n%6===5&&!l.free?title(ch)+tx(' · 完',' · Fine'):tx('钟声响起','In tune')):tx('再试一拍','Try again'))+'</h2><p>'+(win?'':diagnose(b)+'<br>')+b.t.toFixed(2)+' s　★ '+b.stars+'　'+tx('碰撞 ','Hits ')+b.hits+'</p>'+(win&&!l.free?'<p><em>'+('◆'.repeat(grade)+'◇'.repeat(3-grade))+'</em>　'+(grade===3?tx('精工','Master'):tx('收星，不用图纸或试线，件数不超图纸','Star, no Plan or Trace, at or under par'))+'</p>':'')+(earned?'<p>◆ '+earned+'</p>':'')+row(reset+btn('again',tx('重放','Rerun'))+(win&&!l.free&&l.n%6===5?btn('concert:'+which(),tx('演奏','Recital')):'')+(win&&!l.free?main('next',tx('下一曲','Next')):''))+'</section>'
 }
}
function load(next,story=false){
 lap=null;fuse=0;grab=null;picked=-1;idle=0;wonAt=0;l=structuredClone(next);l.revision=l.first?3:2;chapter=which();book=l.book;mode='edit';seek=-1;ghost=null;usedPlan=!!l.usedPlan;usedTrace=!!l.usedTrace;tally=l.tally||0;sel=leg=help=0;undo=[];b=null;trace=[];tool='';overlay=story?'story':'';preview=false;held=false;drag=null;view.build(l);persist();show()
}
function save(){undo.push(structuredClone(l));if(undo.length>60)undo.shift()}
function reset(){lap=null;if(l.first){firstReset();return}if(b){trace=b.trail;sel=leg=Math.min(b.index,b.stops.length-2)}b=null;mode='edit';tool='';preview=false;overlay='';held=false}
function fire(){lap=null;if(l.first){if(l.done)l.from=0;arm(l);wonAt=0}b=sim(l);if(l.stage){score=band(b);prepare(score,b,0)}mode='run';tally++;data.attempts++;if(data.attempts>=100)data.medals[5]=1;held=false;acc=0;events=0;tool='';overlay='';persist()}
function act(code){
 if(!code)return
 if(code==='clutch'){
 if(lap&&lap.u<1&&!overlay&&strikeLap(lap)){sound({k:'ring',n:lap.hits});view.emit({k:'star',...lap.track.at(lap.u)})}
 return
 }
 start(cfg.vol);sound({k:'click'})
 const [a,v]=code.split(':'),j=Number(v)
 let p=l.pieces[sel]
 if(a==='concert'){load(concert(j));fire();score=band(b);prepare(score,b,0);show();return}
 if((l.concert||l.stage)&&a==='strike'&&mode==='run'&&!overlay){strike();return}
 if(l.concert&&['reset','restart','run'].includes(a))return act('concert:'+which())
 if(a==='race'){load(slalom(j));axis={};aim=lean=null;fire();show();return}
 if(l.arcade&&['reset','restart','run'].includes(a))return act('race:'+which())
 if(['concerts','races','levels','options','about','awards','slots','menu','box'].includes(a)){overlay=a;show();return}
 switch(a){
 case 'play':return load(resumeAt())
 case 'slot':cfg.slot=j;data=slots[j];overlay='';break
 case 'free':return load(data.desk||bench(chapter*6))
 case 'home':lap=null;persist();mode='title';data.skip=1;put('slots',slots);l=level(0,0,true);b=null;sel=leg=0;view.build(l);overlay='';break
 case 'back':overlay='';break
 case 'book':book=j;break
 case 'ch':chapter=j;break
 case 'pick':return load(level(chapter*6+j,book),j===0)
 case 'daily':{let day=Math.floor(Date.now()/86400000);return load({...level((day*19)%72,1+day%2),daily:day})}
 case 'cfg':cfg[v]=(cfg[v]+1)%({q:3,vol:9}[v]||2);if(v==='q')onresize();if(v==='calm')follow=!cfg.calm;start(cfg.vol);break
 case 'next':if(l.n===71){overlay='ending';break}return load(level(l.n+1,l.book),l.n%6===5)
 case 'plug':return firstKey()
 case 'restart':return load(l.free?bench(l.n):{...level(l.n,l.book),daily:l.daily})
 case 'reset':reset();break
 case 'again':fire();break
 case 'cam':follow=!follow;break
 case 'slow':slow=!slow;break
 case 'file':return openFile()
 case 'export':{let el=document.createElement('a');el.href=URL.createObjectURL(new Blob([JSON.stringify({format:'hourwright1',n:l.n,parts:l.pieces})]));el.download='hourwright.json';el.click();setTimeout(()=>URL.revokeObjectURL(el.href),3000);break}
 case 'skin':l.n=(l.n+6)%72;view.build(l);break
 default:
 if(l.first){if(a==='run')firstKey();if(a==='left'||a==='right')firstTurn(a==='left'?-4:4);return}
 if(mode!=='edit')return
 if(a==='run')fire()
 if(a==='tune')toast(l.stage?tx('发条已锁，放珠后要锁拍','Preset · strike on gold during play'):tx('这一曲只需安装零件','Only fit parts in this score'))
 if(a==='hint'&&!l.free){help=1-help;usedPlan=true;tool=''}
 if(a==='left'||a==='right'||a==='turn'){if(!directional(p)||p.locked)return;save();adjust(p,'a',p.a+(a==='left'?-1:a==='right'?1:15))}
 if(a==='power'||a==='auto'||a==='delay'){if(p.locked||p.type!=='dock'||a==='auto'&&!powered()||a==='delay'&&!delayed())return;save();let field=a==='power'?'p':a;adjust(p,field,a==='auto'?!p.auto:(p[field]||0)+1)}
 if(a==='undo'&&undo.length){l=undo.pop();sel=leg=0;view.build(l)}
 if(a==='add'){tool=tool===v?'':v;overlay=''}
 if(a==='preview'){preview=!preview;if(preview)usedTrace=true;seek=-1}
 if(a==='cycle')sel=leg=(leg+1)%l.pieces.filter(q=>q.type==='dock').length
 if(a==='del'&&p.user&&p.type!=='cup'){save();l.pieces.splice(sel,1);leg=sel=0;view.build(l)}
 }
 persist();show()
}
// ---- the first three machines ----
// Fill the next gap and the machine runs by itself up to the one after.
let fuse=0,grab=null,picked=-1,idle=0,wonAt=0,glow=.42,said=''
function resumeAt(){
 const o=data.last
 if(!o)return level(0)
 if(o.first)return o.done?level(o.n+1):o
 return o.revision===2?o:level(o.n,o.book)
}
const leg0=()=>l.from
const lack=()=>lacks(l,leg0())
function firstHint(){
 const need=lack()
 if(said)return said
 if(need==='aim')return tx('从 '+(leg0()+1)+' 号座往外拖,瞄准 '+(leg0()+2)+' 号,松手就发','Drag from dock '+(leg0()+1)+' toward dock '+(leg0()+2)+', then let go')
 if(l.first===1)return tx('把跳台拖进缺口','Drop the ramp in the gap')
 if(l.first===2)return todo(l)>1?tx('缺两块,一处一块','Two gaps, one part each'):tx('还差一块','One more to go')
 return tx('补上跳台','Fit the ramp')
}
const HAND='<svg viewBox="0 0 48 56"><path d="M17 27V8a5 5 0 0 1 10 0v14l13 3.4a6 6 0 0 1 4.4 6.6L42 45q-1.6 8-9.600 8H24q-4.600 0-7.400-3.600L5.600 35.500a4.300 4.300 0 0 1 6.400-5.700z" fill="#fff4df" stroke="#391f32" stroke-width="3" stroke-linejoin="round"/></svg>'
function firstShow(){
 const bar='<div class="top"><div class="read"><span class="name">'+tx('百刻工坊','The Hourwright')+'</span><i class="pips">'+span(3,i=>'<b class="'+(i<l.n?'on':i===l.n?'now':'')+'"></b>')+'</i></div><div class="strip">'+(mode==='end'?'':btn('home',tx('跳过','Skip')))+btn('menu','Ⅱ')+'</div></div>'
 if(mode==='edit')ui.innerHTML=bar+(fuse?'':'<div class="note say">'+firstHint()+'</div>')+'<div id="hand">'+HAND+'</div>'
 if(mode==='run')ui.innerHTML=bar
 if(mode==='end'){
 const n=l.n+1,next=level(n),k=n<3?todo(next):0
 const what=n===3?tx('整台由你来搭','Build the whole thing'):n===2?tx('差三手,这回要瞄准','Three moves, and you aim'):tx('差两块','Two parts missing')
 ui.innerHTML=bar+'<div class="won"><div><h2>'+tx('钟响了','It rings!')+'</h2><p>'+tx(bones(l)+' 张骨牌,'+b.t.toFixed(1)+' 秒',bones(l)+' dominoes in '+b.t.toFixed(1)+' s')+'</p></div>'+btn('again',tx('再看一遍','Watch again'))+'<button data-a="next" class="primary go">'+sketch(next)+'<span><small>'+tx('第 '+(n+1)+' 台','Machine '+(n+1))+'</small>'+what+' ▷</span></button></div>'
 }
}
function firstReset(){
 if(b&&b.status!=='win'&&!l.done)l.from=Math.min(b.index,b.stops.length-2)
 if(l.done){const d=l.from=0;l=level(l.n);view.build(l)}
 b=null;trace=[];mode='edit';overlay='';fuse=0;idle=0;grab=null;picked=-1;sel=l.from
}
// The ball stopped: either it reached the next gap, or this link failed.
function firstStop(){
 if(b.status==='gap'){l.from=b.index;said='';sound({k:'key'});b=null;mode='edit';sel=l.from;idle=0;persist();show();return}
 if(fuse<0)return
 fuse=-.45
}
function firstFail(){
 const i=spotOf(l,b.index),p=i>=0&&inSpot(l,i),d=l.pieces.filter(o=>o.type==='dock')[b.index]
 l.from=b.index;l.fails++
 if(p&&p.type!==l.spots[i].type){putBack(p);said=l.spots[i].type==='rail'?tx('球要在这儿拐弯,换挡轨','The ball has to turn here. Try the rail.'):tx('球要从这儿跳过去,换跳台','The ball has to jump here. Try the ramp.')}
 else said=tx('差一点,接着瞄','Close. Aim again.')
 if(d.aim!=null)d.aimed=false
 b=null;mode='edit';fuse=0;idle=0;sel=l.from;persist();show()
}
function settled(){
 sel=l.from;idle=0
 if(!lack()){fuse=.28;said=''}
 persist();show()
}
function drop1(p,q){
 const i=nearest(l,q)
 grab=null;picked=-1
 if(i<0){putBack(p);sound({k:'click'});show();return}
 seat(l,p,i);sound({k:'send'});view.emit({k:'key',x:p.x,z:p.z});view.emit({k:'ring',x:p.x,z:p.z});settled()
}
function firstDown(e){
 if(mode!=='edit'||fuse)return
 start(cfg.vol)
 const q=view.pointer(e.clientX,e.clientY);if(!q)return
 idle=0
 const px=p=>{const [x,y]=view.screen(p,.2);return Math.hypot(x-e.clientX,y-e.clientY)}
 // Fingers are wide: a part answers within 62 pixels or 1.3 board units.
 const near=l.pieces.map((p,i)=>[p.loose&&(p.spot<0||l.spots[p.spot].leg>=l.from)?Math.min(px(p)/62,dist(p,q)/1.3):9,i]).sort((a,b)=>a[0]-b[0])[0]
 cv.setPointerCapture(e.pointerId)
 if(near&&near[0]<1){
 const p=l.pieces[near[1]];grab={p,x:e.clientX,y:e.clientY,lift:e.pointerType==='mouse'?0:34,moved:false,wasSpot:p.spot};sound({k:'click'});return
 }
 const left=looseParts(l),i=nearest(l,q,Math.min(1.9,reachOf(l)))
 // Touching a gap with only one part left, or with a part picked, fits it.
 if(i>=0&&!inSpot(l,i)&&left.length){const p=picked>=0?l.pieces[picked]:left.length===1?left[0]:null;if(p){drop1(p,l.spots[i]);return}}
 if(lack()==='aim'){grab={aim:true,x:e.clientX,y:e.clientY,moved:false};firstMove(e)}
}
function firstMove(e){
 if(!grab||mode!=='edit')return
 if(!grab.moved&&Math.hypot(e.clientX-grab.x,e.clientY-grab.y)<(grab.aim?0:5))return
 const q=view.pointer(e.clientX,e.clientY-(grab.lift||0));if(!q)return
 idle=0
 if(grab.aim){
 const d=waiting(l);if(dist(q,d)<.8)return
 grab.moved=true
 const was=grab.on;grab.on=pull(l,q);if(grab.on&&!was)sound({k:'tap'})
 return
 }
 grab.moved=true
 const p=grab.p;if(p.spot>=0){p.spot=-1;p.off=true}
 p.held=true;const i=nearest(l,q,l.first===1?1.5:1.1)
 if(i>=0){const s=l.spots[i];Object.assign(p,{x:s.x,z:s.z,a:s.a});if(grab.at!==i)sound({k:'tap'})}
 else Object.assign(p,{x:Math.max(-8.4,Math.min(8.4,q.x)),z:Math.max(-4.6,Math.min(5,q.z)),a:p.tray[2]})
 grab.at=i
}
function firstUp(){
 const g=grab;grab=null
 if(!g||mode!=='edit')return
 if(g.aim){if(g.moved){waiting(l).aimed=true;settled()}return}
 if(g.moved){drop1(g.p,g.p);return}
 // A tap: with one part left it goes straight in, otherwise it is picked up.
 if(g.p.spot>=0)return
 const left=looseParts(l),open=openSpots(l)
 if(left.length===1&&open.length){drop1(g.p,open[0]);return}
 picked=picked===l.pieces.indexOf(g.p)?-1:l.pieces.indexOf(g.p)
}
function firstTurn(v){
 if(mode!=='edit'||lack()!=='aim')return
 const d=waiting(l),w=((d.a-d.aim)%360+540)%360-180,n=w+v
 d.a=Math.abs(n)<4?d.aim:d.a+v;idle=0;sound({k:'click'})
}
function firstKey(){
 if(mode==='end'){if(t-wonAt>.9)act('next');return}
 if(mode!=='edit'||fuse)return
 start(cfg.vol)
 if(lack()==='aim'&&!looseParts(l).some(()=>lack()==='place')){waiting(l).aimed=true;settled();return}
 const left=looseParts(l);if(!left.length)return
 if(left.length>1&&picked<0){picked=l.pieces.indexOf(left[0]);sound({k:'click'});return}
 drop1(picked>=0?l.pieces[picked]:left[0],openSpots(l)[0])
}
function firstTick(delta){
 if(overlay||mode==='title')return
 idle+=grab?0:delta
 if(fuse>0){fuse-=delta;if(fuse<=0){fuse=0;fire();show()}}
 else if(fuse<0){fuse+=delta;if(fuse>=0)firstFail()}
 else if(mode==='edit'&&!lack())fuse=.3
 const hand=document.querySelector('#hand');if(!hand)return
 // Show the move once at the start, and again whenever the player hesitates.
 const need=lack(),wait=l.first===1?.12:need==='aim'&&l.from===0&&!l.fails?.9:6
 let from,to
 if(need==='place'&&openSpots(l).length){
 const s=l.spots[spotOf(l,l.from)],p=looseParts(l).find(p=>p.type===s.type);if(p){from=p;to=s}
 }else if(need==='aim'){
 const d=waiting(l);from=d;const a=d.aim*Math.PI/180;to={x:d.x+Math.cos(a)*3.6,z:d.z+Math.sin(a)*3.6}
 }
 const u=((idle-wait)%2.3)/1.35
 if(!from||grab||fuse||picked>=0||idle<wait){hand.style.opacity=0;return}
 const [x0,y0]=view.screen(from,.2),[x1,y1]=view.screen(to,.2),k=Math.min(1,Math.max(0,u-.18)/.82),e=k*k*(3-2*k)
 hand.style.opacity=u>1.45?0:Math.min(1,u*6)
 hand.style.transform='translate('+(x0+(x1-x0)*e)+'px,'+(y0+(y1-y0)*e)+'px) scale('+(u<.18?1.15-u:1)+')'
}
function firstView(delta){
 const won=b?.status==='win'?(wonAt||=t,t-wonAt+.001):0
 const stops=l.pieces.filter(p=>p.type==='dock').length
 const goal=mode==='title'?1:won?1.15:.45+.4*(b?b.index:l.from)/stops
 glow+=(goal-glow)*(1-Math.exp(-delta*(won?5:2.2)))
 if(won&&won<3.2&&delta>0&&Math.random()<delta*13)view.emit({k:'ring',x:Math.random()*15-7.5,z:-5.6})
 const part=grab?.p||l.pieces[picked]
 return {shot:shot(l,b,mode,innerWidth/innerHeight,won),wake:glow,open:mode==='edit'&&!overlay?openSpots(l):[],call:mode==='edit'?(part?[part]:looseParts(l)):[]}
}
function openFile(){
 const f=document.createElement('input');f.type='file';f.accept='.json'
 f.onchange=async()=>{try{if(f.files[0].size>60000)throw Error();load(parsePlan(await f.files[0].text()))}catch{toast(tx('图纸文件无效','Invalid file'))}}
 f.click()
}
function strike(){
 if(!score||score.hit||score.next>=score.n)return
 if(press(score)){sound({k:'ring',n:score.count});view.emit({k:'star',...b.stops[score.next]})}
 else{sound({k:'tap'});document.querySelector('.rhythm')?.animate([{background:'#a9322a'},{background:'#391f32'}],240)}
}
ui.onclick=e=>{let a=e.target.closest('[data-a]')?.dataset.a;if(a!=='hold')act(a)}
ui.onpointerdown=e=>{if(e.target.dataset.a==='hold')held=true}
ui.onpointerover=e=>{if(e.target.dataset.tip&&e.pointerType==='mouse')toast(e.target.dataset.tip)}
addEventListener('pointerup',()=>held=false)
addEventListener('pointercancel',()=>held=false)
function drop(q){
 let r=guide()?.piece
 if(r&&r.type===tool&&dist(q,r)<.74)q=r
 if(tool==='wheel'&&l.sockets)q=l.sockets.find(p=>dist(p,q)<.75)||q
 let i=place(l,tool,q.x,q.z)
 if(i<0){toast(tool==='dock'&&l.pieces.filter(p=>p.type==='dock').length>=11?tx('最多十一座','Up to 11 docks'):tx('零件已用完','No parts left'));return}
 sel=i;if(tool==='dock')leg=i;let p=l.pieces[i];adjust(p,'x',q.x);adjust(p,'z',q.z);if(q===r)adjust(p,'a',q.a)
 tool='';view.build(l)
}
cv.onpointerdown=e=>{
 if(l.first&&!overlay&&mode!=='title'){firstDown(e);return}
 if(!overlay&&mode==='run'&&(l.concert||l.stage)){strike();return}
 if(!overlay&&mode==='run'&&l.arcade){lean=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId);return}
 if(overlay||mode!=='edit')return
 let q=view.pointer(e.clientX,e.clientY);save()
 if(tool){drop(q);show();persist();return}
 let idx=l.pieces.map((p,i)=>[i,p.fixed?100:dist(q,p)]).sort((a,b)=>a[1]-b[1])[0]
 let near=idx[1]<1.02
 if(near){sel=idx[0];if(l.pieces[sel].type==='dock')leg=sel}
 let p=l.pieces[sel];drag={x:e.clientX,y:e.clientY,move:p.user&&near,near}
 cv.setPointerCapture(e.pointerId)
 if(!near)cv.onpointermove(e)
 show()
}
cv.onpointermove=e=>{
 if(l.first){firstMove(e);return}
 if(lean&&l.arcade){aim=[(e.clientX-lean[0])/58,(e.clientY-lean[1])/58];return}
 if(mode!=='edit'||!drag)return
 let p=l.pieces[sel],q=view.pointer(e.clientX,e.clientY)
 if(drag.near&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4)return
 if(drag.move){if(p.type==='wheel'&&l.sockets)q=l.sockets.find(o=>dist(o,q)<.55)||q;adjust(p,'x',q.x);adjust(p,'z',q.z)}
 else if(directional(p)&&dist(q,p)>.55)adjust(p,'a',Math.atan2(q.z-p.z,q.x-p.x)/rad)
 show()
}
cv.onlostpointercapture=()=>{if(l.first)firstUp();drag=lean=aim=null;persist()}
cv.onwheel=e=>{if(mode==='edit'&&!overlay)act(e.deltaY<0?'left':'right')}
onkeydown=e=>{
 axis[e.code]=true
 if(e.code==='Escape'){act(overlay?'back':mode==='title'?'options':'menu');return}
 if(e.target.tagName==='INPUT')return
 if(lap&&lap.u<1&&!overlay&&e.code==='Space'){e.preventDefault();if(!e.repeat)act('clutch');return}
 if((l.concert||l.stage)&&mode==='run'&&!overlay&&e.code==='Space'){e.preventDefault();if(!e.repeat)strike();return}
 if(overlay){if(e.code==='Space'&&overlay==='story'){e.preventDefault();act('back')}return}
 if(mode==='end'&&b?.status==='win'&&lap&&e.code===(cfg.key?'KeyF':'Space')){
 e.preventDefault();if(!e.repeat&&t-lap.finishedAt>.45)act('next');return
 }
 if(l.first&&mode!=='title'){if(['Space','Enter','KeyF'].includes(e.code)&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)firstKey()}else if(mode==='edit'&&['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){e.preventDefault();firstTurn(/Left|A$/.test(e.code)?-4:4)}else if(e.code==='KeyR'&&mode==='end')act('again');return}
 if(e.code===(cfg.key?'KeyF':'Space')){e.preventDefault();if(!e.repeat)act(mode==='title'?'play':mode==='edit'?'run':'reset')}
 if(e.code===(cfg.key?'KeyT':'KeyR')&&mode!=='title')act('reset')
 if(e.code==='ShiftLeft')held=true
 if(mode!=='edit')return
 let a=({[cfg.key?'KeyA':'ArrowLeft']:'left',[cfg.key?'KeyD':'ArrowRight']:'right',KeyE:'power',KeyQ:'cycle',KeyZ:'undo',KeyH:'hint',KeyP:'preview',Delete:'del',KeyW:'auto',KeyS:'delay'})[e.code];if(a)act(a)
}
onkeyup=e=>{axis[e.code]=false;if(e.code==='ShiftLeft')held=false}
onblur=()=>{axis={};held=false;if(mode==='run'&&!overlay&&!l.first){overlay='menu';show()}}
let padIndex=0,buttons=[],cursor={x:0,z:0}
function gamepad(delta){
 let gp=navigator.getGamepads?.()[0];if(!gp){padLean=null;return}padLean=gp.axes
 let keys=gp.buttons.map(o=>o.pressed),hit=i=>keys[i]&&!buttons[i],bs=[...ui.querySelectorAll('button')]
 if(hit(14)||hit(12))padIndex--
 if(hit(15)||hit(13))padIndex++
 padIndex=(padIndex+bs.length)%bs.length
 bs.forEach((o,i)=>o.classList.toggle('hover',i===padIndex))
 if((hit(14)||hit(12)||hit(15)||hit(13))&&bs[padIndex])bs[padIndex].scrollIntoView({block:'nearest'})
 if(l.first&&mode!=='title'&&!overlay){if(hit(0)||hit(3))firstKey();if(hit(4)||hit(5)||hit(14)||hit(15))firstTurn(hit(4)||hit(14)?-4:4);if(hit(1))act('menu');buttons=keys;return}
 if(hit(0)&&lap&&lap.u<1&&!overlay)act('clutch');else if(hit(0)&&(l.concert||l.stage)&&mode==='run'&&!overlay)strike();else if(hit(0)&&bs[padIndex])act(bs[padIndex].dataset.a)
 if(hit(1))act(overlay?'back':mode==='title'?'options':'menu')
 if(!overlay){
 if(hit(3))act(mode==='title'?'play':mode==='edit'?'run':'reset')
 if(mode==='run')held=keys[7]
 if(mode==='edit'){
 if(hit(2))act('cycle')
 if(hit(4)||hit(5))act(hit(4)?'left':'right')
 for(let j=0;j<2;j++){let k=j?'z':'x';if(Math.abs(gp.axes[j])>.18)cursor[k]=clip(cursor[k]+delta*gp.axes[j]*6,j?-4.4:-8,j?4.4:8)}
 if(hit(7)){save();if(tool)drop(cursor);else if(l.pieces[sel].user){Object.assign(l.pieces[sel],cursor)}else{let p=l.pieces[sel];adjust(p,'a',Math.atan2(cursor.z-p.z,cursor.x-p.x)/rad)}persist();show()}
 }}
 buttons=keys
}
onresize=()=>view.resize(cfg.q)
crisp.on(()=>onresize());onresize();view.build(l);show()
if(location.search.includes('title')?false:data.last?data.last.first&&!data.skip:!data.skip&&!count(data.wins)&&!data.attempts&&!data.free)load(resumeAt())
let prev=performance.now()
function render(now){
 let delta=Math.min(.09,(now-prev)/1000);prev=now
 gamepad(delta);if(!overlay||overlay==='story')t+=delta
 music(which())
 if(mode==='run'&&!overlay){
 if(l.arcade){
 let axisX=Number(!!axis.ArrowRight)-Number(!!axis.ArrowLeft),axisZ=Number(!!axis.ArrowDown)-Number(!!axis.ArrowUp)
 b.dx=aim?.[0]??(axisX||padLean?.[0]||0);b.dz=aim?.[1]??(axisZ||padLean?.[1]||0)
 let stick=document.querySelector('#stick')
 if(lean&&stick){stick.style.cssText='display:block;left:'+lean[0]+'px;top:'+lean[1]+'px;transform:rotate('+Math.atan2(b.dz,b.dx)+'rad)'}else if(stick)stick.style.display='none'
 }
 let timing=l.concert||l.stage
 if(timing)prepare(score,b,delta)
 if(!timing||!score.ready)acc+=delta*(l.arcade||l.first?1:.68*(slow&&!timing?.5:1))
 while(acc>=dt&&b.status==='run'){if(timing)depart(score,b);tick(b,!timing&&held);acc-=dt}
 for(;events<b.events.length;events++){let e=b.events[events];view.emit(e);sound(e)}
 let m=document.querySelector('#meter'),need=b.stops[b.index+1]?.need
 if(timing){
 let c=score,bar=document.querySelector('#needle')
 m.textContent='♫ '+c.count+' / '+c.n+(c.ready?'　'+c.ready.toFixed(1)+' s':'')
 bar.style.left=(50+c.needle*50)+'%'
 bar.parentNode.classList.toggle('locked',c.hit)
 bar.parentNode.classList.toggle('jam',c.jam>0)
 document.querySelector('#beatname').textContent=c.next>=c.n?'♫':(c.hit?'✓ ':'№ ')+(c.next+1)
 }else if(l.arcade)m.textContent='★ '+b.stars+' / '+l.pieces.filter(p=>p.type==='star').length+'　'+(45-b.t).toFixed(1)+' s'
 else if(m){let pedal=document.querySelector('[data-a=hold]');if(pedal)pedal.textContent=need==='beat'?tx('按住候拍','Hold to wait'):held?(b.power?tx('供能中 · 松开停','ON · release to stop'):tx('已断电 · 松开供能','OFF · release to power')):b.power?tx('供能中 · 按住停','ON · hold to stop'):tx('按住供能','Hold for power');m.textContent=b.index+' / '+(b.stops.length-1)+'　'+b.t.toFixed(1)+' s　'+(need?(b.keys[need]?'✓ ':b.power?'ϟ ':'')+name(need)+'　':'')+Math.hypot(b.vx,b.vz).toFixed(1)}
 if(b.status!=='run'){if(l.first&&b.status!=='win')firstStop();else finish()}
 }
 if(l.first)firstTick(delta)
 if(lap&&lap.u<1&&!overlay){
 roll(lap,delta)
 let needle=document.querySelector('#needle')
 needle.style.left=lap.u*100+'%'
 needle.parentNode.classList.toggle('jam',lap.t<lap.blockedUntil)
 document.querySelector('#lap').textContent=tx('回程加演　','Encore　')+gates.map((u,i)=>lap.marks[i]?'◆':Math.abs(lap.u-u)<.056?'◉':'◇').join('　')
 if(lap.u===1){
 lap.finishedAt=t
 data.encore??={};data.encore[id()]=Math.max(data.encore[id()]||0,lap.hits)
 earned+=tx('　回程 ','　Encore ')+lap.hits+'/3';persist();show()
 }
 }
 view.draw({...(l.first&&mode!=='title'&&overlay!=='story'?firstView(delta):{}),l,b,sel,lap,forecast:mode==='edit'?forecast:null,plan:mode==='edit'?(l.first?(l.first===1||l.fails>1||idle>6)&&!fuse&&lack()==='place'?{piece:l.spots[spotOf(l,l.from)]}:null:guide()):null,cleared:span(6,i=>data.wins[which()*6+i+l.book*72]?'1':'').length,mode:l.first&&mode!=='title'&&overlay!=='story'?(mode==='edit'?'edit':'ride'):overlay==='story'&&!cfg.calm?'story':mode==='title'?'title':b&&follow&&!l.arcade?'ride':mode,t,delta:overlay&&overlay!=='story'?0:delta,trace,cursorAt:preview&&mode==='edit'?(seek>=0?seek:(t*.26)%1):-1})
 let marker=document.querySelector('#mark')
 if(marker){
 let q=buttons.length?cursor:guide()?.piece
 if(q){let [x,y]=view.screen(q,.08);marker.style.left=x+'px';marker.style.top=y+'px';marker.textContent='⊕'}
 }
 requestAnimationFrame(render)
}
window.state=()=>({mode,overlay,sel,leg,l,status:b?.status,t:b?.t,screen:l.pieces.map(p=>view.screen(p,0)),spots:(l.spots||[]).map(p=>view.screen(p,0)),project:p=>view.screen(p,0),mem:view.lens.renderer.info.memory})
render(prev)
