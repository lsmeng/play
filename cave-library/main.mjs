import {leaf,extraRules,arts,rules as laws,clues,restore,undo,inspect,techniques} from './leaves.mjs'
import {fresco} from './paint.mjs'
import {cross,returnToHall,rule,routes,crossings,beginNight,tapNight,nightly,expeditions,rules} from './night.mjs'
import {size,render,build,renderer,coords} from './world.mjs?v=o1'
import {rub,underpaint,spans,north,south,passage,beacon,rites,riteTick,start,move,focus,act,tick,solve,open,near,place,types,make,found,clamp,symbols,colors,match} from './logic.mjs'
import {names,numerals,tale} from './book.mjs'
import {fx,sound,music} from './music.mjs'
import {begin,slide,aim,drift,floorAt,onScreen,HIT,NAME,OVER} from './first.mjs?v=o1'
import {cam} from './world.mjs?v=o1'
import {bearing} from './night.mjs'
const ui=document.querySelector('main'),touch=matchMedia('(pointer:coarse)').matches||innerWidth<700,params=new URLSearchParams(location.search)
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem('dune.'+k))||f}catch{return f}}
const write=(k,v)=>{try{localStorage.setItem('dune.'+k,JSON.stringify(v))}catch{storage=false}}
let subtitle=null,storage=true,opt=read('opt',{en:+!!window.startEnglish,vol:6,quality:touch?0:2,still:0,blind:0,font:1,layout:0}),g=start(),mode='',slot=-1,book={},dest='title',page=0,selection=0,buttons=[],fxTime=0,msg='',help=false,clock=0,auto=-1,keys={},stick=[0,0],gamepad=[0,0,0,0],pointer={},padOld=[],repeat=0,freeze=false,lead=false,seek=-1,grab=null,rung=-1,hand=null,leadAt=0
// 手机上没有 Q、E、方向键:把提示里的键名换成屏幕上的按钮
const say=t=>!touch?t:String(t).replace(/用 Q 换/g,'用灯色键换').replace(/按 Q ?/g,'点灯色键').replace(/按 F ?/g,'点「拓下」').replace(/按 E ?/g,'点下方按钮').replace(/\bQ (?=[\u4e00-\u9fff])/g,'灯色键').replace(/([，。 　]|^)E (?=[\u4e00-\u9fff])/g,'$1点下方按钮').replace(/入弧 E/g,'入弧就点按钮').replace(/方向键移动/g,'点旁边的格子移动').replace(/移动键/g,'左边圆盘')
 .replace(/[Pp]ress (Q|E|F)\b/g,(m,k)=>(m[0]==='P'?'Tap ':'tap ')+{Q:'the lamp button',E:'the button below',F:'Trace'}[k]).replace(/\bQ\b/g,'Lamp button').replace(/\bE(?= [a-z]|[ .,]|$)/g,'Button').replace(/Arrows move\./g,'Tap a tile to move.').replace(/with F\b/g,'with Trace')
const L=t=>String(t).split('|')[opt.en]??String(t).split('|')[0],N=i=>L(names[i]),ch=i=>opt.en?'Cave '+(i+1):'第'+numerals[i]+'窟',pop=(t,d=2)=>{msg=t;fxTime=d},count=n=>n.toString(2).split('1').length-1
function resize(){size([.59,.79,1][opt.quality]);document.documentElement.style.setProperty('--fs','clamp('+[13,15,17][opt.font]+'px,'+[2.1,2.55,3.1][opt.font]+'vh,34px)')}
onresize=resize;resize();crisp.on(resize)
const empty=()=>({cleared:0,notes:Array(12).fill(0),alt:0,records:{},end:0,day:'',save:null})
function save(){if(slot>=0&&!g.first){book.save=g;write(slot,book)}}
function notice(){return storage?'':L('本机禁止保存|Storage is blocked')}
function go(l,seed=0,kind='story',list=[]){
 subtitle=null
 g=Object.assign(start(l,seed),{kind,list,tries:0,hints:0});help=false
 // A first journey starts with the lamp in hand. Replays keep the letter and the walk.
 if(!l&&!seed&&kind==='story'&&!(book.cleared&1)){g.novice=1;g.first=begin();rung=-1;show('first');return}
 show(!l&&!seed&&kind==='story'?'intro':'walk');save()
}
const walk=()=>{show(g.first?'first':'walk');save()},back=()=>show(dest),home=()=>{save();slot=-1;g=start();show('title')},pause=()=>{save();show('pause')},retry=()=>{g.b=g.b.l===12?rub(g.level):make(g.level,g.j,g.seed);g.tries++;walk()},leave=()=>{delete g.b;g.j=-1;help=false;walk()}
function next(){
 let l=g.level
 if(g.kind==='daily'){if(g.list.length){let a=g.list.shift();go(a,g.seed,'daily',g.list)}else{book.day=new Date(g.seed*86400000).toISOString().slice(0,10);save();show('finish')}}
 else if(g.kind!=='story')show('finish')
 else if(l===11)show('choice')
 else go(l+1)
}
// Newcomers are walked from one wall to the next until they take the lead themselves.
function guide(){if(g.novice&&!g.first&&!g.trial&&!g.b&&!g.night&&g.done!==63){auto=[0,1,2,3,4,5].findIndex(j=>open(g,j));lead=auto>=0}}
function enter(j){
 if(physical(j)){cross(g,j);g.night.live=g.night.mode===4;fx('page');walk()}
 else if(focus(g,j)){if(underpaint(g.level,j)){g.b=rub(g.level);g.b.c=g.c;g.b.gleam=1}fx('bell');save()}
}
function finishFirst(){
 let s=make(0,0,0),p=s.layers[0].pins[0];s.x=p.x+(p.x-p.tx)/p.k;s.y=p.y+(p.y-p.ty)/p.k;s.c=s.layers[0].c;act(s,'e')
 g.j=0;g.b=s;solve(g);delete g.first;g.x=0;g.z=8;g.a=0;g.p=.08;walk();guide()
}
function first(dt){
 let f=g.first,was=f.t,h=stickX(),w=stickY()
 if((h||w)&&f.t<0)aim(f,f.ax+h*dt*3.4,f.ay-w*dt*3.4)
 let hit=slide(f,dt),step=(f.t-.62)/.165
 if(hit){fx('open');rung=-1;grab=null;ui.classList.add('done')}
 while(f.t>=0&&rung<11&&step>rung+1)fx('chain',++rung)
 if(was<HIT&&f.t>=HIT)fx('dawn')
 if(was<NAME&&f.t>=NAME)ui.classList.add('named')
 if(f.t>=OVER-.7)ui.classList.remove('named')
 if(f.t>=OVER)finishFirst()
}
const down=k=>+!!keys[k],keysOf=()=>opt.layout?'jilk':'awds'
const stickX=()=>clamp(down(keysOf()[2])-down(keysOf()[0])+down('arrowright')-down('arrowleft')+stick[0]+gamepad[0],-1,1)
const stickY=()=>clamp(down(keysOf()[1])-down(keysOf()[3])+down('arrowup')-down('arrowdown')+stick[1]-gamepad[1],-1,1)
const goal=()=>{let s=g.b,n=g.night;return n?(n.total?n.score+' / '+n.total:''):s?.layers?s.at+' / '+s.layers.length:s?.marks?s.at+' / '+s.marks.length:''}
let imgKey=-1,imgURL
function beginLeaf(l,n){page=l;book.paper=leaf(l,n);show('leaves')}
function closeLeaf(){page=book.paper.l;dest='pause';show('trials')}
function night(l,h){g=Object.assign(start(l),{tries:0,hints:0});beginNight(g,h);walk()}
function again(){
 if(g.returnTo){let j=g.j;returnToHall(g);g.tries++;cross(g,j);walk()}
 else night(g.level,g.night.hard)
}
function quitNight(){if(g.returnTo){returnToHall(g);walk();return}page=g.level;dest='pause';show('trials')}
function physical(j){return g.kind==='story'&&routes[g.level][j]!=null}
function fresh(){
 let b=g.returnTo?g.night:g.b;if(!b)return
 if(b.fail){save();fx('fail');show('lose');return}
 if(!b.win)return
 let l=g.level;page=g.j;fx('win');help=false;solve(g);if(g.returnTo)returnToHall(g)
 if(g.done===63){
 if(g.kind==='story')book.cleared|=1<<l
 if(g.kind==='variant')book.alt|=1<<l
 let id=g.kind+l;book.records[id]=Math.min(book.records[id]||Infinity,Math.ceil(g.t))
 }
 if(g.kind==='story'&&g.done!==63){
 if(!g.novice)subtitle={until:clock+5.4,body:tale[l][page],level:l}
 fxTime=0;walk();if(g.novice)leadAt=clock+1.25
 }else {subtitle=null;save();show('read')}
}
const day=()=>new Date().toISOString().slice(0,10)
function highlight(i){
 let list=[...ui.querySelectorAll('button:not(:disabled)')]
 if(!list.length)return
 selection=(i+list.length)%list.length;list.forEach((x,j)=>x.classList.toggle('sel',selection===j));list[selection].scrollIntoView({block:'nearest'})}
