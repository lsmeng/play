import {posts,paper,letters,reply,depart,settle,cross,grants} from './letters.mjs'
import {campaign,orders,chapterOf,siege,sentries} from './sieges.mjs'
import {score} from './sound.mjs'
import {medals} from './medals.mjs'
import {restore,search,stranded,levels} from './missions.mjs'
import {chapters,opening,prologue} from './story.mjs'
import {field,rider} from './field.mjs'
import {stage,pos} from './stage.mjs'
import {V} from './sculpt.mjs'
import {Game} from './game.mjs'
import {start,w,h,solve,fit,dirs} from './rules.mjs'
import {names,enames} from './masks.mjs'
import {sound,unlock,mute,toggle} from './sound.mjs'
import book from './book.mjs'
const $=s=>document.querySelector(s),main=$('main'),modal=$('aside'),tip=$('#tip'),canvas=$('canvas')
await Promise.all([document.fonts.load('45px Brush'),document.fonts.load('20px Song')])
const A=window.A=await stage()
const scenery=field(A)
let slot=0
try{slot=Number(localStorage.getItem('pass-slot'))||0}catch{}
const TOUCH=matchMedia('(pointer:coarse)').matches
function read(i){try{return JSON.parse(localStorage.getItem('pass-v'+(i+1))||'{}')||{}}catch{return {}}}
let freshEnglish=!!window.startEnglish
function profile(i){let p={wins:{},pure:{},en:freshEnglish,env:0,mat:0,r:0,limit:false,best:{},mine:[],volume:3,music:2,quality:0,font:0,keys:0,...read(i)}
 // Keep shelves, settings and unrelated victories from earlier local builds.
 if(!p.revision||p.revision<10){
  for(let id of [3,8,9,13,14,18,19,38,39,51,52,53,55,56,57,58,59]){
   if(p.last?.story===id)p.last=null
   delete p.wins[id];delete p.pure[id]
  }
  p.revision=10
 }
 if(p.revision<15){
  for(let id of [50,51,52,54,55,56]){
   if(p.last?.story===id)p.last=null
   if(p.wins[id]){
    p.legacy??={};p.legacy[id]=[p.wins[id],!!p.pure[id]]
    delete p.wins[id];delete p.pure[id]
   }
  }
  p.revision=15
 }
 if(p.revision<19){
  for(let id of [6,7,8,16,17,31,32,45,46,48,51]){
   if(p.last?.story===id)p.last=null
   if(p.wins[id]){
    p.legacy??={};p.legacy[id]=[p.wins[id],!!p.pure[id]]
    delete p.wins[id];delete p.pure[id]
   }
   if(p.assisted)delete p.assisted[id]
  }
  p.revision=19
 }
 return p
}
let prefs=profile(slot)
let en=prefs.en,game=new Game({p:start,id:133,n:116}),overlay='',page=0,replay=null,edit=null,chosen=0,sel=-1,gesture,showHint=null,result='',msg='',msgUntil=0,from='',paused=false,lastDay=''
let places=()=>en?['Study','War tent','Snowfall']:['书房','军帐','雪夜'],materials=()=>en?['Rosewood','Jade','Bronze']:['雕木','青玉','铜铸']
let rules=()=>en?['Classic','Relay','Ferry','Charge']:['正阵','换防','飞渡','急行']
let terms=()=>en?['Slide one tile one square per move.','A vertical general can trade places with a guard directly above or below. Slide toward the guard.','A guard on either side can cross to the empty square on the opposite edge of its row.','A two-square slide in a straight line counts as one move. Both squares must be clear.']:['横竖移一格，计一步。','竖将与上下紧邻的兵可前后换位。向兵推动武将，计一步。','兵在左右边线时，可飞到同排对岸的空格。选兵后点对岸。','同一枚棋子可沿直线一次连走两格，只计一步。中途须畅通。']
let vol=()=>en?['Bamboo','River','Cliffs','Pass','Ambush','Siege']:['初探','渡江','绝壁','关隘','伏兵','重围']
const L=(cn,eng)=>en?eng:cn,name=i=>(en?enames:names)[i],pad=(n,l=2)=>('000'+n).slice(-l)
function save(){try{localStorage.setItem('pass-slot',slot);localStorage.setItem('pass-v'+(slot+1),JSON.stringify(prefs))}catch{say(L('无法存档','Storage unavailable'))}}
let trail=null
function canResume(){
 if(!prefs.last)return false
 const state=restore(prefs.last,Game)
 return !state.result||!!prefs.last.trail&&state.result==='win'&&state.story<50
}
function remember(){if(!replay&&!edit){prefs.last={...game.data(),trail};save()}}
function today(){let d=new Date();return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')}
function daily(){return 6+Math.abs(Math.floor(Date.parse(today())/86400000)*97)%138}
function say(s,time=2.25){msg=s;msgUntil=A.time+time;tip.innerText=s;tip.style.opacity=1}
function select(i){sel=i;A.sel=i;showHint=null}
function clear(){result='';edit=null;replay=null;paused=false;overlay='';select(-1);A.zoom=1;A.yaw=A.tilt=0;gesture=null;A.drag=null;A.hit=null;msgUntil=0}
function home(){A.prologue=false;clear();scenery.set(-1);A.room(prefs.env);A.mode='home';A.layout(start,true);render()}
const txt=a=>a[+en],ch=()=>chapterOf(game.story)
let mapIndex=0
// A brand-new visitor starts on the board. Three slides, then straight on to stage one.
// story -2 keeps the sixty stage ids, labels and older saves untouched.
const PRO=-2,newcomer=()=>!prefs.begun&&!Object.keys(prefs.wins).length&&!Object.keys(prefs.best).length&&!prefs.mine.length&&!prefs.fires&&!prefs.legacy&&(!prefs.last||prefs.last.story===PRO)&&[0,1,2].every(i=>i===slot||!Object.keys(read(i).wins||{}).length)
// begun: 1 skipped the prologue, 2 finished it. Only finishers get the slower, quieter first stage.
const coached=()=>game.story===0&&prefs.begun===2&&!prefs.wins[1]
const novice=()=>game.story===PRO||coached()
// First time at the ferry stage: one new idea at a time. Show the hop itself, keep the side letter back until the stage is won.
function ferrying(){
 if(game.story!==2||prefs.begun!==2||prefs.wins[2]||replay)return false
 const p=game.init.slice()
 return !game.history.some(m=>{const far=Math.abs(m[1]-p[m[0]])===3;p[m[0]]=m[1];return far})
}
const hushed=()=>game.story===2&&prefs.begun===2&&!prefs.wins[2]
const stuck=()=>game.story===1&&prefs.begun===2&&!prefs.wins[1]&&!game.count
const taught=()=>novice()||stuck()||flyAt===game.count&&ferrying()
let flyAt=-1
let acted=0
function nextMission(){for(let i of campaign)if(!prefs.wins[i])return i;return 0}
function mission(id,skip=false,entry=depart(id)){
 if(id==null){overlay='ending';render();return}
 launch(id>=50?siege(id-50):id<5?opening(id):{story:id},entry)
 if(!skip&&id<50&&id%5===0){overlay='intro';render()}
}
let blocked=false,post=null
function sync(animate=true){
 focusCell=game.l&&game.s.p==null?Math.max(0,game.legal.indexOf(game.history.at(-1))):0;targeting=false
 post=paper(game)
 blocked=!replay&&!game.result&&game.count>0&&(game.l?stranded(game.l,game.s):game.limit&&game.hint()==null)
 A.layout(game.p,!animate);scenery.paint(game,animate)
 if(game.result==='win'){
  A.special=!!game.l;A.win=A.time;sound('win')
  if(!replay&&game.limit&&game.count===game.n)prefs.exact=true
  if(!replay&&game.story>=0){
   prefs.wins[game.story]=Math.min(game.count,prefs.wins[game.story]||Infinity)
   if(!game.helped)prefs.pure[game.story]=true
   const bill=settle(trail,game,post)
   if(game.story>=50&&bill&&bill.oil>=0){
    prefs.fires??={}
    prefs.fires[ch()]=Math.max(prefs.fires[ch()]||0,bill.lit)
   }
   if(post?.sent)prefs.mail=(prefs.mail||0)|(1<<post.i)
  }
  if(A.prologue)prefs.begun=2
  if(!replay&&game.story<0&&game.id>=0){let key=game.id+'-'+game.r;prefs.best[key]=Math.min(prefs.best[key]||Infinity,game.count);if(game.daily)prefs.daily=game.daily}
 }
 if(game.result==='lose'){result='lose';sound('alarm')}
 remember();render()
}
function launch(data,entry=data.trail??null){
 trail=entry
 clear();acted=A.time;game=restore(data,Game);A.prologue=game.story===PRO;game.helped=!!data.helped||game.story>=0&&prefs.assisted?.[game.story]===today();A.mode='play'
 const place=A.prologue?0:ch()
 scenery.set(place);A.room(place<0?prefs.env:chapters[place].room)
 sync(false)
 if(A.prologue||game.story===0&&!coached())guide()
 if(game.r&&!game.count&&!ferrying())say(terms()[game.r],4)
}
function startAt(id,daily='',selected=prefs.r){
 let {p,best}=book[id],r=daily?0:selected
 launch({p,id,n:best[r],r,daily,limit:daily?false:prefs.limit})
}
function guide(){
 if(game.result||replay)return
 acted=A.time
 if(ferrying()){
  const m=game.hint();flyAt=-1
  if(m&&Math.abs(m[1]-game.p[m[0]])===3){flyAt=game.count;select(m[0]);showHint=m;render()}
  return
 }
 if(game.story!==0&&!A.prologue&&!stuck())return
 let m=game.hint()
 if(m){select(m[0]);showHint=m;render()}
}
function move(m){
 if(m==null||!game.go(m))return false
 msgUntil=0;resetTip()
 select(-1);sound((game.l?['','water',m>=16?'hooves':'bolt','hooves','night','turn','ice','lamp','move','hooves'][ch()]:'move'),A.theme);acted=A.time;sync();if(!coached())guide();return true
}
function undo(){if(game.count&&!replay){result='';game.undo();select(-1);acted=A.time;sync();if(!coached())guide();sound('move',A.theme)}}
function assistance(){
 game.helped=true
 if(game.story>=0)(prefs.assisted??={})[game.story]=today()
 remember()
}
function hint(){
 if(game.result||replay||showHint!=null&&game.story!==0)return
 let m=game.hint()
 if(m==null)return say(L('此路不通，请悔棋','No route. Undo a move.'))
 assistance()
 if(game.l){showHint=m;render();predict(pos(6,m));sound('hint');return}
 select(m[0]);showHint=m;render();sound('hint')
 let d=m[1]-game.p[m[0]],j=Math.abs(d)>=4?(d>0?1:0):(d>0?3:2)
 say(name(m[0])+'  '+L(['向上','向下','向左','向右'][j],['up','down','left','right'][j])+'  '+(Math.abs(d)>=4?Math.abs(d)/4:Math.abs(d))+(m.length>2?L(' · 换防',' · Relay'):''),3)
}
function inspect(i){
 prefs.viewed=(prefs.viewed||0)|(1<<i);save()
 if(A.mode!=='inspect')from=A.mode
 A.mode='inspect';A.inspect=i;A.pitch=A.spin=0;A.drag=null;gesture=null;render()
}
function back(){
 if(overlay){overlay='';render()}
 else if(A.mode==='inspect'){A.mode=from;render()}
 else if(replay)launch(replay.before||replay.snap,trail)
 else home()
}
function demonstrate(){
 let steps=game.points?game.path():game.l?search(game.l,game.s):solve(game.p,game.r)
 if(!steps?.length)return
 assistance();let before=game.data()
 replay={before,snap:{...before,history:before.history.concat(steps)},next:A.time+.56}
 game.limit=false;paused=false;select(-1);msgUntil=0;render()
}
function beginReplay(){
 let snap=game.data();game=restore({...snap,history:[]},Game);result='';select(-1)
 replay={snap,next:A.time+.62};paused=false;sync(false)
}
let editStart
function editor(p){
 clear();scenery.set(-1);A.room(prefs.env);edit=(p||game.p).slice();editStart=edit.slice();chosen=edit.indexOf(-1);A.mode='edit';A.layout(edit,true);render()
}
function testBoard(){
 if(edit.includes(-1))return say(L('请放齐十枚棋子','Place all ten pieces'))
 if(edit[0]===13)return say(L('曹操已在关口','Cao Cao is already at the gate'))
 let r=prefs.r,sol=solve(edit,r)
 if(!sol)return say(L('此阵无解，请调整','No solution. Try another arrangement.'))
 prefs.mine=prefs.mine.filter(p=>''+p!==''+edit);prefs.mine.unshift(edit);prefs.mine.length=Math.min(24,prefs.mine.length)
 let p=edit;launch({p,r,n:sol.length,limit:prefs.limit});say(L('已存入自制棋谱 · 最短 ','Saved · Optimal ')+sol.length+L(' 步',' moves'))
}
function action(k){
 let [a,b]=k.split(':'),i=+b
 sound('tap')
 switch(a){
 case 'quality':case 'volume':case 'music':case 'keys':case 'font':prefs[a]=i;save();render();break
 case 'calm':case 'contrast':prefs[a]=!prefs[a];save();render();break
 case 'slot':if(i!==slot){slot=i;freshEnglish=en;prefs=profile(slot);en=prefs.en;A.finish(prefs.mat);save();home()}else back();break
 case 'mail':case 'letter':case 'bank':case 'credits':case 'slots':overlay=a;render();break
 case 'memory':mapIndex=i;overlay='memory';render();break
 case 'home':home();break
 case 'skip':prefs.begun||=1;prefs.last=null;save();home();break
 case 'back':back();break
 case 'play':if(canResume())launch(prefs.last);else mission(nextMission());break
 case 'route':mapIndex=Math.min(chapters.length-1,chapterOf(nextMission()));overlay='route';render();break
 case 'chapterGo':overlay='route';render();break
 case 'chapter':mapIndex=i;render();break
 case 'mission':mission(i);break
 case 'light':case 'march':{
  if(result!=='win')break
  if(A.prologue){mission(0,true,null);break}
  const entry=cross(trail,game,a==='light')
  if(a==='light'&&!entry)break
  const next=campaign[campaign.indexOf(game.story)+1]
  mission(next,false,entry||depart(next));break
 }
 case 'rest':overlay='rest';render();break
 case 'old':startAt(133,'',A.mode==='home'&&!overlay?0:prefs.r);break
 case 'daily':startAt(daily(),today());break
 case 'next':startAt((game.id+1)%144);break
 case 'level':startAt(i);break
 case 'book':page=game.id>=0&&A.mode!=='home'?Math.floor(game.id/24):0;overlay='book';render();break
 case 'page':page=i;render();break
 case 'help':case 'setup':overlay=a;render();break
 case 'rule':prefs.r=i;save();render();break
 case 'limit':prefs.limit=!prefs.limit;save();render();break
 case 'env':A.room(prefs.env=Number.isNaN(i)?(A.env+1)%3:i);save();render();break
 case 'mat':A.finish(prefs.mat=Number.isNaN(i)?(A.theme+1)%3:i);save();render();break
 case 'mute':toggle();render();break
 case 'lang':en=prefs.en=!en;save();msgUntil=0;render();break
 case 'undo':undo();break
 case 'again':if(edit){editor(editStart);break}launch({...(replay?.before??game.data()),helped:false,history:[]},trail);break
 case 'hint':hint();break
 case 'follow':move(showHint);break
 case 'replay':beginReplay();break
 case 'demo':demonstrate();break
 case 'speed':replay.fast=!replay.fast;render();break
 case 'pause':paused=!paused;render();break
 case 'view':inspect(sel<0?0:sel);break
 case 'prevFig':case 'nextFig':inspect((A.inspect+(a==='nextFig'?1:9))%10);break
 case 'edit':editor(A.mode==='home'?start:game.p);if(innerWidth/innerHeight<=1.12)say(L('点棋取下，再点左上格放置','Tap to lift, then tap its top left cell'),3);break
 case 'empty':edit=Array(10).fill(-1);chosen=0;A.layout(edit,true);render();break
 case 'pick':chosen=i;render();break
 case 'test':testBoard();break
 case 'mine':page=6;overlay='book';render();break
 case 'custom':{
  let p=prefs.mine[i],r=prefs.r
  if(!solve(p,r))return say(L('此规则无解，请换阵法','No route under this rule'))
  launch({p,r,limit:prefs.limit});break
 }
 case 'modify':editor(prefs.mine[i]);break
 case 'resetcam':A.yaw=A.tilt=0;A.zoom=1;break
 }
}
const path={
 sound:'M3 9h4l6-5v16l-6-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
 mute:'M3 9h4l6-5v16l-6-5H3z M16 9l6 6m0-6-6 6',
 back:'M11 4l-8 8 8 8M3 12h18',hint:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 4-4 5-4 9zM10 21h4',
 undo:'M4 4v7h7M4 11q4-8 12-5c7 3 6 14-4 14H9',again:'M4 11a8 8 0 1 1 2 7M4 5v6h6',
 book:'M2 4q5-1 10 2 5-3 10-2v15q-5-1-10 2-5-3-10-2zM12 6v15',view:'M17 17l5 5M3 10a7.5 7.5 0 1 0 15 0 7.5 7.5 0 1 0-15 0M7 10h7M10.5 6.5v7',
 setup:'M3 6h5m4 0h9M3 12h10m4 0h4M3 18h3m4 0h11M8 4h4v4H8zM13 10h4v4h-4zM6 16h4v4H6z',
 edit:'M3 21l5-1L21 7l-4-4L4 16zM14 6l4 4',day:'M3 5h18v16H3zM3 10h18M7 3v4m10-4v4M9 15l2 2 4-4',
 close:'M5 5l14 14M19 5L5 19',go:'M3 12h18M14 5l7 7-7 7',env:'M1 19L9 5l8 14H1M14 12l3-5 6 12h-6',mat:'M3 7l9-5 9 5-9 5zM3 7v10l9 5 9-5V7M12 12v10',
 help:'M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3v.4'
}
const finger='<svg viewBox="0 0 48 56"><path d="M17 31V9a5 5 0 0 1 10 0v15l11 3q5 2 4 8l-2 10q-1 7-8 7H22q-4 0-7-4L6 36q-2-4 1-6t6 1z"/></svg>'
function icon(k){return path[k]?'<svg viewBox="0 0 24 24"><path d="'+path[k]+'"/></svg>':''}
function btn(k,t,c='',ic='',desc=''){return '<button data-k="'+k+'" class="'+c+'" '+(desc?'aria-label="'+desc+'" data-tip="'+desc+'"':'')+'>'+icon(ic)+t+'</button>'}
const line='<div class="rule"></div>'
function top(){
 return '<nav>'+btn('setup',L('设置','Settings'),'','setup')+btn('mute','', '',mute?'mute':'sound',mute?L('开启声音','Sound on'):L('静音','Mute'))+btn('lang',L('EN','中文'))+btn('help','','','help',L('玩法','How to play'))+'</nav>'
}
function title(){
 let cont=canResume()
 return '<div id="home"><div class="title">'+(en?'<div class="roman">Huarong<br>Pass</div>':'<h1>华容道</h1>')+'<span class="mark">过关</span><small>'+L('赤壁十夜','Ten nights of flight')+'</small></div><div class="menu">'+btn('play',cont?L('继续前局','Resume'):L('入阵','Begin'),'red')+'<div>'+btn('route',L('十夜','Story'),'','env')+btn('book',L('棋谱','Levels'),'','book')+btn('daily',L('每日一题','Daily'),'','day')+btn('edit',L('布阵','Create'),'','edit')+'</div></div></div>'+top()+'<footer>'+btn('slots',L('存档 ','Book ')+(slot+1))+btn('bank',L('行囊','Relics'))+btn('old',L('经典局 · 横刀立马','Classic opening'),'','go')+'</footer>'
}
function bar(){
 return '<header>'+btn('home',L('归匣','Home'),'','back')+btn('rest',L('暂停','Pause'),'','pause')+'</header>'+top()
}
function inspectUI(){
 let i=A.inspect,style=L(['珠旒高冠，白面细目','青巾赤面，美髯垂胸','豹眼虬髯，双焰冲冠','银盔朱缨，素面剑眉','象牙金盔，赭面短髭','紫盔霜髯，老将当先'][i]||'铜盔束发，轻装先行',
 ['Ivory face and beaded crown','Green silk and flowing beard','Fierce eyes and coiled beard','Silver helm and red plume','Ivory horns and amber lacquer','Violet crest and silver beard'][i]||'Bronze helm and light armour')
 return '<header>'+btn('back',L('收起','Return'),'','back')+'</header>'+top()+'<section class="folio specimen"><small>'+L('赏 玩','Collection')+'　'+pad(i+1)+' / 10</small><h2>'+name(i)+'</h2>'+line+'<p>'+style+'</p><p>'+(TOUCH?L('手指拖动转看','Drag to turn'):L('拖动转看 · 滚轮缩放','Drag to turn · Scroll to zoom'))+'</p><div class="row">'+btn('prevFig','','','back',L('上一枚','Previous'))+btn('mat',materials()[A.theme],'','mat')+btn('nextFig','','','go',L('下一枚','Next'))+'</div></section>'
}
function editorUI(){
 return bar()+'<section class="folio edit"><h2>'+L('布阵','Arrange')+'</h2><p>'+L('点盘上棋子取下，选下方棋子后点左上格放置。','Tap a tile to lift it. Choose a piece, then tap its top left cell.')+'</p><div class="picks">'+names.map((n,i)=>btn('pick:'+i,name(i),chosen===i?'on':edit[i]>=0?'placed':'')).join('')+'</div><div class="row">'+btn('empty',L('清空','Clear'))+btn('mine',L('自制谱','Saved'))+btn('test',L('验阵开局','Test & play'),'red')+'</div></section>'
}
const mailed=i=>!!(prefs.mail&(1<<i))
const inbox=()=>posts.filter((_,i)=>mailed(i)).length
const envelope='<svg viewBox="0 0 24 18"><rect x="1" y="1" width="22" height="16" rx="2"/><path d="M2 3L12 11 22 3"/></svg>'
function ribbon(){
 if(!post||replay||game.result||hushed())return ''
 const {i,met,lost}=post
 let status=mailed(i)&&!trail?L('家书已寄','Letter sent'):lost?L('错过家书 · 可悔棋','Missed letter · Undo to retry'):L('家书　','Side · ')+txt(letters[i][0])
 return btn('letter',envelope+status,'mailbar'+(lost?' missed':met||mailed(i)&&!trail?' sealed':''))
}
function receipt(){
 if(!post)return ''
 if(!post.sent)return mailed(post.i)?'':'<small>'+L('家书未寄 · 可重来','Letter missed · Optional retry')+'</small>'
 return '<div class="receipt">'+envelope+' '+L('家书 ','Letters ')+inbox()+'/10　'+txt(letters[post.i][1])+(inbox()===10?btn('mail',L('读回信','Read reply')):'')+'</div>'
}
function correspondence(){
 return '<small>'+L('丁兵家书　','Letters home　')+inbox()+'/10</small><h2>'+L('纸短情长','From the road')+'</h2>'+line+
 (inbox()===10?'<blockquote>'+txt(reply)+'</blockquote>':'<p>'+L('随军送信。十封寄齐，便有回音。选一封可重开该节，会替换断点。','Send ten letters to get a reply. Choose one to restart its stage and replace the current save point.')+'</p>')+
 posts.map((id,i)=>btn('mission:'+id,'<b>'+pad(i+1)+'　'+txt(chapters[i].parts[id%5])+'</b><span>'+txt(letters[i][mailed(i)?1:0])+'</span>',mailed(i)?'sent':'' )).join('')+btn('bank',L('行囊','Keepsakes'))
}
function objectives(){
 if(!game.points)return ''
 let [done,total]=game.rings, patrol=sentries(ch(),game.count).length
 return '<div class="orders">'+
  '<span class="coin">'+(ch()===7?L('灭灯','Out'):L('金环','Rings'))+' '+done+'/'+total+'</span>'+
  (game.jade?'<span class="jade">'+L('玉印 ','Jade ')+(game.mask&1)+'/1</span>':'')+
  (patrol?'<span class="cross">'+L('禁落','Avoid')+'</span>':'')+'</div>'
}
const arrivals=[
 ['离岸','Cast off'],['靠岸','Ashore'],['退敌','Repelled'],['过滩','Across'],['隐踪','Unseen'],
 ['桥成','Linked'],['粮归','Supplied'],['灯灭','Darkness'],['填泥','Road laid'],['放行','Passage']
]
function fireLine(){
 const b=settle(trail,game,post)
 if(!b||replay)return ''
 const credit=post?'<em>'+L('　寄信 +',' · Mail +')+grants[post.i]+'</em>':''
 return '<span class="fuel">'+L('油 ','Oil ')+b.oil+L('　烽 ',' · ')+b.lit+'/5'+credit+'</span>'
}
function fireChoice(){
 const b=settle(trail,game,post)
 if(!b)return ''
 const final=game.story>=50
 const fires=Array.from({length:5},(_,i)=>'<i class="'+(i<b.lit?'burning':'')+'"></i>').join('')
 const label=L('余油 ','Oil ')+b.oil+(b.gift?L('（寄信 +',' (mail +')+b.gift+L('）',')'):'')
 const notice=b.oil<0?L('油尽，重来可挽回。前行结束护灯。','Out of oil. Retry or leave the trail.'):
  final?(b.lit===5?L('五烽齐明，后队循火而归。','Five fires bring the column home.'):L('后队见到 '+b.lit+' 处烽火。','The column sees '+b.lit+' fires.')):
  b.canLight?btn('light',L('点烽前行　耗油 2','Light & go · 2 oil'),'kindle'):L('不足两份，留油前行。','Too little oil to light a fire.')
 return '<div class="signals"><div><span>'+label+'</span><span class="fires" aria-label="'+b.lit+'/5">'+fires+'</span></div>'+notice+'</div>'
}
// What waits behind the red button: the next board in miniature.
function onward(id){
 const {p,n}=opening(id)
 return btn('march',diagram(p)+'<span>'+L('下一关　','Next · ')+txt(chapters[0].parts[id])+'<small>'+L('最短 '+n+' 步',n+' moves')+'</small></span>','red ahead')
}
function prologueUI(){
 if(result)return bar()+'<section class="folio result night0"><h2>'+L('出关','Free!')+'</h2><p>'+L('曹操上了岸，亲兵还困在着火的船上。','He made it ashore. His guards are still on the burning ships.')+'</p>'+onward(0)+'<div class="row">'+btn('again',L('再来一次','Play again'))+'</div></section>'
 const out=game.p[0]+4===13&&[17,18].every(k=>at(k)<0)
 return '<header>'+btn('skip',L('跳过','Skip'))+'</header><nav>'+btn('mute','','',mute?'mute':'sound',mute?L('开启声音','Sound on'):L('静音','Mute'))+btn('lang',L('EN','中文'))+'</nav>'+
 '<div class="hail"><div class="title">'+(en?'<div class="roman">Huarong<br>Pass</div>':'<h1>华容道</h1>')+'</div><p class="cue">'+(out?L('放曹操出关','Now slide him out the gate'):L('推开小兵，给曹操让路','Slide the guards aside to free the warlord'))+'</p></div>'
}
function gameUI(){
 if(A.prologue)return prologueUI()
 let {count,n,id,daily,r,limit}=game
 const warning=L('已无解 · 悔棋 Z 或重来 R。本次提醒不算提示。','No route · Undo (Z) or reset (R). Warning is free.')
 let title=daily?L('每日一题','Daily'):id===133?L('横刀立马','Blockade'):id<0?L('自制局','Custom'):vol()[Math.floor(id/24)]
 let tag=daily||((id<0?'':L('第 ','No. ')+pad(id+1,3)+L(' 局','')+'　')+rules()[r])
 if(game.story>=0){
  let a=chapters[ch()],j=game.story>=50?5:game.story%5
  title=txt(j===5?orders[ch()]:a.parts[j]);tag=L('第'+cnNum[ch()]+'夜　'+(j===5?'决阵':'第'+cnNum[j]+'关'),'Night '+(ch()+1)+'　'+(j===5?'Final':'Stage '+(j+1)))+'　'+txt(a.title)
  if(result&&result!=='demo'){
   let won=result==='win',next=won&&!trail&&game.story<4
   let reason=game.s?.air===0?L('落水兵沉没','Swept away'):game.s?.drowned?L('冰面破裂','Ice broken'):game.s?.favour<0?L('情分已尽','No favour left'):null
   return bar()+'<section class="folio result night'+ch()+'"><small>'+tag+'</small><h2>'+(won?txt(arrivals[ch()]):reason?reason:game.l?[null,null,L('追兵破堤','Overrun'),L('孤立无援','Stranded'),L('灯下现身','Spotted'),null,L('困在薄冰','Trapped'),null,L('车陷死角','Cornered')][ch()]||L('受困','Trapped'):ch()===2?L('合围','Cut off'):L('火及船尾','Overrun'))+'</h2>'+line+(won&&j===5?'<p>'+txt(a.ending)+'</p><small>'+L('拾得　','Found ')+txt(a.relic)+'</small>':'')+receipt()+'<p>'+count+L(' 步',' moves')+(won&&!game.helped?L('　独破','　Solo'):won?L('　借助','　Assisted'):'')+'</p>'+(won?fireChoice():'')+(won&&next?onward(game.story+1):'')+'<div class="row">'+btn('again',L('重来','Retry'))+(won?btn('replay',L('回放','Replay'))+(next?'':btn('march',game.story===59?L('尾声','Finale'):settle(trail,game,post)?.canLight?L('留油前行','Save oil'):L('前行','Next'),'red')):btn('undo',L('悔棋','Undo'),'red'))+'</div></section>'
  }
 }
 if(result==='demo')return bar()+'<section class="folio result"><small>'+tag+'</small><h2>'+L('推演完毕','End of line')+'</h2>'+line+'<p>'+L('余局最短 ','Remaining path · ')+(game.count-replay.before.history.length)+L(' 步',' moves')+'</p>'+btn('back',L('返回原局','Resume puzzle'),'red')+'</section>'
 if(result)return bar()+'<section class="folio result"><small>'+tag+'</small><h2>'+ (result==='lose'?L('步尽','Out of moves'):n===count?L('妙手出关','Perfect'):L('破阵','Escaped'))+'</h2>'+line+'<p>'+count+L(' 步 · 最短 ',' moves · Best ')+n+'</p><div class="row">'+(result==='lose'?btn('undo',L('悔棋','Undo'),'','undo'):btn('replay',L('回放','Replay')))+btn('again',L('重来','Retry'))+(result==='win'?btn(id<0?'edit':'next',id<0?L('布阵','Edit'):L('下一局','Next'),'red'):'')+'</div></section>'
 if(game.l){
  let label=game.l.info?.(game.s)
  if(game.s.fire!=null){
   const lit=game.s.fire&(1<<game.s.p)
   label=[label[0]+(lit?' · 脚下亮':' · 脚下暗'),label[1]+(lit?' · On':' · Off')]
  }
  let help=txt(game.l.rule)
  if(ch()===9&&game.s.debt<0&&game.story>=48&&!game.l.grace)help=L('恩已还。让关羽站上玉印，曹操走向军旗。','Debt repaid. Lead Guan to jade and Cao to the flag.')
  if(game.story===14&&game.s.t===2)help=L('贯穿！点同列最近者，一箭射中整列。也可换位。','Piercing shot! Shoot the nearest to hit the whole file, or move.')
  const controls=TOUCH?L('点亮着的格子走，按住先看落点','Tap a lit square · hold to preview'):game.s.p==null?L('方向键选格　回车确认','Arrows select · Enter confirms'):ch()===2?L('左右换位　回车放箭','Left / right to move · Enter to shoot'):game.legal.includes(game.s.p)?L('方向键走位　回车等候','Arrows to move · Enter to wait'):L('方向键走位　Tab 预览　回车确认','Arrows move · Tab previews · Enter confirms')
  if(game.s.air===1&&game.s.rescue.length)help=L('最后一口气！这步必须停在金环上。','Last breath! Land on a ring now.')
  if(game.s.air&&!game.s.rescue.length)help=game.story===51?L('人已救齐。水流仍会反向，点船等潮，停到旗上。','All aboard. Currents still flip. Tap to wait. Reach the flag.'):L('人已救齐。沿水流漂到红旗。','All aboard. Ride the current to the flag.')
  if(game.s.favour===0&&game.s.debt<0)help=L('情分已尽，绿将不能再受阻。红到旗，绿归玉。','No favours left. Green must move. Red to flag, green to jade.')
  if(ch()===4)help+=L(' 红框勿走。',' Avoid red frames.')
  if(blocked)help=warning
  let acts=replay?btn('pause',paused?L('继续','Resume'):L('暂停','Pause'))+btn('speed',replay.fast?'2×':'1×')+btn('back',L('返回','Back')):btn('undo',L('悔棋','Undo'),'','undo')+btn('again',L('重来','Reset'),'','again')+btn(showHint!=null?'follow':'hint',showHint!=null?L('走此步','Move'):L('提示','Hint'),'','hint')+btn(showHint!=null?'demo':'help',showHint!=null?L('推演','Solve'):L('军令','Orders'),'','help')
  return bar()+'<section class="folio play"><div class="head"><small>'+tag+'</small><h2>'+title+'</h2>'+fireLine()+'</div>'+line+'<div class="counts"><span>'+L('步数 ','Moves ')+'<b>'+count+'</b>　'+L('最短 ','Best ')+n+'</span><span>'+(label?txt(label):'')+'</span></div><p class="status'+(blocked?' warning':'')+'">'+(replay?L('回放','Replay')+' '+count+' / '+replay.snap.history.length:help)+'</p>'+ribbon()+'<div class="commands">'+acts+'</div></section>'+(replay?'':'<div class="bottom">'+controls+(game.s.p!=null?L('　长按人物端详',' · Hold figure to inspect'):'')+'</div>')
 }
 let status=showHint&&flyAt===count&&ferrying()?L('小兵能从左边飞到右边','Guards can hop from edge to edge'):replay?(replay.before?L('推演中','Solution'):L('回放中','Replay'))+' · '+count+' / '+replay.snap.history.length:showHint?L('按箭头移棋','Follow the arrow'):sel>=0?name(sel)+' · '+(game.legal.some(m=>m[0]===sel||m[2]===sel)?L('选中','Selected'):L('无路','Blocked')):L('移曹操至下方朱门','Slide Cao Cao to the red gate')
 if(!replay&&game.story>=0){
  if(game.points){
   status=orders[ch()][en?3:2]
   if(ch()===2)status=L('合围倒数 '+(game.budget-count)+' 步。兵取新环加八步，集齐出关。','Cut off in '+(game.budget-count)+' moves. Each new ring buys 8. Take both and escape.')
   if(game.complete)status=ch()===5?L('桥已通，关羽不可离开玉印。护送曹操出关。','Bridge ready. Keep Guan on jade. Escort Cao out.'):ch()===7?L('灯已灭。小兵别再踩灯，护送曹操出关。','Lamps out. Avoid relighting them. Escort Cao out.'):L('锁已开，护送曹操到朱门。','Unlocked. Slide Cao Cao to the gate.')

  }else if(game.story===0)status=showHint&&en&&coached()?'Try this one':showHint?name(showHint[0])+'　'+L('向','Slide ')+L(['上','下','左','右'],['up','down','left','right'])[dirs.indexOf(showHint[1]-game.p[showHint[0]])]+L(showHint[0]===0?'拖一格出关':'拖一格，给曹操开路',' one square'):L('腾出下方两格，让曹操过朱门','Clear both bottom tiles for Cao Cao')
  else if(!showHint)status=game.story===4?L('火线还剩 '+(game.budget-count)+' 步，赶往朱门','Fire reaches you in '+(game.budget-count)+' moves'):r?terms()[r]:L('挪开底行小兵，曹操下移出关','Clear the bottom row. Slide Cao Cao down.')
 }
 if(blocked)status=warning
 let actions=replay?btn('pause',paused?L('继续','Play'):L('暂停','Pause'))+btn('speed',replay.fast?'2×':'1×')+btn('back',replay.before?L('原局','Exit'):L('退出回放','End replay')):btn('undo',L('悔棋','Undo'),!count?'dim':'','undo',L('撤回一步 · Z','Undo · Z'))+btn('again',L('重来','Reset'),'','again',L('还原棋局 · R','Restart · R'))+btn(showHint?'follow':'hint',showHint?L('走此步','Move'):L('提示','Hint'),'','hint',L('最优下一步 · H','Optimal move · H'))+ (coached()?'':showHint?btn('demo',L('推演','Solve'),'','go',L('演示最短走法，保留原局','Preview the shortest path')):btn('view',L('端详','Inspect'),'','view',L('长按棋子转看','Hold a piece to inspect')))
 return bar()+'<section class="folio play"><div class="head"><small>'+tag+'</small><h2>'+title+'</h2>'+fireLine()+'</div>'+line+'<div class="counts"><span>'+L('步数','Moves')+' <b>'+pad(count,Math.max(2,String(count).length))+'</b></span><span>'+L('最短','Best')+' <b>'+n+'</b></span>'+(limit?'<span class="deadline">'+L('限步 ','Limit ')+'<b>'+(game.budget??n)+'</b></span>':'')+'</div>'+objectives()+'<p class="status'+(blocked?' warning':'')+'">'+status+'</p>'+ribbon()+'<div class="commands">'+actions+'</div></section>'+(coached()?'':'<div class="bottom">'+btn('resetcam',game.points&&[1,3,6].includes(ch())?L('选兵看落点  ·  箭头是走法  ·  虚线是最终停位','Select a guard  ·  Arrow to move  ·  Dashed circle to stop'):(TOUCH?L('拖动棋子  ·  点棋再点空格也行  ·  长按端详','Drag, or tap a piece then a gap  ·  Hold to inspect'):L('拖动棋子  ·  Tab 选棋  ·  方向键走棋  ·  长按端详','Drag  ·  Tab to select  ·  Arrows to slide  ·  Hold to inspect')))+'</div>')
}
function choices(a,arr,on){return '<div class="opts">'+arr.map((s,i)=>btn(a+':'+i,s,i===on?'on':'')).join('')+'</div>'}
function diagram(p){
 return '<svg class="diagram" viewBox="0 0 40 50">'+p.map((k,i)=>'<rect x="'+(k%4*10+.7)+'" y="'+((k>>2)*10+.7)+'" width="'+(10*w[i]-1.4)+'" height="'+(10*h[i]-1.4)+'" rx="1.3" fill="'+(i===0?'#db5734':i===1?'#70b6a2':i<6?'#c6ac76':'#efe0bb')+'"/>').join('')+'</svg>'
}
const cnNum='一二三四五六七八九十'
function route(){
 const a=chapters[mapIndex]
 let stages=[...a.parts,orders[mapIndex]]
 let list=stages.map((t,j)=>{
  let id=j<5?mapIndex*5+j:50+mapIndex
  return btn('mission:'+id,'<span>'+ (j===5?L('决阵','Final'):L('第'+cnNum[j]+'关','Stage '+(j+1)))+'</span>'+(posts[mapIndex]===id?envelope:'')+txt(t)+'<small>'+(prefs.wins[id]?prefs.wins[id]+L(' 步',' moves')+(prefs.pure[id]?L('　独破',' Solo'):''):j===5?(levels[id-5]?L('机关战','Trial'):L('十子阵','Blockade')):'')+'</small>',j===5?'decide':'')
 }).join('')
 let route=chapters.map((v,i)=>btn('chapter:'+i,'<i style="background-position:'+i/9*100+'% 0"></i><span>'+txt(v.title)+'</span>'+(prefs.wins[50+i]?'<em>◆</em>':''),mapIndex===i?'chosen':'')).join('')
 return '<h2>'+L('败走华容','The retreat')+'</h2><div class="routeMap">'+route+'</div><div class="journey"><div><small>'+L('第'+cnNum[mapIndex]+'夜','Night '+(mapIndex+1))+'</small><h2>'+txt(a.title)+'</h2><p>'+txt(a.opening)+'</p><small>'+L('护灯　从第一关连走　最高 ','Fires · Start at stage 1 · Best ')+(prefs.fires?.[mapIndex]||0)+'/5</small></div><div class="stops">'+list+'</div></div>'
}
function bank(){
 let list=medals(prefs,en),unlocked=list.filter(a=>a[0]).length
 return '<small>'+L('勋印','Honours')+'　'+unlocked+' / '+list.length+'</small>'+btn('mail',envelope+L('家书 ','Letters ')+inbox()+'/10','inbox')+'<h2>'+L('行囊','Keepsakes')+'</h2><p>'+L('每夜末节得遗物。每节独破得章印。用提示或推演后，该节次日重开才可独破。','Finales grant relics. Solve all six solo for a seal. After hints or Solve, restart that stage tomorrow for solo credit.')+'</p><div class="relics">'+chapters.map((c,i)=>btn('memory:'+i,(prefs.wins[i+50]?txt(c.relic):'◇ '+txt(c.title)),prefs.wins[i+50]?'ink':'dim')).join('')+'</div>'+line+'<div class="seals">'+list.map(([ok,s])=>'<span class="'+(ok?'ink':'dim')+'">'+(ok?'◆ ':'◇ ')+s+'</span>').join('')+'</div>'
}
function slots(){
 return '<h2>'+L('存档','Saves')+'</h2>'+line+'<p>'+L('每步自动保存。切换至另一册可独立游戏。','Every move is saved. Select a different book for a separate journey.')+'</p><div class="stops">'+[0,1,2].map(i=>{
  let p=read(i)
  return btn('slot:'+i,L('第 '+(i+1)+' 册','Book '+(i+1))+'　'+Object.keys(p.wins||{}).length+' / 60 <small>'+(i===slot?L('使用中','Active'):p.last?L('切换','Switch'):L('新档','New'))+'</small>',i===slot?'ink':'')
 }).join('')+'</div>'
}
function settings(){
 const opt=(title,key,array,index)=>'<p>'+title+'</p>'+choices(key,array,index)
 let r='<h2>'+L('设置','Settings')+'</h2><div class="row">'+btn('slots',L('存档 ','Book ')+(slot+1))+btn('bank',L('行囊','Relics'))+btn('credits',L('制作','Credits'))+'</div>'
 r+=opt(L('画质','Quality'),'quality',[L('自动','Auto'),L('节能','Low'),L('精细','High')],prefs.quality)
 for(let [name,k] of [[L('音量','Volume'),'volume'],[L('音乐','Music'),'music']])r+=opt(name,k,['0','25','50','75','100'],prefs[k])
 r+=opt(L('字幕字号','Subtitles'),'font',['A','A+','A++'],prefs.font)
 if(!TOUCH)r+=opt(L('键位','Controls'),'keys',[L('方向键','Arrows'),'W A S D'],prefs.keys)
 r+='<div class="row">'+btn('contrast',(prefs.contrast?'◆ ':'◇ ')+L('色弱辅助','Contrast'))+btn('calm',(prefs.calm?'◆ ':'◇ ')+L('减少晃动','Less motion'))+'</div>'
 r+=opt(L('案头','Setting'),'env',places(),A.env)+opt(L('棋身材质','Tile material'),'mat',materials(),A.theme)
 return r
}
function applyPrefs(){
 score(A.prologue?0:game.story>=0&&A.mode==='play'?ch():10,prefs.volume/4,prefs.music/4)
 A.quality(prefs.quality);A.calm=prefs.calm
 document.documentElement.style.setProperty('--subs',1+.13*prefs.font)
 document.documentElement.classList.toggle('contrast',!!prefs.contrast)
 document.documentElement.classList.toggle('still',!!prefs.calm)
}
function credits(){
 return '<h2>'+L('制作名单','Credits')+'</h2>'+line+'<p>'+L('策划、美术、程序、原创配乐　过关制作组 / Codex','Design, art, code, score · Pass Studio / Codex')+'</p><p>'+L('故事据三国演义改编，沿途机关与对话为虚构。','An original adaptation of Romance of the Three Kingdoms. Encounters and dialogue are fictional.')+'</p><p>Three.js　MIT<br>Ma Shan Zheng　OFL<br>Zhuque Fangsong　OFL</p>'+btn('home',L('归匣','Home'),'red')
}
function epilogue(){
 let all=Object.keys(prefs.wins).length===60
 return '<small>'+L('尾声　华容道','Epilogue')+'</small><h2>'+L('雪落无声','Quiet snow')+'</h2>'+line+'<p>'+L('关羽回营请罪。雪把车辙一点点盖住。多年以后，还有人说起这道关口，记得的却是一个人如何让开了路。','Guan Yu returns to answer for his choice. Snow erases the wheel marks. Years later, people remember the warrior who stepped aside.')+'</p><p>'+(all?L('十夜已尽，六十节全破。','All sixty encounters cleared.'):L('归匣后可继续未破的章节。','Return to finish the remaining nights.'))+'</p><div class="row">'+btn('bank',L('行囊','Keepsakes'))+btn('credits',L('制作名单','Credits'),'red')+'</div>'
}

const tactics=()=>game.l?.breath?L('每划或等一拍耗一口气。只看漂移后的落点，最后一口气落环仍可救人。红框会沉没。','Each stroke or wait spends one breath. Only your final landing counts. A last-breath rescue works. Red borders mean drowning.'):game.l?.grace?L('关羽遇墙或石停步才扣情分。预览中红虚线代表他会停步，红框代表此步会败。','Spend favour only if green meets a wall or rock. A red dashed circle previews a blocked reply. Red corners mean defeat.'):game.s?.sunk!=null?L('裂石有金色裂纹。离开后变成黑坑，再不能落脚。先想好从哪一侧跳救。','Gold cracks mark fragile stones. Leaving one makes a permanent hole. Plan the takeoff side of each jump.'):game.s?.tracks!=null?L('金色裂纹变红后，再停就会落水。可以滑过。先反推最后一袋粮从哪里滑来。','Gold cracks turn red after a stop. Stop there again and you fall through. Sliding over is safe.'):game.story===56?L('两人轮流，先把一人停在粮袋旁，另一人便有了刹车的地方。','Park one beside a sack so the other can brake there.'):game.story===54?L('留意脚下。红将走开时，绿将会走进那个格子。','Watch the tile under red. Green takes that square as red leaves.'):game.story===52?L('敌进倒数归零时追兵前进。每波第一箭默认单射。换位才能蓄力。','Riders advance at zero. Move to load a piercing shot. Each wave starts unloaded.'):game.s?.turn!=null?L('被救走的小兵不再挡路。救完最后一人，再让两位领队轮流走。','A rescued man clears his tile. After the last rescue, take turns walking.'):game.s?.fire!=null?L('亮圈是当前位置。只能走到相邻灯。按住预览变换。','Move the halo to a neighbour. Hold to see the lights that flip.'):[
 (TOUCH?L('拖得长一点，可优先走远格。','A longer drag takes the far move.'):L('长拖或按住 Shift 再按方向键可优先走远格。','Long drag or hold Shift and use an arrow for the far move.')),
 L('只有最终停稳的格子算救人。悬停或按住查看漂移落点，岸边可以挡住水流。','Only your final stop counts. Hover or hold to see where you drift. Rocks and banks stop the current.'),
 L('敌进倒数每步减一，归零时所有追兵前进。移弩也要一步。','Every action costs a beat, even moving the bow. All riders advance at zero.'),
 L('先算最后一步从哪边跳到旗上，再决定从哪头救起。','Plan the last leap onto the flag first.'),
 L('红叉向右循环。铜圈是上一拍的位置。只避红叉，重叠也要避开。','Crosses cycle right. Bronze pools mark the previous sweep.'),
 L('横直板两转复原，弯榫四转复原。先从两岸各往内接一段。','Two turns reset a straight span, four a bend. Work from both pins.'),
 L('越过粮袋不会拾取。反推从何处出发才能靠墙停稳。','Crossing a sack does not collect it. Work back from a wall.'),
 L('同一盏灯按两次抵消。按住可预览相连灯盏。','Two taps cancel out. Hold to see the affected lamps.'),
 L('填上的车仍能移动。避开不是泥坑的死角。','You can move a covered cart again. Avoid unmarked corners.'),
 L('按住目的地可预览关羽落脚处。借墙挡住一人，另一人就能单走。','Hold a destination to preview Guan. Use a wall to move just one man.')
][ch()]
function panel(){
 if(!overlay)return ''
 let close=btn('back','','close','close',L('关闭','Close')),content=''
 if(overlay==='setup')content=settings()
 else if(overlay==='bank')content=bank()
 else if(overlay==='mail')content=correspondence()
 else if(overlay==='letter'&&post){
  const i=post.i
  content='<small>'+L('丁兵家书　','Letters home　')+pad(i+1)+'/10</small><h2>'+txt(chapters[i].parts[game.story%5])+'</h2>'+line+'<p>'+txt(letters[i][0])+'</p>'+(trail?'<p>'+L('寄信补油 ','Oil on delivery +')+grants[i]+'</p>':'')+'<p>'+L('可选。满足此约并过关，便能寄出家书。最短步数、提示与推演只管主线。十封寄齐，到行囊读回信。','Optional. Fulfil this promise and win to send a letter. Best, hints and previews solve the main route only. Find all ten for a reply in Keepsakes.')+'</p>'+(mailed(i)?'<blockquote>'+txt(letters[i][1])+'</blockquote>':'')+btn('back',L('继续','Resume'),'red')
 }
 else if(overlay==='credits')content=credits()
 else if(overlay==='slots')content=slots()
 else if(overlay==='ending')content=epilogue()
 else if(overlay==='memory'){
  let c=chapters[mapIndex],won=prefs.wins[mapIndex+50]
  content='<small>'+txt(c.title)+'</small><h2>'+(won?txt(c.relic):'◇')+'</h2><p>'+txt(won?c.ending:c.opening)+'</p><div class="row">'+btn('bank',L('返回','Return'))+btn('chapterGo',L('重访','Visit'),'red')+'</div>'
 }
 else if(overlay==='help'&&game.points&&A.mode==='play')content='<h2>'+txt(orders[ch()])+'</h2>'+line+'<p>'+orders[ch()][en?3:2]+'</p><p>'+L('让棋子落在标记所在的格子上。金环归甲乙丙丁，玉印归关羽左端。开锁与曹操占住底部中央须同时满足。'+(TOUCH?'长拖可走远格。':'可长拖或 Shift 加方向键走远格。')+'','Land guards on gold rings and the left end of Guan on jade. Meet all objectives with Cao at bottom centre. '+(TOUCH?'Use a long drag to go far.':'Use a long drag or Shift + arrow to go far.')+'')+'</p>'+btn('back',L('明白','Ready'),'red')
 else if(overlay==='help'&&game.l&&A.mode==='play')content='<h2>'+txt(chapters[ch()].title)+'</h2>'+line+'<p>'+txt(game.l.rule)+'</p><p>'+tactics()+'</p><p>'+(TOUCH?L('点亮着的格子走，点自己原地等候。按住可先看落点。','Tap a lit square to move, tap yourself to wait. Hold to preview.'):L('方向键走位，回车等候或放箭。榫木与原地灯阵用方向键选格，回车确认。Tab 逐格预览。','Arrows move. Enter waits or fires. On fixed switches use arrows then Enter. Tab previews targets.'))+'</p>'+btn('back',L('继续','Resume'),'red')
 else if(overlay==='route')content=route()
 else if(overlay==='rest')content='<h2>'+L('歇兵','Rest')+'</h2>'+line+'<div class="commands">'+btn('back',L('继续','Resume'),'red')+btn('again',L('重来','Retry'))+btn('route',L('十夜','Story'))+btn('book',L('棋谱','Levels'))+btn('setup',L('设置','Settings'))+btn('home',L('归匣','Home'))+'</div>'
 else if(overlay==='intro'){
  let a=chapters[ch()]
  content='<small>'+L('第 '+pad(ch()+1)+' 夜','Night '+pad(ch()+1))+'</small><h2>'+txt(a.title)+'</h2>'+line+'<p>'+txt(a.opening)+'</p><small>'+L('可选 · 护灯。六关共用八份余油，超出最短一步耗一份。寄信补油，过关点烽耗两份。决阵后余油不为负，才记烽数。','Optional · Share 8 oil across six stages. Each move over best costs 1. Mail adds oil. Light a fire for 2 after a win. Finish with at least 0 to score.')+'</small><p></p>'+btn('back',L('启程','March'),'red','go')
 }
 else if(overlay==='book'){
  let nums=book.slice(page*24,page*24+24).map(({best},j)=>{
   let id=j+page*24,score=prefs.best[id+'-'+prefs.r]
   return btn('level:'+id,diagram(book[id].p)+'<span><b>'+pad(id+1,3)+'</b> <small>'+best[prefs.r]+L(' 步','')+'</small></span>'+(score?'<em>'+L('破','•')+score+'</em>':''),score?'done':'')
  }).join('')
  let custom=prefs.mine.map((p,i)=>'<div>'+btn('custom:'+i,diagram(p)+pad(i+1))+btn('modify:'+i,'','','edit',L('修改','Edit'))+'</div>').join('')
  let cleared=book.filter((_,id)=>prefs.best[id+'-'+prefs.r]).length
  content='<div class="bookhead"><h2>'+L('棋谱','Levels')+'</h2><span>'+L('已破 ','Solved ')+cleared+' / 144</span></div><div class="formula">'+choices('rule',rules(),prefs.r)+'<p>'+terms()[prefs.r]+'</p></div>'+choices('page',[...vol(),L('自制','Saved')],page)+'<div class="levels">'+(page===6?custom||btn('edit',L('去布阵','Create')):nums)+'</div><div class="row">'+btn('limit',(prefs.limit?'◆ ':'◇ ')+L('限步挑战','Exact limit'))+btn('old',L('横刀立马','Classic'))+btn('daily',L('每日一题','Daily'))+'</div>'
 }else{
  content='<h2>'+L('过关之法','How to play')+'</h2>'+line+'<p>'+L('让曹操占住底部中央四格，铜锁便会退开。拖动棋子，'+(TOUCH?'或先选棋子再点空格。走错了点悔棋，想不出点提示。':'或先选棋子再点空格。方向键移动，Z 悔棋，H 提示。')+'','Move Cao Cao into the bottom four central squares. Drag or tap a piece and an empty cell.'+(TOUCH?' Undo and Hint are on the panel.':' Use arrow keys to slide, Z to undo, H for hints.')+'')+'</p><p>'+L('长按端详。拖桌面转镜，双击桌面归位。在棋谱选规则和限步挑战，限步用尽仍未过关即败。','Hold to inspect. Drag the table to turn. Double tap to recenter. Select rules in Levels. In limit mode, solve in the minimum moves or lose.')+'</p>'+rules().map((r,i)=>'<p><b>'+r+'</b>　'+terms()[i]+'</p>').join('')
 }
 return '<article class="'+overlay+'">'+close+content+'</article>'
}
function render(){
 applyPrefs()
 if(tip.dataset.hover)resetTip()
 document.documentElement.lang=en?'en':'zh'
 document.body.className=A.mode+(A.mode==='play'&&novice()?A.prologue?' prologue novice':' novice':'')+(en?' english':'')+(A.win>=0?' escaped':'')
 main.innerHTML=A.mode==='home'?title():A.mode==='inspect'?inspectUI():edit?editorUI():gameUI()
 modal.innerHTML=panel();modal.hidden=!overlay
 updateMarkers()
 if(game.l&&game.s.p==null&&!overlay&&!game.result&&showHint==null&&A.mode==='play')cycleTarget(0)
 if(wasPad){
  if(overlay||game.result||A.mode!=='play')focusMenu(0)
  else if(game.l)cycleTarget(0)
 }
}
const marks=document.createElement('div');marks.id='marks';document.body.appendChild(marks)
function legal(i){return game.legal.filter(m=>m[0]===i||m[2]===i)}
function dest(m,i){return m[0]===i?m[1]:m[3]}
function cell(q){return q.x< -2||q.x>=2||q.y>2.5||q.y<=-2.5?-1:Math.floor(q.x+2)+Math.floor(2.5-q.y)*4}
function at(k,p=edit||game.p){
 if(k<0)return -1
 return p.findIndex((a,i)=>a>=0&&k%4>=a%4&&k%4<a%4+w[i]&&(k>>2)>=(a>>2)&&(k>>2)<(a>>2)+h[i])
}
function target(m,i){
 let k=dest(m,i),a=game.p[i],d=k-a
 if(m.length>2)return game.p[m[0]===i?m[2]:m[0]]+(m[0]!==i&&d<0?4:0)
 if(d===1||d===2)return k+w[i]-1
 if(d===4||d===8)return k+(h[i]-1)*4
 return k
}
function pointFor(m,i){
 let v=pos(6,target(m,i)),d=dest(m,i)-game.p[i]
 if(Math.abs(d)>=4)v.x+=(w[i]-1)*.5
 else v.y-=(h[i]-1)*.5
 return v
}
let nodes=[]
function updateMarkers(){
 marks.replaceChildren();nodes=[]
 if(post&&!hushed()&&!post.lost&&(!mailed(post.i)||trail)&&A.mode==='play'&&!overlay&&!game.result&&!replay){
  if(!post.met||[0,8].includes(post.i))for(let k of post.tiles){
   const el=document.createElement('div'),v=pos(6,k)
   el.className='dispatch'+(post.met?' sealed':'')
   el.innerHTML=envelope
   v.x+=.29;v.y-=.29
   marks.appendChild(el);nodes.push({v,el,height:.24})
  }
 }
 if(game.points&&A.mode==='play'&&!overlay&&!game.result){
  function badge(k,kind){
   let el=document.createElement('div'),v=pos(6,k),edge=kind==='stream'
   if(edge){v.x+=k===8?-.674:.674}
   el.className='objective '+kind
   let shape={gold:'<circle cx="19" cy="19" r="11" fill="#653418" stroke-width="5"/>',green:'<path fill="#115642" d="M19 4L34 19 19 34 4 19Z"/>',risk:'<path d="M7 71L26 90M7 90L26 71" stroke-width="6"/>',dimmed:'<path d="M7 19L16 29 31 8"/>'}
   // Keep occupied squares readable. Only mark the two outside corners on Cao's coat.
   const large=at(k)===0,right=large&&(k-game.p[0])%4===1
   const frame=large?'<path stroke-width="3" d="M30 3H4V30 M4 70V97H30"/>':'<rect x="3" y="3" width="94" height="94" rx="7" stroke-width="2.5"/>'
   el.innerHTML=edge?icon('go'):'<svg preserveAspectRatio="none" viewBox="0 0 100 100"><g'+(right?' transform="translate(100 0) scale(-1 1)"':'')+'>'+frame+shape[kind]+'</g></svg>'
   marks.appendChild(el);nodes.push({v,el,height:edge?.35:.29,outline:!edge})
  }
  game.points.forEach((k,j)=>{
   let on=game.mask&(1<<j),guan=(ch()===5||ch()===9)&&j===0
   if(!on||ch()===7||ch()===5&&guan)badge(k,on?'dimmed':guan?'green':'gold')
  })
  for(let k of sentries(ch(),game.count))badge(k,'risk')
  if(ch()===1){badge(8,'stream');badge(11,'stream')}
 }
 if(game.l&&A.mode==='play'&&!overlay&&!game.result&&!replay){
  let cells=showHint!=null?[showHint]:game.legal
  for(let k of cells){
   let el=document.createElement('div'),v=pos(6,k)
   el.className='aim'+(showHint!=null?' here':(ch()===4||game.l.breath||game.l.grace||game.s.tracks!=null)&&game.l.loss(game.l.play(game.s,k))?' peril':'')
   marks.appendChild(el);nodes.push({el,v,height:.11,aim:k})
  }
  // Keep the current readable even with a ring, timber or boat over the arrows.
  if(ch()===1){
   const rows=new Map()
   for(let [k,type,turn] of game.l.paint(game.s))if(type==='flow')rows.set(k>>2,turn)
   for(let [row,turn] of rows){
    let v=pos(6,row*4+(turn?3:0)),el=document.createElement('div')
    v.x+=turn?.66:-.66
    el.className='objective stream'
    el.style.setProperty('--rot',turn?'180deg':'0deg')
    el.innerHTML=icon('go')
    marks.appendChild(el);nodes.push({v,el,height:.22})
   }
  }
  return
 }
 A.lean=null
 if(A.mode!=='play'||sel<0||game.result||overlay||replay)return
 let a=game.p[sel]
 for(let m of showHint?[showHint]:legal(sel)){
  let d=dest(m,sel)-a,ang=Math.abs(d)>=4?(d>0?90:-90):d>0?0:180
  let v=pointFor(m,sel),el=document.createElement('div')
  if(m.length===4){
   v=pos(sel,game.p[sel]);v.y+=(d>0?-.315:.315)*(sel>=6?0:1)
  }
  el.innerHTML=icon('go');el.className=showHint?'pointer bright':'pointer';el.style.setProperty('--rot',ang+'deg')
  nodes.push({v,el});marks.appendChild(el)
  if(showHint&&taught()){
   const hand=document.createElement('div'),from=pos(sel,game.p[sel])
   hand.className='hand';hand.innerHTML=finger
   marks.appendChild(hand);nodes.push({el:hand,v:from,to:pos(sel,dest(m,sel)),height:.5})
  }
  if(game.points&&sel>=6){
   const end=game.preview(m)[0][sel]
   if(end!==dest(m,sel)||ch()===6||ch()===3&&Math.abs(d)>1&&Math.abs(d)!==4){
    let stop=document.createElement('div')
    stop.className='forecast drift'
    marks.appendChild(stop);nodes.push({el:stop,v:pos(6,end),height:.31})
   }
  }
 }
}
function placeMarkers(){
 for(let {v,el,height,outline,to} of nodes){
  let [x,y]=A.screen(v.x,v.y,height)
  if(to){
   // Press, pull one square, let go. The piece leans along with the finger.
   const t=((A.time-acted)%1.9)/1.9,u=Math.min(1,Math.max(0,(t-.22)/.42)),k=u*u*(3-2*u),[a,b]=A.screen(to.x,to.y,height)
   el.style.opacity=Math.min(1,t*9,Math.max(0,(.92-t)*7))
   el.style.transform='translate('+(x+(a-x)*k)+'px,'+(y+(b-y)*k)+'px) scale('+(t<.16||t>.72?1.14:1)+')'
   A.lean={i:sel,v:to.clone().sub(v).clampLength(0,1),k:gesture||t>.8?0:k*.3}
   continue
  }
  if(outline){
   let [a,b]=A.screen(v.x-.5,v.y+.5,height),[c,d]=A.screen(v.x+.5,v.y+.5,height),[e,f]=A.screen(v.x-.5,v.y-.5,height)
   el.style.transform='matrix('+[(c-a)/100,(d-b)/100,(e-a)/100,(f-b)/100,a,b].join(',')+')'
   continue
  }
  el.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%) rotate(var(--rot))'
 }
}
function push(i,v){
 let d=Math.abs(v.x)>Math.abs(v.y)?(v.x>0?1:-1):(v.y>0?-4:4)
 let len=Math.max(Math.abs(v.x),Math.abs(v.y)),opts=legal(i).filter(m=>{
  let delta=dest(m,i)-game.p[i]
  return Math.sign(delta)===Math.sign(d)&&(Math.abs(delta)>=4)===(Math.abs(d)===4)
 })
 if(!opts.length)return
 let m=opts[0]
 if(opts.length>1&&len>1.25)m=opts.at(-1)
 return m
}
function bump(i,v){
 sound('bump');acted=A.time;A.hit={i,t:A.time,v:v.normalize()};select(i);render()
}
function chooseAt(q){
 let k=cell(q),i=at(k)
 if(edit){
  if(k<0)return
  if(i>=0){chosen=i;edit[i]=-1}
  else if(chosen>=0&&fit(edit,chosen,k)){edit[chosen]=k;chosen=edit.indexOf(-1)}
  else return say(chosen<0?L('先取下一枚棋子','Lift a piece first'):L('这里放不下','Does not fit'))
  sound('move',A.theme);A.layout(edit,true);render();return
 }
 // While a move is being shown, tapping the glowing piece does it.
 if(showHint&&taught()&&i===showHint[0])return move(showHint)
 acted=A.time
 if(sel>=0){
  let swap=legal(sel).find(m=>m.length===4&&i===sel&&Math.abs(q.y-pos(sel,game.p[sel]).y+(dest(m,sel)>game.p[sel]?.315:-.315)*(sel>=6?0:1))<.37)
  if(swap)return move(swap)
  let m=legal(sel).find(m=>{
   let v=pointFor(m,sel),d=dest(m,sel)-game.p[sel]
   return Math.abs(v.x-q.x)<(Math.abs(d)>=4?w[sel]:1)/2&&Math.abs(v.y-q.y)<(Math.abs(d)>=4?1:h[sel])/2
  })
  if(m)return move(m)
 }
 select(i===sel?-1:i);sound('tap');render()
}
function cancel(){clearPreview();clearTimeout(gesture?.timer);gesture=null;A.drag=null}
document.addEventListener('pointerdown',unlock,{capture:true})
document.addEventListener('click',e=>{resetTip();let b=e.target.closest('[data-k]');if(b)action(b.dataset.k);else if(e.target===modal)back()})
document.addEventListener('pointerover',e=>{
 let b=e.target.closest('[data-tip]');if(!b||e.pointerType!=='mouse'||overlay)return
 let a=b.getBoundingClientRect()
 tip.dataset.hover='1';tip.style.left=Math.max(96,Math.min(innerWidth-96,a.left+a.width/2))+'px';tip.style.top=(a.bottom>innerHeight-70?a.top-49:a.bottom+11)+'px'
 tip.textContent=b.dataset.tip;tip.style.opacity=1
})
function resetTip(){delete tip.dataset.hover;tip.style.left=tip.style.top='';tip.innerText=msg;tip.style.opacity=msgUntil>A.time?1:0}
document.addEventListener('pointerout',e=>{if(e.target.closest('[data-tip]'))resetTip()})
function predict(q){
 if(!game.l||edit||A.mode!=='play'||game.result||replay||overlay)return
 let k=cell(q)
 if(!game.legal.includes(k))return
 let s=game.s,next=game.l.play(s,k),tiles=[]
 if(next.p!=null&&next.p!==k&&ch()===1)tiles.push([next.p,'drift'])
 if(ch()===9)tiles.push([next.g,next.favour<s.favour?'danger':'reply'])
 if(s.sunk!=null&&next.sunk!==s.sunk)tiles.push([s.p,'danger'])
 if(next.drowned||next.air===0)tiles.push([next.p,'danger'])
 if(s.logs?.includes(k))tiles.push([k*2-s.p,'link'])
 if(ch()===7)for(let j=0;j<20;j++)if(((s.fire??s)^(next.fire??next))&(1<<j))tiles.push([j,'link'])
 if(ch()===8&&s.boxes.includes(k))tiles.push([2*k-s.p,'drift'])
 if(ch()===2&&k<16){
  for(let [x] of s.r)if(x===k||(game.story===14&&s.t===2||s.loaded)&&x%4===k%4)tiles.push([x,'target'])
 }
 if(game.story===54)tiles.push([next.g,'reply'])
 if(game.story===55&&[5,7].includes(k))tiles.push([12-k,'link'])
 if(ch()===4&&game.l.loss(next)){
  for(let [x,t] of game.l.paint(s))if(t==='cross'&&(next.p===x||next.g===x))tiles.push([x,'danger'])
 }
 clearPreview()
 for(let [x,style] of tiles){
  let el=document.createElement('div'),v=pos(6,x)
  el.className='forecast '+style;marks.appendChild(el)
  nodes.push({el,v,height:.32,preview:true})
 }
}
function clearPreview(){
 if(!nodes.some(n=>n.preview))return
 for(let n of nodes)if(n.preview)n.el.remove()
 nodes=nodes.filter(n=>!n.preview)
}
canvas.onpointerleave=clearPreview
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
 if(game.result==='win'&&!result&&!replay&&!overlay&&A.mode==='play'&&A.time-A.win>.9){result='win';render();return}
 if(overlay||gesture||A.mode==='home'||game.result&&!edit||replay)return
 let q=A.world(e.clientX,e.clientY),i=at(cell(q))
 predict(q)
 if(e.button===2)i=-1
 canvas.setPointerCapture(e.pointerId)
 gesture={id:e.pointerId,x:e.clientX,y:e.clientY,q,i,spin:A.spin,pitch:A.pitch,yaw:A.yaw,tilt:A.tilt}
 if(game.l&&e.button!==2){
  const person=game.l.paint(game.s).find(([k,t])=>k===cell(q)&&rider(t,ch())>=0)
  if(person)i=rider(person[1],ch())
 }
 if(A.mode==='play'&&i>=0&&!novice())gesture.timer=setTimeout(()=>{if(gesture&&!gesture.moved)inspect(i)},480)
}
let lastTap=-1
canvas.onpointermove=e=>{
 let g=gesture,q=A.world(e.clientX,e.clientY)
 if(game.l&&A.mode==='play'){clearPreview();predict(q)}
 if(!g){canvas.style.cursor=A.mode==='inspect'?'grab':A.mode==='home'?'default':at(cell(q))>=0?'pointer':'grab';return}
 if(g.id!==e.pointerId)return
 let x=e.clientX-g.x,y=e.clientY-g.y,v=q.clone().sub(g.q)
 if(!g.moved&&Math.hypot(x,y)<6)return
 g.moved=true;clearTimeout(g.timer)
 if(A.mode==='inspect'){A.spin=g.spin+x*.009;A.pitch=g.pitch+y*.009;return}
 if(edit||game.l&&A.mode==='play'&&cell(g.q)>=0)return
 if(g.i<0){A.yaw=Math.max(-.41,Math.min(.41,g.yaw-x*.003));A.tilt=Math.max(-.16,Math.min(.68,g.tilt+y*.003));return}
 if(sel!==g.i){select(g.i);render()}
 let m=push(g.i,v),dir=Math.abs(v.x)>Math.abs(v.y)?V(v.x,0,0):V(0,v.y,0)
 let maxLen=m?Math.min(2,Math.abs(dest(m,g.i)-game.p[g.i])%4||Math.abs(dest(m,g.i)-game.p[g.i])/4):.039
 if(m&&(m.length===4||Math.abs(dest(m,g.i)-game.p[g.i])===3))maxLen=.19
 A.drag={i:g.i,v:dir.clampLength(0,maxLen)}
}
canvas.onpointercancel=cancel
canvas.onpointerup=e=>{
 let g=gesture;if(!g||g.id!==e.pointerId)return
 acted=A.time
 let q=A.world(e.clientX,e.clientY),v=q.clone().sub(g.q);cancel()
 if(A.mode==='inspect')return
 if(edit){chooseAt(q);return}
 if(game.l){
  if(cell(g.q)<0)return
  let k=cell(q)
  if(!move(k)){sound('bump');say(L('点铜角标出的格子','Tap a marked tile'),1.1)}
  return
 }
 if(g.i<0&&!g.moved){if(A.time-lastTap<.33)action('resetcam');lastTap=A.time}
 if(g.i>=0&&v.length()>.21){
  let m=push(g.i,v);if(!move(m))bump(g.i,v)
 }else if(!g.moved)chooseAt(q)
}
canvas.onwheel=e=>{if(A.mode!=='home'){A.zoom=Math.min(1.28,Math.max(.86,A.zoom-e.deltaY*.0009))}}
// A controller always has a way out of the board and into the menus.
let prevButtons=[],focusCell=0,wasPad=false,targeting=false
function focusMenu(d){
 let list=[...(overlay?modal:main).querySelectorAll('button')].filter(b=>b.offsetWidth)
 if(!list.length)return
 let i=list.indexOf(document.activeElement)
 if(i<0)i=list.findIndex(b=>b.classList.contains('red'))
 else i=(i+d+list.length)%list.length
 list[Math.max(i,0)].focus()
}
function cycleTarget(d){
 if(!game.legal.length)return
 focusCell=(focusCell+d+game.legal.length)%game.legal.length
 for(let node of nodes)node.el.classList.toggle('cursor',node.aim===game.legal[focusCell]&&showHint==null)
 if(game.l&&showHint==null)predict(pos(6,game.legal[focusCell]))
}
function boardKey(k,long=false){
 if(k==='h'){hint();targeting=false;return}
 if(k==='l'&&post&&!game.result)return action('letter')
 if(k==='follow'){if(showHint!=null)move(showHint);else hint();return}
 if(k==='z')return undo()
 if(k==='r')return action('again')
 if(game.result)return
 let j=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].indexOf(k)
 if(game.l){
  const cells=game.legal,s=game.s,origin=s.turn?s.g:s.p
  if(k==='Tab'){
   if(showHint!=null){showHint=null;render()}
   cycleTarget(targeting?(long?-1:1):0);targeting=true;return
  }
  if(k==='Enter'||k===' '){
   if(showHint!=null)return say(L('请点走此步，或'+(TOUCH?'拖棋子':'用方向键')+'另走','Tap Move or '+(TOUCH?'drag':'use arrows')+' to choose another move'))
   if(targeting||origin==null)return move(cells[focusCell])
   if(cells.includes(origin))return move(origin)
   if(ch()===2)return move(cells.find(x=>x<16))
   return
  }
  if(j<0)return
  const d=dirs[j]
  if(origin==null){
   const cur=cells[focusCell]
   for(let v=cur+d;v>=0&&v<20&&(Math.abs(d)===4||(cur>>2)===(v>>2));v+=d){
    if(cells.includes(v)){focusCell=cells.indexOf(v);break}
   }
   if(showHint!=null){showHint=null;render()}
   targeting=true;cycleTarget(0);return
  }
  const to=ch()===2&&Math.abs(d)===1?cells.find(x=>x===origin+d):cells.find(x=>d===4||d===-4?x%4===origin%4&&(x-origin)*d>0:(x>>2)===(origin>>2)&&(x-origin)*d>0)
  if(to!=null)move(to)
  return
 }
 if(k==='Tab'||k==='Enter'){select((sel+1)%10);render()}
 if(j!==-1&&sel>=0){
  let d=dirs[j],v=V(d%4,-Math.trunc(d/4),0)
  if(!move(push(sel,long?v.multiplyScalar(2):v)))bump(sel,v)
 }
}
document.onkeydown=e=>{
 unlock()
 if(e.key==='Escape')return !overlay&&A.mode==='play'?action('rest'):back()
 if(overlay||edit||replay||A.mode!=='play')return
 if(game.result){
  if(e.key.toLowerCase()==='r')action('again')
  if(e.key.toLowerCase()==='z'&&game.result==='lose')undo()
  return
 }
 let k=e.key.length===1?e.key.toLowerCase():e.key
 if(prefs.keys&&'wsad'.includes(k))k=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight']['wsad'.indexOf(k)]
 if(['Tab','Enter',' '].includes(k))e.preventDefault()
 boardKey(k,e.shiftKey)
}
function padEvent(i){
 unlock()
 let menu=overlay||replay||edit||game.result||A.mode!=='play'
 if(i===9||i===1)return menu?back():action('rest')
 if(menu){
  if(A.mode==='inspect'&&!overlay){
   if(i===4||i===5)return action(i===4?'prevFig':'nextFig')
   if(i===14||i===15){A.spin+=i===14?-.53:.53;return}
  }
  if(i===0){
   let b=document.activeElement
   if(!(overlay?modal:main).contains(b))focusMenu(0)
   document.activeElement?.click()
  }else if(i>=12||i===4||i===5)focusMenu([4,12,14].includes(i)?-1:1)
  return
 }
 if(i===3)return boardKey('follow')
 if(i===2)return undo()
 if(i===5){
  const person=game.l?.paint(game.s).find(([k,t])=>k===(game.s.turn?game.s.g:game.s.p)&&rider(t,ch())>=0)
  return inspect(person?rider(person[1],ch()):sel<0?0:sel)
 }
 if(post&&i===8)return action('letter')
 if(game.l&&i===4)return action('again')
 if(game.l&&i===0)return move(showHint??game.legal[focusCell])
 if(game.l&&i>=12)return cycleTarget(i===12||i===14?-1:1)
 if(i===0)return boardKey('Enter')
 if(i>=12)boardKey(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'][i-12],prevButtons[6])
}
function pollPad(){
 let pad=navigator.getGamepads?.()?.[0]
 if(!pad){prevButtons=[];return}
 let now=pad.buttons.map(b=>b.pressed)
 if(pad.axes[1]<-.64)now[12]=true
 if(pad.axes[1]>.64)now[13]=true
 if(pad.axes[0]<-.64)now[14]=true
 if(pad.axes[0]>.64)now[15]=true
 now.forEach((v,i)=>{if(v&&!prevButtons[i]){wasPad=true;padEvent(i)}})
 prevButtons=now
}
let last=performance.now(),acc=0
function tick(dt){
 if(overlay==='rest'||overlay==='letter'||paused&&replay)return
 A.tick(dt);scenery.tick()
 if(gesture&&A.mode==='play'&&game.result)cancel()
 if(A.win>=0&&A.time-A.win>(A.prologue?3.1:game.l&&game.story<50?1.36:2.36)&&!result){
  if(replay?.before)result='demo'
  else{if(replay){prefs.roll=true;replay=null;remember()}result='win'}render()
 }
 if(taught()&&!showHint&&!gesture&&!replay&&!overlay&&!game.result&&A.mode==='play'&&A.time-acted>(A.prologue?1.1:stuck()?9:coached()?5:3))guide()
 if(replay&&!paused&&!game.result&&!overlay&&A.time>=replay.next){
  let m=replay.snap.history[game.count]
  if(m!=null)move(m)
  replay.next=A.time+(replay.fast?.285:.57)
 }
 if(!tip.dataset.hover&&msgUntil<A.time)tip.style.opacity=0
}
function advance(dt){acc+=dt;while(acc>=1/60){tick(1/60);acc-=1/60}placeMarkers();A.draw()}
function run(t){pollPad();if(!window.manual)advance(Math.max(0,Math.min(.1,(t-last)/1000)));last=t;requestAnimationFrame(run)}
Object.assign(A,{advance,action,getState:()=>({mode:A.mode,sel,result,overlay,replay:!!replay,edit,game:game.data(),p:game.p,legal:game.legal,hint:showHint,mat:A.theme,env:A.env,en,mute,low:A.low}),center:i=>{let a=pos(i,game.p[i]);return A.screen(a.x,a.y)}})
A.room(prefs.env);A.finish(prefs.mat);if(newcomer())launch(prologue());else home();A.tick(0,true);A.draw()
requestAnimationFrame(run);$('#loading').remove()