function choose(i){sound(opt.vol/10);fx('turn');buttons[i]?.()}
function show(m,sel=0){
 document.documentElement.lang=opt.en?'en':'zh'
 document.body.classList.remove('photo');keys={};auto=-1;stick=[0,0];pointer={};buttons=[];mode=m;ui.className=m;ui.innerHTML=''
 lead=false;leadAt=0;seek=-1;grab=null
 if(m==='walk'){hud(true);return}
 if(m==='first'){
 ui.innerHTML='<div class=top><button data-act="skip">'+L('跳过|Skip')+'</button><button data-act="pause">Ⅱ</button></div><svg class=hand viewBox="0 0 40 48"><path d="M14 45 C8 38 3 31 2 27 C2 23 6 23 8 26 L12 31 V7 C12 2 18 2 18 7 V21 C18 17 24 17 24 21 V23 C24 19 30 20 30 24 V26 C30 22 36 23 36 27 V34 C36 40 33 42 32 45 Z"/></svg><div class=cue><span>'+L('影子总在灯的对面。拖灯，让圆头落进花心|The shadow falls opposite the lamp. Drag the lamp until its round tip fills the flower.')+'</span></div><h1>'+L('沙海藏经|The Hidden Archive')+'</h1>'
 hand=ui.querySelector('.hand');if(g.first.t>=0)ui.classList.add('done');return}
 let html='',l=g.level,b=(label,fn,off=false)=>'<button data-i="'+(buttons.push(fn)-1)+'" '+(off?'disabled':'')+'>'+L(label)+'</button>',h=t=>'<h2>'+L(t)+'</h2>',p=t=>'<p>'+say(L(t))+'</p>',small=t=>'<small>'+say(L(t))+'</small>',ret=()=>b('返回|Back',back),menu=t=>()=>{dest=m;show(t)}
 if(m==='title'){
 html='<h1>'+L('沙海藏经<span class="mark">鸣沙</span>|The Hidden<br>Archive')+'</h1>'+b('提灯入窟|Enter',menu('slots'))+b('设置|Options',menu('settings'))+b('制作记|Credits',menu('credits'))+b('English|中文',()=>{opt.en=1-opt.en;write('opt',opt);show(m)})
 }
 if(m==='credits')html=h('制作记|Credits')+p('鸣沙城和书吏均为虚构。谨献给在壁上留下名字的无名画工。|A work of fiction, for the anonymous painters who left their names on walls.')+p('设计、美术、程序与合成乐曲　Codex|Design, drawing, code and score　Codex')+small('Three.js　 /　 Poly Haven　 /　 ambientCG　 /　 Ma Shan Zheng')+ret()
 if(m==='slots'){
 html=h('择一盏灯|Select a lamp')
 for(let i=0;i<3;i++){
 let data=read(i,null),s=data?.save
 html+=b((i+1)+'　'+(s?N(s.level)+'　'+count(s.done)+'/6':L('未启封|New journey')),()=>{slot=i;book=data||empty()
 if(s){g=s;show('pause')}else go(0)})
 }
 html+=ret()}
 if(m==='intro')html=h('没有署名的信|An unsigned letter')+p('「你母亲偷走了藏书，才有人封了洞。」\n他们说了十七年。昨夜，有人把她的灯还给了我。|“Your mother stole the books. That is why the cave was sealed.” Seventeen years of whispers. Last night someone returned her lamp.')+p('铜柄上新刻了四个字。\n「照它背面。」|Fresh marks on its handle read, “Light the other side.”')+b('循光进殿|Follow the light',walk)
 if(m==='pause'){
 html=h(N(l))+small(ch(l)+'　'+count(g.done)+'/6　'+Math.floor(g.t/60)+L(' 分| min')+'　'+notice())+b('继续|Continue',()=>g.done===63?next():g.b?.fail?show('lose'):g.night?.fail?show('defeat'):g.night?.win&&g.returnTo?fresh():g.night?.win?show('success'):(walk(),guide()))+b('窟图与异本|Caves & trials',menu('map'))+b('画册与成就|Journal',menu('journal'))+b('设置|Options',menu('settings'))+b('存档并归途|Save & leave',home)
 }
 if(m==='map'){
 let all=book.cleared===4095
 html=h('鸣沙十二窟|Cave atlas')+small('点窟名重走，替换本档当前断点，保留藏品。|A new run replaces your checkpoint. Finds are kept.')+'<div class=ledger>'
 for(let i=0;i<12;i++)html+=b((i+1)+'　'+N(i)+(book.cleared>>i&1?'　✓':''),()=>{page=i;show('trials')},i>0&&!(book.cleared>>(i-1)&1))
 html+='</div>'+b('每日三窟　'+day()+'|Daily triad　'+day(),()=>{let k=Math.floor(Date.now()/86400000);go(k%12,k,'daily',[(k+5)%12,(k+9)%12])},!all)+small(all?'每日联试已启封|Daily unlocked':'走完主线开放每日联试|Finish the story for daily trials')+ret()
 }
 if(m==='success'||m==='defeat'){
 html=h(m==='success'?'夜航已成|Night passage':'夜航中断|Nightfall')+p(rule(g))+small((m==='defeat'&&goal()?L('这次走到 |You reached ')+goal()+'　':'')+g.night.time.toFixed(1)+' s')+b('重来|Retry',again)+b(g.returnTo?'回到殿内|Return':'选挑战|Trials',quitNight)
 }
 if(m==='papers'){
 html=h(N(page))+small(L('修复残卷　|Conservation　')+L(arts[techniques[page]]))
 for(let i=0;i<6;i++){
 let best=book.folio?.[page+'-'+i]
 html+=b(L(i>=4?'别卷 |Twist ':'残卷 |Fragment ')+(i+1)+(best?'　◆ '+best:''),()=>beginLeaf(page,i))}
 if(book.paper?.l===page&&!book.paper.clear)html+=b('继续上次修复|Resume repair',()=>show('leaves',book.paper.chosen))
 html+=b('返回|Back',()=>show('trials'))
 }
 if(m==='trials'){
 let ok=book.cleared>>page&1
 html=h(N(page))+b('修复残卷|Restore fragments',()=>show('papers'),!ok)+b('重走主线|Story',()=>go(page))+b('异本　新机关布局|Variant layout',()=>go(page,1,'variant'),!ok)+b('无提示竞速|No-hint sprint',()=>go(page,0,'sprint'),!ok)+['夜航　初更|Night I','夜航　二更|Night II','夜航　三更|Night III'].map((name,i)=>b(L(name)+(book.records['n'+page+'-'+i]?' ✓':''),()=>night(page,i),!ok)).join('')+p(['story','variant','sprint'].map(k=>(book.records[k+page]||'—')+' s').join('　/　'))+b('返回|Back',()=>show('map'))
 }
 if(m==='journal'){
 let n=book.notes.map(count).reduce((a,b)=>a+b),score=count(book.cleared)+count(book.alt)+book.notes.filter(x=>x===63).length+count(book.end)+(book.day?1:0)
 html=h('残页录|Fragments')+small(L('成就 |Awards ')+score+'/39　'+L('底画 |Underprints ')+n+'/72')+p('每窟三印依次为通窟、异本、集齐六幅底画。|Each cave awards three seals for story, variant and six underprints.')+'<div class=ledger>'
 for(let i=0;i<12;i++)html+=b(N(i)+'　'+[book.cleared>>i&1,book.alt>>i&1,book.notes[i]===63].map(v=>v?'◆':'◇').join(''),()=>{page=i;show('folio')},!book.notes[i]&&!(book.cleared>>i&1))
 html+='</div>'+small(L('开卷 |Open ')+(book.end&1?'◆':'◇')+L('　守密 |　Guard ')+(book.end&2?'◆':'◇')+L('　联试 |　Daily ')+(book.day?'◆':'◇'))+ret()
 }
 if(m==='leaves'){
 let s=book.paper,{l,n,type,w,h:hh,chosen:k}=s,picked=i=>{restore(s,i);show('leaves',i)}
 let score=(book.folio||={}),key=l+'-'+n
 if(s.clear){score[key]=Math.min(score[key]||Infinity,s.turns);fx('page')}
 save()
 html='<div class=leafIntro>'+small(N(l)+'　'+(n+1)+' / 6')+h(arts[type])+p(s.clear?'这一页已经补好。|The page is whole.':laws[type])+(n>=4&&!s.clear?p(extraRules[type]):'')+small(inspect(s)+'　'+s.turns+L(' 手| moves'))+'</div>'
 if(s.clear)html+='<div class=complete></div>'+b(n<5?'下一页|Next sheet':'返回|Back',()=>n<5?beginLeaf(l,n+1):closeLeaf())
 else{
 let cc=type===0?clues(s,s.cells):null
 html+='<div class="tiles" style="--w:'+w+';--n:'+(w+(cc?1:0))+'">'
 if(cc){
 html+='<span></span>'
 for(let i=hh;i<hh+w;i++)html+='<span class="col '+(cc[i]===s.clues[i]?'met':'')+'">'+s.clues[i].split(' ').join('<br>')+'</span>'}
 for(let i=0;i<s.cells.length;i++){
 let v=s.cells[i],css='',t='',ext=''
 if(cc&&i%w===0){let j=i/w;html+='<span class="'+(cc[j]===s.clues[j]?'met':'')+'">'+s.clues[j]+'</span>'}
 if(s.walls.includes(i)){css='wall';t=s.tags[i]??'✦'}
 else if(type===0){css=v===1?'ink':'';t=v===2?'×':''}
 else if(type===1){css=s.bad.includes(i)?'wrong':s.lit[i]?'lit':'';t=v===1?'☀':v===2?'×':''}
 else if(type===2){css=s.path.includes(i)?'ink':i===s.end?'lit':'';t=i===s.path.at(-1)?'◆':i===s.end?'◎':s.tags[i]??''}
 else {css='piece';ext='style="background-size:'+w*100+'% '+hh*100+'%;background-position:'+(v%w)/(w-1)*100+'% '+Math.floor(v/w)/(hh-1)*100+'%"'}
 let bi=buttons.push(()=>picked(i))-1
 html+='<button data-i="'+bi+'" class="'+css+(i===k?' chosen':'')+'" '+ext+'>'+t+'</button>'
 }
 html+='</div><div class=paperOps>'
 if(type===3)for(let d=0;d<4;d++)html+=b('←↑→↓'[d],()=>{restore(s,k,d);show('leaves',k)})
 if(type>=2)html+=b('撤回|Undo',()=>{undo(s);show('leaves',s.chosen)})
 html+=b('重来|Reset',()=>beginLeaf(l,n))+b('收卷|Close',closeLeaf)+'</div>'
 }
 }
 if(m==='folio'){
 let n=book.notes[page]
 html=h(N(page))+small(L('拓片 |Tracings ')+count(n)+' / 6')+'<div id="folio"></div>'+b('读证词|Testimony',()=>show('story'),!(book.cleared>>page&1))+p(n===63?'六块底画已合为一幅。|The six fragments are whole again.':'在壁画前用 Q 换色，看到旧画时按 F 拓下。|Change filters with Q. Trace the old layer with F.')+b('返回|Back',()=>show('journal'))
 }
 if(m==='story')html=h(N(page))+tale[page].map(x=>p(x)).join('')+b('返回|Back',()=>show('journal'))
 if(m==='settings'){
 html=h('设置|Options')
 let k=0
 for(let [key,label,choices] of [
 ['quality','画质|Resolution',['省电|Low','均衡|Mid','原生|Native']],['vol','音量|Volume',Array.from({length:11},(_,i)=>i*10+'%')],...(touch?[]:[['layout','键位|Keys',['WASD','IJKL']]]),['font','字幕字号|Captions',['小|Small','中|Medium','大|Large']],['blind','色弱标记|Color aid',['关|Off','开|On']],['still','减少晃动|Steady view',['关|Off','开|On']],['en','语言|Language',['中文','English']]]){
 let i=k++;html+=b(L(label)+'　　 '+L(choices[opt[key]]),()=>{opt[key]=(opt[key]+1)%choices.length;write('opt',opt);resize();sound(opt.vol/10);show(m,i)})}
 html+=(touch?small('拖动环视，左边圆盘走路。画里点格子走，点「重来」从头，点「退出」离开。|Drag to look, left pad to walk. In murals tap tiles, Reset to restart, Leave to exit.'):small('拖动或方向键环视，画内用方向键选格。E 确认，Q 换色，R 重来，Esc 退出画面或打开选单。|Drag or use arrows to look. Arrows select in murals. E accept, Q filter, R reset, Esc leave mural or pause.'))+ret()}
 if(m==='read'){
 html='<div class=page><div class=ribbon>'+ch(l)+'　'+L('取证 |Evidence ')+count(g.done)+' / 6'+'</div>'+h(N(l))+p(tale[l][page])
 if(g.novice&&g.done===63)html='<div class="page six"><div class=ribbon>'+L('六面墙，讲的是同一夜|Six walls, one night')+'</div>'+h(N(l))+tale[l].map(v=>p(v)).join('')+p('从下一窟起，墙上的旧画可以带走。Q 换灯照向画心，旧画一亮就按 F 拓下，收进画册。|From the next cave you can keep what the walls hide. Light the centre of a mural, change colour with Q, and press F when an older painting shows. It goes in your journal.')
 if(g.done===63)html+=small(L('窟印已收　|Seal earned　')+Math.ceil(g.t)+' s　'+L('重试 |Retries ')+g.tries)
 html+=b(g.done===63?(g.kind==='story'&&l<11?'下一窟　'+names[l+1].split('|')[0]+'|Next: '+names[l+1].split('|')[1]:'翻过这一卷|Turn the leaf'):'回到殿内|Return',g.done===63?next:walk)+'</div>'
 }
 if(m==='lose')html=h('灯灭了|Light lost')+p(types[g.level].loss||'六次误印，墨已用尽。|Six smudges used up the ink.')+(goal()?small(L('这次走到 |You reached ')+goal()):'')+b('重新试这一面|Retry now',retry)+b('退出画面|Step back',leave)
 if(m==='choice')html=h('封条的另一面|The other side')+p('「封洞人」之后是全城人的指印。母亲只写了最上面那个「贼」字。她替所有人认了。|Every family pressed a thumb under “Sealed by”. Mother added one word above them. Thief. She took the blame.')+b('揭榜，还她清白|Reveal the names',()=>ending(1))+b('收灯，守住人名|Protect the families',()=>ending(2))
 if(m==='end')html=h(page===1?'天光入卷|In daylight':'留灯|Keeper')+p(page===1?'城里人来认祖先的手纹。有个孩子指着最小的一枚，说，跟我的一样。母亲的名字第一次被念对了。|The town came to trace their ancestors’ hands. A child pointed at the smallest print. “Like mine.” For once they spoke my mother’s name correctly.':'我把封条翻了个面，写下自己的名字。明年若有人带灯来，就让她自己选。|I turned the seal over and signed it. If someone comes with a lamp next year, let her choose.')+b('余卷与挑战|Afterword & trials',()=>show('pause'))+b('制作记|Credits',menu('credits'))
 if(m==='finish')html=h('试炼已成|Trial complete')+p(N(l)+'　'+Math.ceil(g.t)+' s')+b('返回窟图|Atlas',()=>{dest='pause';show('map')})
 ui.innerHTML='<section>'+html+'</section>';highlight(sel)
 if(m==='leaves'){
 let s=book.paper
 if(s.type===3||s.clear){
 if(imgKey!==s.l){imgKey=s.l;imgURL=fresco(s.l,true).toDataURL('image/jpeg',.88)}
 ui.querySelector('section').style.setProperty('--image','url('+imgURL+')')}
 }
 if(m==='folio'){
 let art=fresco(page,true,true),grid=document.querySelector('#folio'),n=book.notes[page]
 for(let i=0;i<6;i++){
 let c=document.createElement('canvas');c.width=256;c.height=274
 let ctx=c.getContext('2d')
 if(n>>i&1)ctx.drawImage(art,(i%3)*256,(i/3|0)*274,256,274,0,0,256,274)
 else {ctx.fillStyle='#371f18';ctx.fillRect(0,0,256,274);ctx.fillStyle='#bf9067';ctx.textAlign='center';ctx.font='bold 44px sans-serif';ctx.fillText(i+1,128,150)}
 grid.append(c)}
 }
}
function ending(v){page=v;book.end|=v;save();show('end')}
function target(){
 if(!g.level&&!g.done)return 0;let best=-1,d=Infinity
 if(g.novice){for(let j=0;j<6;j++)if(open(g,j)&&near(g,j))return j;return [0,1,2,3,4,5].findIndex(j=>open(g,j))}
 for(let j=0;j<6;j++)if(open(g,j)){let p=place(j,g.level),dist=Math.hypot(g.x-p.x,g.z-p.z);if(near(g,j))return j
 if(dist<d){best=j;d=dist}}
 return best
}
function chart(n){
 let point=v=>[Math.round(v.x*4+40),Math.round(v.z*4+58)]
 let dot=(v,r,c)=>{let [x,y]=point(v);return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'}
 let s='<svg class="chart" viewBox="0 0 80 106" xmlns="http://www.w3.org/2000/svg">'
 if(!n.mode){
 s+='<polyline points="'+n.trace.map(point).join(' ')+'" fill="none" stroke="#ffd883" stroke-width="1.5"/>'+dot(n.source,2.5,'#ffe18b')+dot(n.end,3,'#7affde')
 }
 n.items.forEach((v,i)=>{
 let [x,y]=point(v)
 s+=dot(v,n.mode?7:4,i===n.near?'#f7d78c':v.linked?'#b03d21':n.selected===i?'#ffbd4f':'#426665')
 if(!n.mode)s+='<path d="M'+(x-3)+' '+(y+(v.flip?-3:3))+'l6 '+(v.flip?6:-6)+'" stroke="#fff4de" stroke-width="1.3"/>'
 else s+='<text x="'+x+'" y="'+(y+3)+'" text-anchor="middle" font-size="9" fill="'+(n.selected===i||n.near===i?'#331f10':'white')+'">'+String.fromCharCode(65+i)+'</text>'
 })
 return s+'<path d="M0 -5 L3 4 L0 2 L-3 4 Z" transform="translate('+point(g)+') rotate('+Math.round(g.a*57.296)+')" fill="white" stroke="#7b220b" stroke-width=".7"/></svg>'
}
function hud(force=false){
 let s=g.b,j=target(),l=g.level,title=N(l),color=L(['日白|Sun','月青|Moon','朱砂|Ember'][s?.c??g.c]),c=s?.c??g.c
 ui.className=s?'walk play':g.trial?'walk aiming':'walk'
 let but=(a,t)=>'<button data-act="'+a+'">'+(touch?L(t).replace(/^(E|H|R|F|Q|Tab) (?=\S)/,''):L(t))+'</button>',tip='',line='',status='',add='',ret=''
  if(g.night){
 let n=g.night,i=n.near
 title=L(expeditions[n.mode])+(g.returnTo?'':'　'+(n.hard+1))
 if(n.mode<2)ret=chart(n)
 if(!n.live&&g.returnTo)status=L(crossings[l][n.phase])
 if(!n.live){tip=rule(g);add=but('e','E 开始|E Start')}
 else if(n.mode>=4){
 let m=n.mode,o=n.items[n.lock],need=o?.c,guide='',name=i=>symbols[i]+L(['日|Sun','月|Moon','朱|Red'][i])
 if([4,6,9,11].includes(m)){
 ret+='<div class="ret focus'+(o?' locked':'')+'">'+(o?'⊕':'⊙')+'</div>'
 guide=o?L('已瞄准 |On target ')+name(need):L('拖动瞄准　Q 配色|Drag to aim　Q match')
 }
 if(m===4)guide+=L('　误点 |　Misses ')+n.hits+'/3'
 if(m===4&&g.novice)guide=!o?L(touch?'点一下纸鸢，灯就照过去|Tap a kite to point the lamp':'点一下纸鸢，灯就照过去|Click a kite to point the lamp'):need===c?L(touch?'颜色对上了，点「点亮」|Colours match. Tap Light':'颜色对上了，按 E 点亮它的眼睛|Colours match. Press E to light its eye'):L(touch?'点「换灯」，换成 |Tap Lamp until it shows ':'按 Q，把灯换成 |Press Q until the lamp shows ')+name(need)
 if(m===5){
 let b=n.boat
 guide=L(['顺推|Forward','刹车|Brake','反推|Reverse'][c])+'　'+Math.hypot(b.vx,b.vz).toFixed(1)+' m/s　'+L('拖动转舵　低于 0.92 入圈|Drag to steer　Dock below 0.92')
 }
 if(m===6)guide+=L('　漏过 |　Lost ')+n.hits+'/3'
 if(m===7)guide=n.listen?L('听钟　|Listen　')+(n.lit<0?'·':name(n.lit)):L(l===10?'倒序　Q 换色 E 应答|Reverse　Q color E answer':'顺序　Q 换色 E 应答|Repeat　Q color E answer')
 if(m===8)guide=name(n.color)+L('　金针入弧 E　失误 |　E inside arc　Misses ')+n.hits+'/3'
 if(m===9)guide=n.order.map((v,k)=>k<n.score?'·':k===n.score?'【'+name(v)+'】':symbols[v]).join('　')
 if(m===10)guide=L('移动双灯　Q 切换　|Move lights　Q switch　')+L((l===11?['同向|Parallel','反向|Opposite','右灯|Right']:['左灯|Left','右灯|Right','同步|Both'])[c])
 if(m===11)guide=L('感应 |Signal ')+n.signal+'%　'+guide
 if(n.warn>0)status=L(m===9?'同色连线勿交叉，末灯可撤回|Match the pattern without crossing. Last undoes':m===7?'重听|Listen again':m===6?'火种漏过|Spark lost':'未合|Mismatch')
 tip=guide
 if(m===4&&g.novice)add=but('q',touch?'换灯|Lamp':'Q 换灯|Q Lamp').replace('<button','<button'+(o&&need!==c?' class=want':''))+but('e',touch?'点亮|Light':'E 点亮|E Light').replace('<button','<button'+(o&&need===c?' class=want':''))
 else if(m!==10&&!n.listen)add=but('e',m===5?'E 送风|E Blow':m===9?'E 牵线|E Link':'E 照印|E Cast')
 }
 else{
 let item=n.mode===3?n.items[n.score]:null
 if(item){let a=Math.atan2(item.x-g.x,g.z-item.z)-g.a;tip=(Math.abs(Math.sin(a))<.27&&Math.cos(a)>.8?'↑':Math.sin(a)<0?'◀':'▶')+' '+Math.round(Math.hypot(item.x-g.x,item.z-g.z))+' m　'+L(n.dark?'屏息中|Hidden':'灯亮|Lit')+'　'+Math.round(n.heat*100)+'%'}
 else tip=n.mode===1?n.items.map((o,j)=>(n.selected===j?'◆ ':i===j?'› ':'')+String.fromCharCode(65+j)+' '+Math.round(n.amounts[j])+'/'+o.c+' → '+o.goal).join('　　 '):n.mode===2?n.score+' / '+n.items.length+'　'+L(opt.layout?'上升 I　下降 K|I Rise　K Dive':'上升 W　下降 S|W Rise　S Dive'):L('沿光路找镜，将光送到青莲|Follow the beam to jade')
 if(n.mode!==2)add=but('e',n.mode===3?'E 明灭|E Hide':i<0?'靠近装置|Move closer':n.mode===0?'E 转镜|E Flip':'E '+String.fromCharCode(65+i))
 }
 line=(n.total>1?n.score+' / '+n.total+'　':'')+Math.max(0,Math.ceil(n.limit-n.time))+' s'
 if(n.live){if(n.help)tip=rule(g);add+=but('h',n.help?'H 收起|H Close':'H 规则|H Rules')}
 add+=but('again','R 重来|R Reset')+but('abandon','返回|Exit')
 ret+=(touch&&n.mode!==4?'<div class=joy data-joy>✥</div>':'')
 }else if(s){
 title+= '　'+(g.j+1)
 if(s.l===12){[tip,line]=types[12].info(s);line=L(line);if(g.novice)tip=s.marks[s.at].c===c?(touch?'花印亮了，点它|A flower is glowing. Tap it':'花印亮了，点它|A flower is glowing. Click it'):(touch?'换灯色，找会发光的花印|Change the lamp until a flower glows':'按 Q 换灯色，找会发光的花印|Press Q until a flower glows')}else if(!l){
 let layer=s.layers[s.at],ok=layer.pins.every(p=>match(s,p)),need=layer.c
 tip=ok&&c===need?'影已入花心　按 E 拓印|Aligned. Press E to print':s.ice?'滑至墙或青石，让黑影合花|Slide to a wall or jade stop. Nest shadows in flowers':!g.j&&!s.seed&&!s.m&&g.kind!=='sprint'?'向右移灯两格，把黑影送进左边花心|Move right twice to cast the shadow into the rosette':'让黑影入花，换到花心同色|Land each shadow. Match the flower filter.'
 if(c!==need&&(!s.ice||ok))tip='按 Q 换到花心的灯色|Press Q to match the filter'
 line=L('所需 |Need ')+symbols[need]+'　'+L(['日白|Sun','月青|Moon','朱砂|Ember'][need])+'　'+(s.at+1)+' / '+s.layers.length+'　'+L('余墨 |Ink ')+(6-s.errors)
 }else {let x=types[l].info(s);tip=x[0];line=L(x[1]||'')}
 if(help)tip=s.l===12?types[12].hint:!l?'灯与影方向相反。青点能刹车，方石挡路。|Shadows move away from light. Jade stops a slide, blocks obstruct it.':types[l].hint
 add=but('e',types[s.l].verb||'E 拓印|E Print')+but('r','R 重来|R Reset')+(g.kind==='sprint'?'':but('h','H 提示|H Hint'))+but('back','退出|Leave')
 }else if(g.trial){
 let b=beacon(g),a=b.pos?b.yaw:Math.atan2(b.ax-g.x,g.z-b.az),d=Math.atan2(Math.sin(a-g.a),Math.cos(a-g.a)),dir=Math.abs(d)<.16?'↑':d<0?'◀':'▶'
 let way=b.pos?(b.aim?'✦':Math.abs(d)>.16?dir:b.pitch>g.p?'↑':'↓'):dir
 tip=b.pos?'':rites[l];let need=L(['日白|Sun','月青|Moon','朱砂|Ember'][b.c])
 status=!b.pos?way+L(' 走上地面光印 | Walk to the floor mark ')+Math.round(Math.hypot(g.x-b.ax,g.z-b.az))+' m':c!==b.c?L('Q 换至 |Q Switch to ')+need:!b.on?L('等亮起 |Wait for light ')+way:way+L(' 让准星停在光心 | Keep the light centered ')
 line=L('归灯 |Rite ')+(g.rite+1)+' / '+(l===11?6:3)+'　'+symbols[b.c]+' '+need+'　'+Math.floor(g.energy/1.16*100)+'%'
 ret='<div class="ret rite" style="color:'+colors[b.c]+'">◎</div>'+(touch?'<div class=joy data-joy>✥</div>':'')
 add=but('auto','Tab 定向|Tab Orient')
 }else if(j>=0){
 let p=place(j,l),d=Math.atan2(p.x-g.x,g.z-p.z)-g.a,da=Math.atan2(Math.sin(d),Math.cos(d)),inReach=near(g,j)
 let f=g.novice?undefined:Array.from({length:6},(_,i)=>i).find(i=>found(g,i)&&!(book.notes?.[l]>>i&1))
 let dir=Math.abs(da)<.22?'↑':da<0?'◀':'▶'
 line=inReach?L('E 进入壁画|E Enter mural'):dir+'　'+L('向悬印走 |Walk to seal ')+Math.round(Math.hypot(p.x-g.x,p.z-g.z))+' m'
 if(!g.done&&l===0&&!inReach&&touch)status=L('左圆行走，右侧拖动环视|Left pad to walk. Drag to look.');else if(!g.done&&l===0&&!inReach)status=L(opt.layout?'IJKL 行走，拖动环视|IJKL to walk. Drag to look.':'WASD 行走　拖动环视　Tab 循迹|WASD walk · Drag to look · Tab guide')
 else if(g.steps<7||inReach&&!(book.notes?.[l]>>j&1))status=g.novice?'':L('切换灯色，照画心找隐藏底画|Change filter and light the center for underprints')
 if(l===3&&!inReach&&!g.night){
 let dx=spans[g.c]-g.x,bank=g.z>=south?1:-1
 if(g.span!=null)status=L('踏板已锁住，走到对岸松弦|Span latched until you reach a bank')
 else if(g.z>north-6&&g.z<south+6||passage(g,p.x,p.z)){
 let side=dx*Math.cos(g.a)+(bank>0?g.z-south:g.z-north)*-Math.sin(g.a)
 status=L('Q 切换三道悬桥　|Q Raise a different span　')+symbols[g.c]+' '+(Math.abs(dx)<1.38?L('桥已接通|Aligned'):(side<0?'◀ ':'▶ ')+Math.round(Math.abs(dx))+' m')
 }}
 if(f!==undefined){status='';add+=but('f','F 收录底画|F Trace print')}
 if(lead||leadAt){status=line='';if(leadAt)add=''}
 else if(inReach){add+=but('e',physical(j)?'E '+L(expeditions[routes[l][j]]):'E 入画|E Enter');line=''}
 else if(touch)add+=but('auto','循迹|Guide')
 ret='<div class=ret>✧</div>'+(touch?'<div class=joy data-joy>✥</div>':'')
 }
 if(fxTime>0)status=L(msg)
 if(subtitle&&subtitle.until>clock&&subtitle.level===l&&!s&&!g.night){
 ret+='<aside>'+L(subtitle.body)+'</aside>'
 if(!g.trial)status=''
 }
 let html='<div class=hud><b>'+title+'</b><br><small>'+(s?'':ch(l)+'　')+(g.novice?'<i class=lamps>'+'●'.repeat(count(g.done))+'○'.repeat(6-count(g.done))+'</i>　':count(g.done)+'/6　')+(g.kind==='sprint'?Math.floor(g.t)+' s':'')+'</small></div><div class=top>'+ (g.night&&g.night.mode<4?'':but('q','<span style="color:'+colors[c]+'">'+symbols[c]+' '+(opt.blind?c+1:'')+'</span> '+color+(touch?'':' Q')))+but('pause','Ⅱ')+'</div>'+ret+(tip?'<div class=tip>'+say(L(tip))+'</div>':'')+(status?'<div class=pop><span>'+say(status)+'</span></div>':'')+'<footer>'+(line?'<span>'+say(line)+'</span> ':'')+add+'</footer>'
 if(force||ui._prev!==html){ui.innerHTML=html;ui._prev=html}
}
function input(a){
 if(mode==='first'){if(a==='pause'||a==='back')return pause();if(a==='skip')return finishFirst();if(g.first.t>NAME)finishFirst();return}
 if(mode!=='walk'){
 if(mode==='leaves'&&book.paper.type===3&&!book.paper.clear&&['l','u','r','d'].includes(a)&&selection>=book.paper.cells.length){if(a==='u'){highlight(book.paper.chosen);return}}
 if(a==='e')ui.querySelector('.sel')?.click()
 if(a==='back'){if(mode==='leaves')closeLeaf();else if(mode==='papers')show('trials');else if(mode==='pause'){buttons[0]()}else if(['settings','credits','map','journal','slots'].includes(mode))back();else if(mode==='defeat'||mode==='success')quitNight();else if(mode==='lose')retry();else if(mode==='trials'||mode==='story'||mode==='folio')show(mode==='trials'?'map':'journal')}
 if(['d','r','l','u'].includes(a))highlight(selection+('dr'.includes(a)?1:-1)*(mode==='leaves'&&'du'.includes(a)&&selection<book.paper.cells.length&&!book.paper.clear?book.paper.w:1))
 return
 }
 let s=g.b
 if(a==='pause'||(a==='back'&&!s))return pause()
 if(g.night){
 if(a==='h'&&g.night.live){g.night.help=!g.night.help;return}
 if(a==='q'&&g.night.mode>=4){g.c=(g.c+1)%3;fx('bell',g.c)}
 if(a==='e'){tapNight(g);fx('bell',g.c);if(g.night.win||g.night.fail)finishNight();else save();return}
 if(a==='again'||a==='auto')again()
 if(a==='abandon')quitNight()
 return}
 if(a==='auto'){if(s)retry();else if(g.trial)auto=-2;else auto=target();return}
 if(s){
 if(a==='back')return leave()
 if(a==='r'&&arguments[1]==='reset')return retry()
 if(a==='h'){if(g.kind!=='sprint'){help=!help;g.hints++}return}
 let old=s.at;act(s,a);if(g.novice&&s.l===12&&s.at>old&&!s.win)s.pop=.7;g.c=s.c;fx(s.l===5?'bell':old!==s.at?'page':a==='q'?'bell':'turn',s.l===5?s.x:s.c)
 if(s.flash&&old===s.at&&a==='e'&&!s.l)pop('影或灯色未合|Check shadow and filter',1)
 fresh();if(mode==='walk')save()
 }else if(a==='q'){g.c=(g.c+1)%3;fx('bell',g.c)}
 else if(a==='f'&&!g.novice){for(let j=0;j<6;j++)if(found(g,j)&&!(book.notes[g.level]>>j&1)){book.notes[g.level]|=1<<j;save();fx('page');pop('底画已入册|Underprint collected');break}}
 else if(a==='e'){let j=target();if(physical(j)&&open(g,j)&&near(g,j)){cross(g,j);fx('page');fxTime=0;walk()}
 else if(j>=0&&focus(g,j)){
 if(g.kind==='story'&&underpaint(g.level,j)){g.b=rub(g.level);g.b.c=g.c}
 fx('bell');fxTime=0;auto=-1;save()}else pop('再靠近一些，面向悬印|Move closer and face the seal')}
}
ui.onclick=e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.act){sound(opt.vol/10);input(b.dataset.act,'reset')}else choose(+b.dataset.i)}
ui.onpointerdown=e=>{
 if(mode==='first'&&!e.target.closest('button')){
 sound(opt.vol/10);let f=g.first;if(f.t>NAME)return finishFirst();if(f.t>=0)return
 ui.setPointerCapture(e.pointerId);let v=floorAt(cam,e.clientX,e.clientY),[x,y]=onScreen(cam,f);if(!v)return
 // Take hold of the lamp where it stands, or call it to the finger.
 let held=Math.hypot(e.clientX-x,(e.clientY-y)*.7)<Math.max(56,innerHeight*.12)
 let w=drift(f);f.x+=w[0];f.y+=w[1];f.ax=f.x;f.ay=f.y;grab={id:e.pointerId,x:held?f.x-v[0]:0,y:held?f.y-v[1]:0};aim(f,v[0]+grab.x,v[1]+grab.y);return}
 if(mode!=='walk'||e.target.closest('button'))return
 sound(opt.vol/10);ui.setPointerCapture(e.pointerId);pointer[e.pointerId]={x:e.clientX,y:e.clientY,joy:e.target.hasAttribute('data-joy'),sx:e.clientX,sy:e.clientY,at:clock}
 if(g.b){let hit=coords(e.clientX,e.clientY);if(hit)input(hit)}
}
ui.onpointermove=e=>{
 if(grab&&grab.id===e.pointerId&&mode==='first'){let v=floorAt(cam,e.clientX,e.clientY);if(v)aim(g.first,v[0]+grab.x,v[1]+grab.y);return}
 let p=pointer[e.pointerId];if(!p||g.b)return
 if(g.novice&&!p.joy&&!p.far){if(Math.hypot(e.clientX-p.sx,e.clientY-p.sy)<9)return;p.far=true;p.x=e.clientX;p.y=e.clientY;seek=-1}
 auto=-1;lead=false;leadAt=0;let x=e.clientX-p.x,y=e.clientY-p.y
 if(p.joy){stick=[clamp(x/36,-1,1),clamp(-y/36,-1,1)];return}
 g.a+=x*.004;g.p=clamp(g.p-y*.004,-1,1.22);p.x=e.clientX;p.y=e.clientY}
ui.onpointerup=ui.onpointercancel=e=>{if(grab?.id===e.pointerId)grab=null;let q=pointer[e.pointerId];if(q&&!q.joy&&!q.far&&g.novice&&mode==='walk'&&g.night?.mode===4&&e.type==='pointerup')pick(e.clientX,e.clientY);if(pointer[e.pointerId]?.joy)stick=[0,0];delete pointer[e.pointerId]}
// Click a kite and the lamp turns to it. A second click on a matched kite lights it.
function pick(x,y){
 let n=g.night,t=Math.tan(cam.fov*Math.PI/360),a=g.a+Math.atan((x/innerWidth*2-1)*t*cam.aspect),p=g.p+Math.atan((1-y/innerHeight*2)*t),best=-1,d=.24
 n.items.forEach((o,i)=>{if(o.done)return;let r=Math.hypot(...bearing({...g,a,p},o));if(r<d){d=r;best=i}})
 if(best<0)return
 if(best===n.lock&&n.items[best].c===g.c)return input('e')
 seek=best
}
function mapKey(k){
 let d=(opt.layout?'jilk':'awds').indexOf(k)
 if(d>=0)return 'lurd'[d]
 return ({arrowleft:'l',arrowup:'u',arrowright:'r',arrowdown:'d',e:'e',enter:'e',' ':'e',escape:'back',p:'pause',q:'q',r:'reset',h:'h',f:'f',tab:'auto'})[k]}
onkeydown=e=>{
 if(e.code==='KeyV'&&!e.repeat&&['title','walk'].includes(mode)){document.body.classList.toggle('photo');return}
 let k=e.key.toLowerCase(),a=mapKey(k);if(!a||e.metaKey||e.ctrlKey||e.altKey)return
 e.preventDefault();if(!e.repeat)sound(opt.vol/10)
 if(k==='tab'&&mode==='walk'&&(g.b||g.night))return
 keys[k]=true;leadAt=0;if(!lead||'lurd'.includes(a)){auto=-1;lead=false}
 if(mode==='first'&&'lurd'.includes(a)){sound(opt.vol/10);return}
 if(e.repeat&&(!g.b||!['l','u','r','d'].includes(a)))return
 if(a==='reset'){if(g.night&&(mode==='walk'||mode==='defeat'))again();else if(g.b&&mode==='walk')retry();else if(mode==='defeat'||mode==='success')quitNight();else if(mode==='lose')retry();return}
 if(!g.b&&mode==='walk'&&'lurd'.includes(a))return
 input(a)
}
onkeyup=e=>delete keys[e.key.toLowerCase()]
onblur=()=>{keys={};stick=[0,0];if(mode==='walk'&&!params.has('test'))pause()}
onpagehide=save
function pad(){
 let p=navigator.getGamepads?.()[0]
 if(!p){gamepad=[0,0,0,0];return}
 gamepad=p.axes.slice(0,4).map(x=>Math.abs(x)<.19?0:x)
 let actions=['e','back','q','f','h','auto','','','','pause','','','u','d','l','r']
 p.buttons.forEach((x,i)=>{if(x.pressed&&!padOld[i]&&actions[i])input(actions[i]);padOld[i]=x.pressed})
 if(g.b||mode!=='walk'){let [x,y]=gamepad;if(!x&&!y)repeat=0;else if(clock>repeat){input(Math.abs(x)>Math.abs(y)?x<0?'l':'r':y<0?'u':'d');repeat=clock+.22}}
}
function finishNight(){
 const n=g.night
 if(n.win&&g.returnTo){fresh();return}
 if(n.win){let id='n'+g.level+'-'+n.hard;book.records[id]=Math.min(book.records[id]||Infinity,Math.ceil(n.time));fx('win')}else fx('fail')
 save();show(n.win?'success':'defeat')
}
function frame(dt){
 clock+=dt;fxTime-=dt
 if(mode==='first')return first(dt)
 if(mode!=='walk')return
 g.t+=dt
 if(leadAt&&clock>leadAt){leadAt=0;guide()}
 if(g.b?.pop>0)g.b.pop=Math.max(0,g.b.pop-dt)
 if(g.b){let s=g.b,b=s.bell;tick(s,dt);if(s.bell>=0&&s.bell!==b)fx('bell',s.bell);fresh();return}
 let [x,y,u,v]=gamepad
 let key=k=>+!!keys[k],a=opt.layout?'jilk':'awds',h=key(a[2])-key(a[0])+stick[0]+x,w=key(a[1])-key(a[3])+stick[1]-y
 g.a+=(key('arrowright')-key('arrowleft')+u)*dt*1.84
 g.p=clamp(g.p+(key('arrowup')-key('arrowdown')-v)*dt*1.42,-1,1.22)
 if(g.night){
 let n=g.night,score=n.score,lit=n.lit
 if(seek>=0){if(n.items[seek].done)seek=-1;else{let [u,v]=bearing(g,n.items[seek]);g.a+=clamp(u,-.05,.05);g.p+=clamp(v,-.05,.05)}}
 else if(g.novice&&n.mode===4&&!Object.keys(pointer).length){
 // Never leave a newcomer facing an empty hall: drift until a kite is back in view.
 let near=n.items.filter(o=>!o.done).map(o=>bearing(g,o)).sort((a,b)=>Math.hypot(...a)-Math.hypot(...b))[0],t=Math.tan(cam.fov*Math.PI/360),w=Math.atan(t*cam.aspect)*.7,h=Math.atan(t)*.6
 if(near){if(Math.abs(near[0])>w)g.a+=clamp(near[0],-.03,.03);if(Math.abs(near[1])>h)g.p+=clamp(near[1],-.02,.02)}}
 nightly(g,dt,h,w)
 if(n.lit!==lit&&n.lit>=0)fx('bell',n.lit*2)
 if(score!==n.score){fx('bell');if(!n.fail&&!n.win)save()}
 if(n.win||n.fail)finishNight()
 return}
 if(g.trial){
 if(auto===-2){let b=beacon(g),h=b.pos?b.yaw:Math.atan2(b.ax-g.x,g.z-b.az),d=h-g.a
 g.a+=clamp(Math.atan2(Math.sin(d),Math.cos(d)),-.04,.04)
 g.p+=clamp((b.pos?b.pitch:-.19)-g.p,-.03,.03)
 if(Math.cos(d)>.994){if(!b.pos)w=1;else if(b.aim)auto=-1}}
 if(riteTick(g,dt)){fx('page');if(!g.trial){auto=-1;pop('四壁已明　内龛开启|The inner shrine opens');save();guide()}}
 }else if(auto>=0){let j=place(auto,g.level),via=passage(g,j.x,j.z),dx=(via||j).x-g.x,dz=g.z-(via||j).z,d=Math.atan2(dx,dz)-g.a
 g.a+=clamp(Math.atan2(Math.sin(d),Math.cos(d)),-.046,.046);g.p+=.05*(.12-g.p)
 if(via){if(Math.cos(d)>.994)w=1}else if(near(g,auto)){let j=auto;auto=-1;if(lead){lead=false;enter(j)}}else if(Math.hypot(dx,dz)<4){let e=-j.a-g.a;g.a+=clamp(Math.atan2(Math.sin(e),Math.cos(e)),-.1,.1)}else if(Math.cos(d)>.93)w=1}
 let old=g.steps;move(g,h,w,dt)
 if(Math.floor(old/1.67)!==Math.floor(g.steps/1.67))fx('step')
 if(Math.floor(g.t/4)!==Math.floor((g.t-dt)/4))save()
}
let last=0,acc=0
function loop(t){
 requestAnimationFrame(loop);if(freeze)return
 let dt=Math.min(.25,(t-last)*.001);last=t;acc+=dt;pad();music(g.level)
 while(acc>=1/60){acc-=1/60;frame(1/60)}
 if(mode==='walk')hud()
 render(g,mode,clock,dt,opt)
 if(mode==='first'&&hand){let [x,y]=onScreen(cam,g.first);hand.style.transform='translate('+x+'px,'+y+'px)';hand.style.opacity=g.first.t<0&&g.first.idle>(g.first.moved?5:.5)?1:0}
}
if(params.has('test'))window.test={get g(){return g},get mode(){return mode},show,focus,beginLeaf,renderer,opt,frame,go,night,input,drive:(x,y,u,v)=>gamepad=[x,-y,u,-v],render:dt=>{if(mode==='walk')hud();render(g,mode,clock,dt,opt)},freeze(v){freeze=v},open(i=0){slot=i;book=empty();go(0)}}
// Nothing saved yet: no title page, straight to the lamp.
if([0,1,2].some(i=>read(i,null)?.save)||params.has('title')){show('title');build(0)}else{slot=0;book=empty();go(0)}
requestAnimationFrame(loop)
