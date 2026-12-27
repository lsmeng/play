import {march,detour,rejoin,epilogue} from './march-tc26.mjs'
import {forecast} from './forecast-tc26.mjs'
import {works,available,sites} from './works.mjs'
import signals from './signals.mjs'
import {volley,inOrder,reachAt} from './rules.mjs'
import {contract,tactics,explain} from './contracts-tc26.mjs'
import {gear,legal,talent,eliteText} from './game-tc26.mjs'
import puzzles from './puzzles.mjs'
import * as V from './view.mjs'
import {opening,hero,goal} from './opening.mjs'
import {deploy,init,step,alive,sim,types,dist,cells,x,y,valid,hazard} from './rules.mjs'
import {names,roles,faction,bonds,skill,orders,effects,perk,chapters,cap,start,action,active,config,price,settle} from './game-tc26.mjs'
import {unlock,music,sound} from './music.mjs'
const $=id=>document.getElementById(id),read=(k,d)=>JSON.parse(window.__saveStore.getItem('qh:'+k)||'null')??d,write=(k,d)=>window.__saveStore.setItem('qh:'+k,JSON.stringify(d))
const opt=read('options',{lang:+!!window.startEnglish,vol:54,quality:matchMedia('(pointer:coarse)').matches?0:1,calm:false,color:false,font:1,key:'Space',slot:0})
const t=s=>(s||'').split('|')[opt.lang]||s?.split('|')[0]||'',zh=(a,b)=>opt.lang?b:a
let party=[],inherit=null,mergeNote=""
let g,b,menu='',phase='home',sub='',selected=-999,history=[],aim=false,relay=0,order=null,preview=0,replay=-1,paused=false,speed=1,acc=0,tipTimer,mode='story',chapter=0,bind=false,pad=0
let point=false,profile,shown,lastBeat,guide,offer=-1
const load=()=>{profile=read(opt.slot,{wins:[],hard:[],awards:[],battles:0,buys:0,record:0,seal:-1})}
load()
const save=()=>{
 if(g&&phase!=='home'&&g.mode!=='opening')profile.game={g,phase,t:b?.t||0,order}
 write(opt.slot,profile);write('options',opt)
}
// Newcomers get the board first and the side column piece by piece. A slot
// with any history, or a dismissed opening, never sees this.
const newcomer=()=>[0,1,2].every(i=>{const d=read(i,null);return !d||!d.opened&&!d.game&&!d.battles&&!d.wins?.length&&!d.solved?.length&&!d.timed?.length&&!d.record})
const folded=()=>!!g&&(g.mode==='opening'||!!g.first&&g.mode==='story'&&!g.main&&g.w<2)
const stageOf=()=>g?.first&&g.mode==='story'?g.w-1:9
let slow=1,slowFor=0,curtain=0,foeHp=0,tries=0,grab=null
const foeSum=units=>units.reduce((n,a)=>n+(a.side?a.hp:0),0)
const btn=(id,label,cls='',disable=false,tip='')=>'<button data-do="'+id+'" class="'+cls+'" '+(disable?'disabled':'')+(tip?' data-tip="'+tip+'"':'')+'>'+label+'</button>'
const row=(...a)=>'<div class="row align">'+a.join('')+'</div>',P=a=>'<p>'+a+'</p>',small=a=>'<small>'+a+'</small>',strong=a=>'<b>'+a+'</b>',coin=n=>'<i class="coin"></i>'+n
const name=a=>a.boss?t(chapters[g.c][2]):a.side?t(roles[a.k%6]):t(names[a.k])
const impact=k=>{
 if(k===0)return (b.cfg.bond[2]===3?zh('九格','Square'):zh('十字','Cross'))+zh('敌伤'+volley(b.cfg),' • '+volley(b.cfg)+' damage')+(b.cfg.perks.includes(4)?zh('，停一拍',', stun 1'):'')
 if(k===2&&b.cfg.perks.includes(7))return zh('十字友军回122并解缚','Cross • heal 122, clear stun')
 return t(effects[k])
}
const reach=a=>reachAt(shown,a)
const stats=(k,s=1)=>{const a=deploy({k,s},0);return (s>1?zh("★"+s+" 基础 ","★"+s+" base "):"")+t(roles[k===12?6:k%6])+'　'+[a.hp,a.d,a.r].join(' / ')+'<br>'+t(skill[k===12?6:k%6])+(k<12?'<br>'+strong(t(talent[k])):'')}
const doctrine=i=>i<8?t(perk[i]):zh('缴获 ','Capture ')+gear[i-8].map(t).join('　')
const device=a=>a?.kit==null?'':gear[a.kit].map(t).join('　')
const details=a=>'<b>'+name(a)+'</b>　'+zh('体力 ','HP ')+a.hp+'/'+a.max+'　'+zh('攻 ','ATK ')+a.d+'　'+zh('射程 ','Reach ')+reach(a)+'<br>'+(a.k===12&&b.cfg.oath?zh('每拍前进','Advance each beat'):a.k%6===2&&!a.side&&b.cfg.perks.includes(1)?zh('冲锋受限','Charge disabled'):t(skill[a.k===12?6:a.k%6]))+(a.elite?'<br>'+t(eliteText[a.elite]):'')+(!a.side&&a.k<12&&!(a.k%6===2&&b.cfg.perks.includes(1))?'<br>'+strong(t(talent[a.k])):'')+(a.boss?'<br>'+t(chapters[g.c][3]):'')+(a.kit==null?'':'<br>'+device(a))
const title=s=>'<h2>'+s+'</h2>'
const daily=()=>Number(new Date().toISOString().slice(0,10).replaceAll('-',''))
const demo=()=>{
 let a=start()
 action(a,'buy',0);action(a,'move',1,29);action(a,'move',4,22);action(a,'move',3,33)
 let d=config(a);d.foes[0].boss=true;d.foes.push({id:-4,k:9,s:1,p:10})
 return init(d)
}
const badges=()=>[
 ...chapters.map((a,i)=>[zh('平定','Conquer ')+t(a[0]),profile.wins.includes(i)]),
 ...[1,12,36,72].map(i=>[zh('胜仗 ','Victories ')+i,profile.battles>=i]),
 ...[5,30,90].map(i=>[zh('招募 ','Recruits ')+i,profile.buys>=i]),
 [zh('全员生还','No losses'),profile.clean],[zh('三星名将','Third star'),profile.star],[zh('三将同袍','Three of a kind'),profile.bond],
 [zh('一令三伤','Three in a volley'),profile.triple],[zh('险阵告捷','Win a wager'),profile.risk],[zh('逆转败局','Recover after defeat'),profile.recover],
 [zh('每日破局','Daily clear'),profile.daily],[zh('鏖战十二胜','Endless 12'),profile.record>=12],[zh('破强敌','Hard clear'),profile.hard.length],[zh('不落一令取胜','Win without an order'),profile.silent],[zh('印归一统','Reunite the seal'),profile.wins.length===12]
]
function notice(m){
 $('toast').innerHTML=m;$('toast').style.display='block'
 clearTimeout(tipTimer);tipTimer=setTimeout(()=>$('toast').style.display='none',1900)
}
function fresh(c,m){
 chapter=c;mode=m
 let seed=m==='daily'?daily():Math.floor(Math.random()*999999)+1
 g=m==="story"&&inherit?.c===c?march(c,seed,profile.seal,inherit.party):start(c,m,seed,m==='daily'?-1:profile.seal,m==='story'?profile.heir:-1)
 inherit=null
 if(m==='puzzle'||m==='signal'){g=structuredClone((m==='signal'?signals:puzzles)[c]);g.index=c}
 if(c===0&&m==='story'&&!profile.battles){g.seed=1;if(debut)g.first=true}
 debut=false
 setup()
}
let debut=false
function prologue(){
 g=opening();foeHp=0;setup()
}
function play(id,p){
 if(!action(g,'move',id,p))return
 selected=-999;b=init(config(g));phase='fight';paused=aim=false;speed=1;acc=.16;sound('buy');render(true)
}
let victor
function cinema(hard,seconds,p,strength,by){
 victor=by?.hp>0?by.p:p
 if(opt.calm)return
 slow=hard;slowFor=seconds;V.close(p,strength,victor)
}
function setup(){
 slow=1;slowFor=curtain=0;V.wide()
 mergeNote=''
 mode=g.mode;chapter=g.c
 point=false
 if(!g.main&&(!g.prepStart||g.round!==g.prepStart.round)){delete g.prepStart;g.prepStart=structuredClone(g)}

 phase='prep';b=init(config(g));history=[];order=null;menu='';selected=-999;paused=false;aim=false;relay=0;acc=0;preview=0;replay=-1;offer=-1
 render();save()
}
function resume(){
 point=false
 let data=profile.game
 g=data.g;phase=data.phase;mode=g.mode;chapter=g.c;order=data.order
 menu='';history=[];aim=false;relay=0;preview=0;replay=-1;selected=-999;acc=0;paused=phase==='fight'
 b=init(config(g))
 for(let i=0;i<data.t;i++)step(b,order?.t===i+1?order:null)
 render()
}
function home(){
 mergeNote='';inherit=null
 point=false
 phase='home';g=null;menu='';preview=0;replay=-1;aim=false;b=demo();render()
}
function stageTitle(){
 let a=profile.game?.g
 return '<section class="home"><div class="mother" style="width:9em"></div><h1>'+zh('群雄棋局','Warring Seals')+'</h1><div class="call">'+zh('玉玺碎成十二片。你掌一枚虎符，能否再聚山河？','Twelve lost shards. One command to turn the tide.')+'</div><nav>'+
 btn(a?'resume':'map',a?zh('续弈　','Resume ')+t(chapters[a.c][0])+' '+(a.w+1)+'/6':zh('起兵入关','Begin'),'mainbtn')+
 (a?btn('map',zh('战役','Campaign')):btn('new0',zh('初阵教学','Tutorial')))+btn('modes',zh('奇局','Challenges'))+btn('career',zh('功名','Honors'))+btn('slots',zh('存档 ','Save ')+(opt.slot+1))+btn('settings',zh('设置','Settings'))+btn('credits',zh('制作','Credits'))+'</nav><div class="bottom">'+btn('lang',zh('English','中文'),'frame')+'</div></section>'
}
function modal(head,content,big=false,back='close'){
 return '<section class="sheet"><div class="dialog '+(big?'big':'')+'">'+row(title(head),btn(back,zh('返回','Back')))+'<hr>'+content+'</div></section>'
}
const modes={signal:'一令翻盘|One order',oath:'誓战|Oaths',puzzle:'一手残局|One move',story:'战役|Story',hard:'强敌|Hard',daily:'每日|Daily',endless:'无尽|Endless'}
const seals=['开局多 2 钱|Start with 2 more','前锋开局 +20 体力|Front row +20 HP','射手攻击 +3|Ranged attack +3']
function legacy(){
 if(!profile.unlocked?.length)return ''
 return P(zh('旧部随行　选一名替代战役第三将，已有同名则保留原阵。','Veteran replaces the third story starter unless already present.'))+
  profile.unlocked.map(i=>btn('heir:'+i,t(names[i]),profile.heir===i?'on':'')).join('')+'<hr>'
}
function panel(){
 if(menu==='map'){
  let aa=mode==='oath'?profile.oaths||[]:mode==='hard'?profile.hard:profile.wins
  return modal(t(modes[mode]),P(zh('每卷六战。战役凯旋后可挑三将续征。','Six battles each. March with three veterans after story clears.'))+
   '<div class="chapters">'+chapters.map((a,i)=>btn('chapter:'+i,small((i+1)+'　'+(aa.includes(i)?'◆ '+(profile.merits?.[mode]?.[i]??(mode==='story'?profile.best?.[i]||0:0))+zh(' 功',' merit'):zh('关主 ','Lord ')+t(a[2])))+'<div class="brush">'+t(a[0])+'</div>','chapter')).join('')+'</div>',true)
 }
 if(menu==='intro'){
  const a=chapters[chapter]
  return modal(t(a[0]),P(t(a[4]))+(inherit?.c===chapter?P(strong(zh('亲军随行　','Veterans • ')+inherit.party.map(i=>t(names[i])).join(' / '))):'')+P(strong(mode==='oath'?t(contract[chapter]):t(a[1])))+P(t(a[2])+'　'+t(a[3]))+
   P(mode==='hard'?zh('敌军体力和攻击 ×1.15。','Enemy HP and damage ×1.15.'):mode==='daily'?zh('按 UTC 日期定局，不带印，一败重开。','One UTC seed. No seal. Defeat ends run.'):mode==='endless'?zh('六胜换地，继承全军。一败结算。','Carry the army every six wins. Defeat ends run.'):'')+
   (profile.game?P('<em>'+zh('出征将覆盖本槽断点。','Replaces this slot’s current run.')+'</em>'):'')+btn('begin',zh('出征','March'),'mainbtn'),false,['story','hard','oath'].includes(mode)?'mapBack':'modes')
 }
 if(menu==='signals')return modal(t(modes.signal),P(zh('阵容固定，只能落令一次。第三拍起可落令，暂停后可逐拍推演。','Fixed formation. One order from beat three. Pause to step through the fight.'))+
  '<div class="puzzles">'+chapters.map((a,i)=>row(t(a[0]),'<div>'+orders.slice(0,3).map((s,j)=>btn('signal:'+(i*3+j),t(s),profile.timed?.includes(i*3+j)?'chosen':'')).join('')+'</div>')).join('')+'</div>',true,'modes')
 if(menu==='puzzles')return modal(t(modes.puzzle),P(zh('只准移动或交换一次。禁用军令。每道题都有解。','One move or swap. No orders. Every board is solvable.'))+
  '<div class="puzzles">'+chapters.map((a,i)=>row(t(a[0]),'<div>'+cells.slice(0,6).map(j=>btn('puzzle:'+(i*6+j),j+1,profile.solved?.includes(i*6+j)?'chosen':'')).join('')+'</div>')).join('')+'</div>',true,'modes')
 if(menu==='pconfirm')return modal(t(modes[mode]),P(zh('覆盖当前断点？','Replace the current run?'))+btn('begin',zh('开局','Begin'),'mainbtn'),false,mode==='signal'?'signals':'puzzles')
 if(menu==='modes')return modal(zh('奇局','Challenges'),'<div class="stack">'+btn('signals',zh('一令翻盘　','One order ')+(profile.timed?.length||0)+'/36')+btn('puzzles',zh('一手残局　','One move ')+(profile.solved?.length||0)+'/72')+btn('oath',zh('誓战　十二道军约','Twelve Oaths'))+btn('hard',zh('强敌战役　更强敌军','Hard campaigns'))+btn('daily',zh('每日一局　','Daily ')+daily())+btn('endless',zh('无尽　最高连胜 ','Endless • Best ')+profile.record)+'</div>')
 if(menu==='slots')return modal(zh('存档','Saves'),'<div class="stack">'+[0,1,2].map(i=>{
  let d=read(i,{}),a=d.game?.g
  return btn('slot:'+i,(i+1)+'　'+(a?t(chapters[a.c][0])+' '+(a.w+1)+'/6':zh('无断点','No run'))+'　'+(d.battles||0)+zh(' 胜',' wins'),opt.slot===i?'on':'')
 }).join('')+'</div>')
 if(menu==='career'){
  let list=badges()
  return modal(zh('功名','Honors')+' '+list.filter(a=>a[1]).length+'/'+list.length,P(zh('首次平定三个不同战役各解锁一枚军印，选一枚带入新局。','Each of the first three clears grants one seal. Equip one before starting.'))+
   row(...seals.map((s,i)=>btn('seal:'+i,t(s),profile.seal===i?'on':'',i>=profile.wins.length)))+legacy()+'<hr><div class="chapters">'+list.map(([n,d])=>'<span>'+(d?strong('◆ '+n):small('◇ '+n))+'</span>').join('')+'</div>',true)
 }
 if(menu==='credits')return modal(zh('制作名单','Credits'),P(zh('群雄棋局　原创单机作品','Warring Seals'))+P(zh('设计、程序、彩雕与作曲　Codex','Design, code, diorama and score — Codex'))+P('Three.js　/　LXGW WenKai　/　Ma Shan Zheng')+P(zh('角色取自历史，战局为虚构。','An imagined campaign with historical commanders.')))
 if(menu==='settings')return modal(zh('设置','Settings'),'<div class="stack">'+row(zh('画质','Graphics'),...[zh('低','Low'),zh('中','Med'),zh('高','High')].map((v,i)=>btn('quality:'+i,v,opt.quality===i?'on':'')))+
 row(zh('音乐与音效','Volume'),'<input aria-label="volume" type="range" min="0" max="100" value="'+opt.vol+'">')+
 row(zh('字号','Text'),btn('font',opt.font===1?zh('标准','Normal'):zh('大','Large')))+
 row(zh('色弱标记','Color assist'),btn('color',opt.color?'◆':'◇'))+row(zh('减少震动','Reduce shake'),btn('calm',opt.calm?'◆':'◇'))+
 (matchMedia('(pointer:coarse)').matches?'':row(zh('开战 / 暂停键','Fight / Pause'),btn('bind',bind?'…':opt.key)))+row(zh('语言','Language'),btn('lang',zh('English','中文')))+(matchMedia('(pointer:coarse)').matches?'':small(zh('手柄方向键移动，A 确认，B 返回，开始键暂停。','D-pad moves, A confirms, B returns, Start pauses.')))+'</div>',false,phase==='home'?'close':'pause')
 if(menu==='pause')return modal(zh('休战','Pause'),'<div class="stack">'+btn('close',zh('继续','Resume'),'mainbtn')+btn('manual',zh('兵书','Rules'))+btn('settings',zh('设置','Settings'))+btn('home',zh('保存回标题','Save and quit'))+'</div>')
 if(menu==='manual')return modal(zh('兵书','Field manual'),P(zh('下三排布阵。选将再点格子，可与他人换位。同名同星自动合成，最多三星。血量变化会改变集火，合星可撤回。满员入候补。每胜换市，补满体力。上阵和候补合计最多十人。','Deploy in the lower three rows. Select then swap. Two equal copies merge, up to three stars. HP affects targeting. Undo a fusion to revert. Extra units wait on the bench. Wins refresh the market and heal the army. Roster limit 10.'))+P(zh('奇数拍我方先动，偶数拍敌方先动。按入队序逐个找最近敌人，同距偏向残血。攻击或前进一格，骑兵走两格。普通战限24拍。','You move first on odd beats. In recruitment order, hit the nearest target or advance a tile (riders two). Prefer wounded targets on ties. Normal limit 24 beats.'))+
 P(zh('从第二战起，每处战场有一种工事。点军阵下的工事名，再选发光格。双方都能利用地形，请先预演。','From battle two, each map has its own field work. Tap its name under Army and pick a lit tile. Terrain can help either side. Scout before fighting.'))+P(zh('战役第二、四战可驰援，以友军代战。常胜一功，加注或驰援胜得两功。败退扣一功，最低为零。过卷记录最高军功。','Story battles 2 and 4 allow relief instead. Earn 1 merit per win, 2 on wagers or relief. Defeat costs 1, down to zero. Best merit is saved on clear.'))+P(zh('点选敌我棋子可看前两拍。青线移动，红线攻击，按不落令推算。列从左至右 A 到 G，排从上至下 1 到 6。同阵营上阵两位 / 三位不同将领，全军受益。数值为体力、攻击、射程。','Select a unit to see two beats without orders. Jade moves, red hits. Files A to G, rows 1 to 6 from the top. Deploy 2 / 3 distinct names of one faction to buff the army. Stats show HP, attack, reach.'))+bonds.map((s,i)=>P(strong(t(faction[i]))+' '+t(s))).join('')+
 '<div class="chapters">'+names.slice(0,12).map((s,i)=>'<div>'+t(faction[Math.floor(i/3)])+' '+strong(t(s))+'<br>'+small(stats(i))+'</div>').join('')+'</div>',true,'pause')
 return ''
}
function shop(){
 return '<footer><div class="stack">'+row(coin(g.gold),small(active(g).length+'/'+cap(g)))+btn('roll',zh('换将 1','Roll 1'),'frame',!g.gold)+'</div><div class="store">'+g.shop.map((k,i)=>{
  if(k==null)return btn('',zh('已招','Sold'),'',true)
  let same=g.army.some(a=>a.k===k&&a.s===1),c=types[k][3]
  return btn('buy:'+i,row('<strong>'+t(names[k])+'</strong>',small(coin(c)))+row(small(t(faction[Math.floor(k/3)])+' '+t(roles[k%6])),same?'<b>'+zh('合星','Fuse')+'</b>':''),'slip',g.gold<c||g.army.length>=10&&!same,stats(k))
 }).join('')+'</div></footer>'
}
function hints(){
 if(g.c||g.mode!=='story'||g.w>(g.first?4:3)||profile.wins.includes(0))return ''
 let h=g.w===0&&g.army.some(a=>a.k===2)&&g.shop.includes(0)&&g.gold>=3?zh('再招张飞，合成二星。','Recruit Zhang Fei again to fuse.'):g.w===0?!g.army.some(a=>a.k===2)&&g.shop.includes(2)&&g.gold>=4?zh('先招赵云，凑齐蜀将。','Hire Zhao Yun for Shu.'):selected<0?zh('点我将再点空格换位，也可指派一人截后。','Tap an ally then a tile, or assign Hunt.'):zh('青线移动，红线攻击。数字是第几拍。','Jade moves, red hits. Numbers show beats.'):
 [null,zh('招同星同将可升星。想换一批花 1 钱。','Hire duplicates to fuse. Reroll for 1.'),zh('多了一个位置。满员时可点候补换上场。','One more slot. Tap reserves to deploy.'),zh('试试缚足，让敌骑两拍不能动。','Snare riders for two beats.')][g.w]
 if(g.first&&g.w===2)h=zh('新：军阵和羁绊都列在这里。','New: your army and its bonds, listed here.')
 if(g.first&&g.w===3)h=zh('新：军令可换，战场可布工事。','New: choose your order, and build on the field.')
 if(g.first&&g.w===4)h=zh('新：可加注，赢了多得三钱。','New: raise the stakes for more coins.')
 return '<div class="guide tight">'+h+'</div>'
}
function captain(a){
 if(point)return '<div class="guide">'+zh('在全盘点空格，我将前两拍直奔此地。','Pick any open tile. Rush it on beats 1–2.')+btn('cancelpoint',zh('取消','Cancel'))+'</div>'
 let cmd=b.cfg.command
 let u=b.units.find(z=>z.id===cmd?.id)
 let q=u?strong(name(u)+' / '+t(tactics[cmd.k])):small(zh('点我将可改其行动','Select an ally for tactics'))
 if(a&&!a.side)return '<div class="tight">'+small(zh('每战可指定一将','One special role per fight'))+'<div class="orders">'+tactics.map((s,i)=>btn('command:'+i,t(s),(cmd?.id===a.id?cmd.k:0)===i?'on':'',false,t(explain[i]))).join('')+'</div></div>'
 return q+(u?small(t(explain[cmd.k])):'')
}
let schedule=[]
function prediction(){
 if(!schedule.length)return ''
 const square=p=>'ABCDEFG'[p%7]+(y(p)+1)
 return '<div class="forecast">'+small(zh('不落令','No order'))+schedule.map(({beat,target,hit,route,end,hp})=>'<span class="'+(hit?'attack':'move')+'">'+beat+' '+(target?name(target)+' −'+hit:route.length>1?'→ '+square(end):zh('留守','Stay'))+(!hp?' ×':'')+'</span>').join('')+'</div>'
}
function engineering(){
 if(!available(g))return ''
 const placed=g.site!=null,[name,desc]=works[g.c].map(t)
 return btn(placed?'site:-1':'build',(placed?'◆ ':'')+name+'　'+(placed?zh('拆除 +2','Remove +2'):coin(2)), 'work frame'+(placed?' placed':''),!placed&&g.gold<2,desc)
}
function sitePanel(){
 return title(t(works[g.c][0]))+P(t(works[g.c][1]))+
  P(strong(zh('点亮起的格子布设，花两钱。','Choose a lit tile. Cost 2.')))+
  small(zh('仅本战生效。开战前可免费拆除。','This fight only. Remove for a refund before fighting.'))+
  '<!--pin-->'+btn('cancelpoint',zh('取消','Cancel'),'frame primary')
}
const square=p=>'ABCDEFG'[p%7]+(y(p)+1)
let analysis
function balance(units){
 let hp=[0,0]
 for(let a of units)hp[a.side]+=a.hp
 return '<div class="balance">'+row(strong(zh('我军 ','Allies ')+hp[0]),small(zh('余血','HP')),'<em>'+zh('敌军 ','Foes ')+hp[1]+'</em>')+'<div class="bar"><i style="width:'+100*hp[0]/Math.max(1,hp[0]+hp[1])+'%"></i></div></div>'
}
function timeline(film){
 const beats=film.slice(1).map(f=>[0,1].map(side=>f.units.reduce((n,a)=>n+(a.side===side?a.hp:0),0)))
 const peak=Math.max(1,...beats.flat())
 return '<div class="trace">'+row(strong(zh('余血走势','HP history')),small(zh('点柱复盘','Tap to replay')),small(b.t+zh(' 拍',' beats')))+
 '<div class="bars">'+beats.map(([a,f],i)=>btn('review:'+(i+1),'<i style="height:'+a/peak*100+'%"></i><i style="height:'+f/peak*100+'%"></i>',i+1===order?.t?'now':'',false,zh('第 '+(i+1)+' 拍','Beat '+(i+1))+'　'+a+' / '+f)).join('')+'</div></div>'
}
function contact(){
 const losses=analysis.b.units.filter(a=>!a.side&&a.hp<a.max).sort((i,j)=>(j.max-j.hp)-(i.max-i.hp))
 const a=losses[0]
 return '<div class="contact">'+small(zh('前两拍　','Beats 1–2 • '))+(a?name(a)+' <em>−'+(a.max-a.hp)+'</em>':strong(zh('我方满血','Allies at full HP')))+'</div>'
}
function dossier(){
 const a=b.units.find(u=>u.id===selected)
 if(a)return '<div class="unit">'+details(a)+'</div>'
 return '<div class="roster">'+row(strong(zh('我军','Allies')),'<em>'+zh('敌军','Enemies')+'</em>')+
 '<div class="rosters">'+[0,1].map(side=>'<div>'+b.units.filter(u=>u.side===side).map(u=>btn('p:'+u.p,name(u)+' <small>'+square(u.p)+'</small>','',false,details(u))).join('')+'</div>').join('')+'</div></div>'
}
function detourButton(){
 if(g.mode!=='story'||![1,3].includes(g.w))return ''
 const what=g.w===1?zh('换一手','One move'):zh('下一令','One order')
 return btn('detour',zh('驰援　','Relief • ')+what+zh('代战　胜得二功',' for 2 merit'),'frame relief')
}
function aid(){
 return g.main?row(btn('backroad',zh('回本阵','Withdraw'),'frame'),small(zh('代战胜得二功、','Win instead • 2 merit, ')+coin(config({...g.main,risk:false}).reward))):''
}
function layout(info,html){
 // Keep the action bar outside the scrolling text, also at large type and on phones.
 const split=html.indexOf('<!--pin-->')
 const body=split<0?html:html.slice(0,split),actions=split<0?'':html.slice(split+10)
 return '<div class="reading"><div class="mother"></div>'+balance(shown.units)+info+'<hr>'+body+'</div>'+actions
}

function prep(){
 if(point==='work')return sitePanel()
 if(g.mode==='signal')return aid()+title(t(modes.signal))+P(zh('阵容固定。把握时机，只出一令。','Fixed army. Time one order.'))+strong(t(orders[g.order]))+P(impact(g.order))+dossier()+'<!--pin-->'+btn('preview',zh('看两拍','Scout 2'),'frame')+btn('fight',zh('逐拍开战','Step into battle'),'mainbtn primary')
 if(g.mode==='puzzle')return aid()+prediction()+title(zh('一手残局','One move'))+P(zh('只许移动或交换一次，不能落令。','Move or swap once, no orders.'))+
 strong(g.moved?zh('已落子','Placed'):zh('点我将，再点下三排','Pick an ally then a lower tile'))+
 dossier()+'<!--pin-->'+btn('reset',zh('还原','Reset'),'frame')+btn('preview',zh('看两拍','Scout 2'),'frame')+btn('fight',zh('验阵','Test'),'mainbtn primary',!g.moved)
 let a=b.units.find(u=>u.id===selected),reserve=g.army.find(u=>u.id===selected&&u.p<0)
 const desc=a?details(a):reserve?t(names[reserve.k])+' '+stats(reserve.k,reserve.s):null
 let bench=g.army.filter(u=>u.p<0)
 const stage=stageOf()
 return (g.draft?title(zh('定军制','Doctrine'))+P(zh('本卷持续生效，择一。','Choose one for this run.'))+(stage>1&&g.draft.some(i=>i>=8)?small(zh('缴获器械后，点我将可改派持有人。','Select an ally to reassign captured gear.')):'')+g.draft.map(i=>btn('draft:'+i,doctrine(i),i>=8?'work frame':'frame')).join('')+(stage>1?'<hr>'+dossier():''):
  (selected===-999?hints():'')+row(strong(zh('军阵','Army')),small(zh('上阵 ','Field ')+active(g).length+'/'+cap(g)),btn('undo',zh('撤回','Undo'),'frame',!history.length))+
  '<div class="tight">'+b.cfg.bond.map((n,i)=>n?'<span data-tip="'+t(bonds[i])+'">'+(n>=2?strong(t(faction[i])+' '+n):t(faction[i])+' '+n)+'　</span>':'').join('')+'</div>'+
  (!desc&&stage>1?b.cfg.bond.map((n,i)=>n>=2?small(t(faction[i])+' '+t(bonds[i])):'').join(''):'')+
  (desc?'<div class="tight">'+desc+'</div>':'')+
  prediction()+(stage>1?captain(a)+engineering():'')+
  (selected>0?row(g.perks.some(i=>i>=8)&&!reserve?btn('equip:'+selected,zh('执器','Equip'),'work frame',a?.kit!=null):'',btn('bench',zh('候补','Bench'),'frame',!!reserve),btn('sell',zh('遣散 ','Sell ')+coin(price(g.army.find(a=>a.id===selected))),'frame',g.army.length<=1)):'')+
  (bench.length?'<div>'+small(zh('候补','Bench'))+bench.map(u=>btn('reserve:'+u.id,t(names[u.k])+'★'.repeat(u.s),'tight')).join('')+'</div>':'')+
  (stage<2?'':'<hr>'+row(strong(zh('军令','Order')),small(zh('每战一次','Once per fight')))+
  '<div class="orders">'+orders.map((s,i)=>btn('order:'+i,t(s),i===g.order?'on':'',false,impact(i))).join('')+'</div>'+
  '<div class="tight">'+impact(g.order)+'</div>')+
  (g.perks.length?small(g.perks.map(i=>i<8?t(perk[i]).split('　')[0].split(' • ')[0]:t(gear[i-8][0])+' → '+(b.units.filter(u=>!u.side&&u.kit!=null).map(name).join('')||'–')).join(' / ')):'')+
  (!desc&&!point&&stage>2?contact():'')+(stage<3?btn('all',zh('展开全部军务','Show everything'),'more'):'')+
  '<!--pin--><div class="primary stack">'+(stage<3?'':detourButton()+row(btn('risk',(g.risk?'◆ ':'◇ ')+zh('加注　敌强16%　多3钱','Wager +16% foes / +3 coins'),'tight frame'),btn('preview',zh('看两拍','Scout 2'),'frame')))+
  btn('fight',zh('擂鼓出战','Fight')+'　+'+coin(b.cfg.reward),'mainbtn',!legal(g)||point)+'</div>')
}
function knockout(){return b.end==='loss'&&['endless','daily'].includes(g.mode)}
function report(){
 let win=b.end==='win',dead=b.units.filter(a=>!a.side&&!a.hp),mvp=[...b.units].filter(a=>a.side!==Number(win)).sort((a,c)=>c.dealt-a.dealt)[0]
 const f=[];sim(b.cfg,order,3,f)
 const first=f.find(a=>a.units.some(z=>!z.side&&!z.hp))
 // A rescued unit may die again later on the same beat. Find the last
 // damaging blow per casualty, then preserve their real order of death.
 const killer=first?.events.find((e,i,ev)=>e.d&&e.type!=='heal'&&first.units.some(z=>z.id===e.to&&!z.side&&!z.hp)&&!ev.slice(i+1).some(q=>q.to===e.to&&q.d))
 const lost=first?.units.find(z=>z.id===killer?.to)
 let cause=b.units.find(a=>a.id===killer?.id)
 return title(win?zh('克敌','Victory'):zh('失阵','Defeat'))+
 (g.main?strong(win?zh('援军破阵　二功　','Relief • 2 merit ')+coin(config({...g.main,risk:false}).reward):zh('失援　回本阵','Relief failed')+(g.main.prestige?zh('　功 −1',' Merit −1'):'')):win?strong(t(b.why)+(['puzzle','signal'].includes(g.mode)?'':' +'+coin(b.cfg.reward))):strong(reason(b)+(g.prestige?zh('　功 −1',' Merit −1'):'')))+
 (lost?P(zh('第 '+first.t+' 拍首损 ','Beat '+first.t+' lost ')+name(lost)+'　'+(cause?name(cause):t(source[killer.type]||'战场|Field'))+' −'+killer.d):'')+
 (mvp?P(name(mvp)+'　'+zh('伤敌 ','Damage ')+mvp.dealt):'')+
 (win||['puzzle','signal'].includes(g.mode)?'':P(zh('破阵建议　','Try ')+tipFor(b,cause)))+
 timeline(f)+'<div class="log tight">'+b.units.filter(a=>!a.side).map(a=>row(name(a),small(a.hp+'/'+a.max),strong(zh('伤 ','DMG ')+a.dealt))).join('')+'</div>'+
 '<!--pin--><div class="primary stack">'+(win||['puzzle','signal'].includes(g.mode)||knockout()||!g.prepStart?'':btn('rewind',zh('退回招将前','Undo market'),'frame'))+btn('replay',zh('逐拍复盘','Replay'),'frame')+btn('next',g.main?(win?zh('会师','Rejoin'):zh('回本阵','Withdraw')):win?['puzzle','signal'].includes(g.mode)?zh('记功','Claim'):(g.w===5&&g.mode!=='endless'?zh('收印','Claim seal'):zh('下一战','Continue')):knockout()?zh('本局终　重新起兵','Run over • restart'):zh('原阵再试','Retry'),'mainbtn')+'</div>'
}
function reason(b){return t(b.why)}
function tipFor(b,cause){
 if(g.c===3)return zh('让骑兵先行，清空粮车前路。','Use riders to clear the road.')
 if(g.c===1&&b.why.startsWith('逾期'))return zh('让骑兵对准北旗，先杀旗上守军。','Line up a rider with the flag. Kill the sentry first.')
 if(g.c===2)return zh('前排让开火线。缚足把敌兵留在下一片火里。','Keep your front clear. Snare foes in the next fire.')
 if(g.c===4)return zh('同排会传伤。让主力避开连排的中间。','Keep key units off the middle of a chain.')
 if(g.c===5)return zh('近战放在泉下，先抢泉再接敌。','Put melee under a spring to contest it.')
 if(g.c===6)return zh('找到戴王冠的主将，让前锋夺势近身。','Rush toward the crowned commander.')
 if(g.c===7)return zh('把后排向前推，避免每拍淹水。','Move your back line up to avoid the flood.')
 if(g.c===8)return zh('开战前让近战夺势奔峰，缚足拦住追兵。','Rush a peak with melee. Snare the pursuers.')
 if(g.c===9)return zh('连爆伤八格，主将与诱饵间多隔一格。','Leave a gap between your bait and main force.')
 if(g.c===11)return zh('等雷过再落令，用移阵避开下一轮火。','Avoid the next fire stripe with Relay.')
 if(g.c===10)return zh('在南门留人，缚足拦截骑兵。','Block the gate and snare riders.')
 if(!b.used)return zh('暂停落令，别把机会留到最后。','Pause and spend your order.')
 if(cause?.r>=3)return zh('把盾卫换到射手面前，挡下 35% 箭伤。','Move a guard into the line of fire.')
 return zh('用缚足拖住前锋，集中一侧先杀一人。','Snare the vanguard and overload one flank.')
}
function intel(){
 const {c}=g,{col,tide,star,period,dir}=hazard(shown)
 let v=''
 if(c===1)v=zh('敌守旗四拍，我骑奔旗','Sentry holds 4 beats. Riders rush')
 if(c===2)v=zh('火线 ','Flame ')+(col+1)+(dir<0?' ←':' →')+zh('　剩 ',' in ')+(period-shown.t%period)
 if(c===3)v=b.cfg.oath?'HP '+shown.units.find(a=>a.k===12).hp:zh('车每两拍北行　体力 ','Cart moves every 2 • HP ')+shown.units.find(a=>a.k===12).hp
 if(c===5||c===8)v=(c===8?shown.score.join(' ∶ ')+'　':'')+zh('近战三格内优先抢点','Melee seek points within 3')
 if(c===6)v=zh('王 为主将','Crown marks commander')
 if(c===7)v=zh('水线第 '+Math.max(1,tide+1)+' 排起','Flood from row '+Math.max(1,tide+1))
 if(c===10)v=zh('敌骑优先夺门','Riders rush gate')
 if(c===11)v=[zh('火伤 38','Fire 38'),zh('泉回 36','Heal 36'),zh('雷停两拍','Stun 2')][star]+zh('　剩 ',' in ')+(period-shown.t%period)
 return v?'<div class="guide tight">'+v+'</div>':''
}
function side(){
 let a=chapters[g.c]
 let extra=t(a[1])
 if(b.cfg.oath)extra=t(contract[g.c])+([2,5,7,9,10,11].includes(g.c)?' '+[
 '','','火线伤 38|Flame 38','','','每三拍占泉全队回 18|Springs heal team 18 every 3','','每四拍涨一排，淹水伤 12|Rise every 4, flood 12','','','守南门十二拍|Guard south 12 beats','火泉雷轮转|Fire, spring, thunder'][g.c].split('|')[opt.lang]:'')
 let elite=b.units.find(a=>a.elite);let info=strong(extra)+intel()+(g.site!=null?small(t(works[g.c][0])+'　'+t(works[g.c][1])):'')+(elite&&phase==='prep'&&stageOf()>1?small('◆ '+name(elite)+' '+t(eliteText[elite.elite])):'')+(b.cfg.boss?'<em>'+t(a[2])+'　'+t(a[3])+'</em>':'')
 if(phase==='prep'){
  let initial=init(b.cfg)
  for(let i=0;i<2&&!initial.end;i++)step(initial)
  analysis={b:initial}
  if(mergeNote&&!preview&&!point&&selected===-999)info='<div class="fusion">'+mergeNote+'</div>'+info
 }
 const carrier=shown.units.find(u=>u.side&&u.hp&&u.kit!=null)
 if(carrier&&phase!=='result'&&selected===-999&&stageOf()>1)info+='<div class="kitinfo">'+zh('敌 ','Foe ')+square(carrier.p)+'　'+device(carrier)+'</div>'
 let html=phase==='prep'?prep():phase==='result'?report():fightHud()
 if(preview||replay>=0)html=title(preview?zh('看两拍','Scout 2'):zh('复盘','Replay'))+P(zh('第 '+shown.t+' 拍','Beat '+shown.t))+
 row(btn('prev','−','frame',shown.t===(preview?1:0)),btn('forward','+','frame',shown.t===(preview?analysis.b.t:b.t)))+
 shown.events.filter(e=>e.d).map(e=>row((e.id?name(shown.units.find(u=>u.id===e.id)):t(source[e.type]||'战场|Field'))+' › '+name(shown.units.find(u=>u.id===e.to)),(e.type==='heal'?'+':'−')+e.d)).join('')+'<!--pin-->'+btn('exitfilm',zh('返回','Return'),'mainbtn primary')
 return '<header><span class="seal">'+zh('卷','N')+(g.c+1)+'</span><span class="brush">'+t(a[0])+'</span><span>'+(g.w+1)+' / 6</span><span class="fill"></span>'+small((g.main?zh('驰援','Relief'):t(modes[g.mode]))+(['puzzle','signal'].includes(g.mode)?'':zh('　功 ',' • Merit ')+g.prestige))+btn('pause',zh('休战 Ⅱ','Pause Ⅱ'),'frame')+'</header><aside class="'+(phase==='prep'&&!['puzzle','signal'].includes(g.mode)&&!g.draft&&!preview?'recruit':'')+'">'+layout(info,html)+'</aside>'+
 (phase==='prep'&&!['puzzle','signal'].includes(g.mode)&&!g.draft&&!preview?shop():'')
}
let over=goal
// Where the picked piece would go and whom it would hit from the tile in hand.
function lines(id=selected){
 if(phase!=='prep'||!(id>0))return []
 const trial=structuredClone(g),at=over>=21?over:goal
 return action(trial,'move',id,at)?forecast(config(trial),id):forecast(b.cfg,id)
}
function thickest(){
 let best=-1,most=0
 for(const p of cells)if(valid(b,{k:g.order,p,t:b.t+1})){const n=alive(b).filter(a=>a.side&&inOrder(b.cfg,a.p,p)).reduce((s,a)=>s+100+(a.p===p?1:0),0);if(n>most){most=n;best=p}}
 return best
}
function first(){
 const began=init(b.cfg),max=foeSum(began.units),now=foeSum(b.units),open=g.mode==='opening'
 const count='<div class="count"><small>'+zh('敌军','Enemy')+'</small><strong id="foeHp" data-to="'+now+'" data-max="'+max+'">'+Math.round(foeHp||now)+'</strong><div class="foeline"><i id="foeBar" style="width:'+100*(foeHp||now)/max+'%"></i></div></div>'
 const top='<div class="top"><span class="brush">'+zh('群雄棋局','Warring Seals')+'</span><span class="fill"></span>'+(open?btn('lang',zh('English','中文'),'frame')+btn('skip',zh('跳过','Skip'),'frame'):btn('pause','Ⅱ','frame'))+'</div>'
 const say=(s,cls='')=>'<div class="say '+cls+'">'+s+'</div>'
 let low='',mid=''
 if(phase==='prep'&&open)low=say(tries?zh('再挪一个子试试。','Try a different move.'):zh('这一阵必输。挪一个子，翻盘！','You’re about to lose. Move one piece to win.'))
 else if(phase==='prep')low=recruits()
 else if(phase==='fight'&&!aim&&g.w===1&&!b.used&&!b.end&&b.t>=earliest())low=btn('aim',zh('放火矢','Rain fire'),'mainbtn cast'+(b.t<5?' glow':''))
 else if(phase==='fight'&&aim)low=say(zh('点亮处，放火矢！','Tap the glow to rain fire!'))
 else if(phase==='result'&&!(curtain>0)){
  const win=b.end==='win',own=alive(b).filter(a=>!a.side).length
  if(open)mid=win?verdict(zh('翻盘！','What a comeback!'),zh('原阵必败，你只挪了一个子。','That fight was lost. One move won it.'),zh('下一战　虎牢关','Next: Tiger Gate'),zh('这回自己招将','This time, pick your own team')):
   verdict(zh('差 '+now+' 血',now<max*.35?'So close':'Not this time'),zh('敌军只剩 '+Math.round(100*now/max)+'%。换个地方落子。',Math.round(100*now/max)+'% of the enemy left. Try another spot.'),zh('再来一局','Try again'),'')
  else mid=win?verdict(zh('大捷！','Victory!'),zh('得 ','You earned ')+coin(b.cfg.reward)+(own===b.units.filter(a=>!a.side).length?zh('，全员生还。',' and lost no one.'):''),g.w?zh('下一战　立军规','Next: pick a doctrine'):zh('下一战　敌军四人','Next: four enemies'),g.w?zh('选一条军规，管到打完虎牢关','One rule for the rest of Tiger Gate'):zh('凑两个同名将，合成二星','Match two of a kind to upgrade')):
   verdict(zh('差 '+now+' 血',now<max*.35?'So close':'Not this time'),zh('敌军只剩 '+Math.round(100*now/max)+'%。火矢对准人多处。',Math.round(100*now/max)+'% of the enemy left. Aim fire where they bunch up.'),zh('再来一局','Try again'),'')
 }
 return '<div class="first '+(open?'opening ':'')+(b.end&&phase==='result'?'over':'')+'">'+top+(phase==='prep'&&!open?'':count)+mid+(low?'<div class="low">'+low+'</div>':'')+'</div>'
}
function verdict(head,line,go,note){
 return '<div class="verdict '+(b.end==='win'?'won':'')+'"><h1>'+head+'</h1><p>'+line+'</p>'+btn('next',go,'mainbtn')+(note?'<small>'+note+'</small>':'')+'</div>'
}
function recruits(){
 if(g.w===1){
  const pairs=g.shop.map((k,i)=>[k,i]).filter(([k])=>k!=null&&g.gold>=types[k][3]&&g.army.some(a=>a.k===k&&a.s===1))
  const face=([k,i],n)=>btn('buy:'+i,row('<strong>'+t(names[k])+'</strong>',small(coin(types[k][3])))+small(t(roles[k%6]))+'<b>'+zh('合星','Fuse')+'</b>','slip'+(n?'':' glow'))
  return '<div class="say">'+(pairs.length?zh('你已有这位将，再招一个就升二星。','You have one already. Hire another to make a two-star.'):zh('敌军多了一人，开战！','One more enemy this time!'))+'</div><div class="hire">'+(pairs.length?'<span class="purse">'+coin(g.gold)+'</span>':'')+pairs.map(face).join('')+btn('fight',zh('开战','Fight'),'mainbtn'+(pairs.length?'':' glow'),!legal(g))+'</div>'
 }
 const zhao=g.army.some(a=>a.k===2),fused=g.army.some(a=>a.k===0&&a.s>1)
 const step=!zhao&&g.gold>=4?2:!fused&&g.gold>=3?0:-1
 const line=step===2?zh('招赵云入阵。','Recruit Zhao Yun.'):step===0?zh('再招一个张飞，两个合成二星。','Recruit a second Zhang Fei to make a two-star.'):zh('人齐了，开战！','Your team is ready!')
 const card=k=>{const i=g.shop.indexOf(k);return i<0?'':btn('buy:'+i,row('<strong>'+t(names[k])+'</strong>',small(coin(types[k][3])))+small(k?zh('铁骑，冲锋重击','Rider. Charges hard'):zh('盾卫，挡在前面','Guard. Holds the line'))+(k?'':'<b>'+zh('合星','Fuse')+'</b>'),'slip'+(step===k?' glow':''),g.gold<types[k][3])}
 return '<div class="say">'+line+'</div><div class="hire">'+(step>=0?'<span class="purse">'+coin(g.gold)+'</span>'+[2,0].map(card).join(''):'')+(step<0?btn('fight',zh('开战','Fight'),'mainbtn glow',!legal(g)):'')+'</div>'
}
const earliest=()=>b.cfg.perks.includes(2)?0:2
function dispatch(){
 const logs=b.events.filter(e=>e.d).slice(-5)
 return '<div class="dispatch">'+row(strong(zh('战况','Report')),small(zh('余血','HP')))+
 alive(b).filter(a=>!a.side).map(a=>row(name(a),'<meter value="'+a.hp+'" max="'+a.max+'"></meter>',a.hp)).join('')+
 (logs.length?'<hr>'+logs.map(e=>{const a=b.units.find(u=>u.id===e.id),z=b.units.find(u=>u.id===e.to);return row(small((a?name(a):t(source[e.type]||'战场|Field'))+' › '+name(z)),e.type==='heal'?strong('+'+e.d):'<em>−'+e.d+'</em>')}).join(''):'')+'</div>'
}
const source={machine:'器械|Gear',thirst:'失水|Thirst',burn:'火|Flame',sweep:'主将|Lord',flood:'洪水|Flood',chain:'连锁|Chain',fire:'火矢|Volley',heal:'治疗|Heal',blast:'爆燃|Blast',split:'追矢|Follow-up',bolt:'床弩|Ballista'}
function fightHud(){
 const u=alive(b),n=u.filter(a=>!a.side).length
 return title(zh('第 '+b.t+' 拍','Beat '+b.t))+row(strong(zh('我军 ','Allies ')+n),'<em>'+zh('敌军 ','Foes ')+(u.length-n)+'</em>')+
 (g.mode==='puzzle'?'':b.used?P(zh('军令已出','Order spent')):P(strong(t(orders[g.order]))+'　'+impact(g.order))+
 (aim?'<div class="guide">'+(g.order===3?relay?zh('点空位','Choose destination'):zh('点我方将领','Select an ally'):zh('点格子落令，立即结算下一拍。','Pick a tile to resolve the next beat.'))+'</div>':'')+
 btn('aim',aim?zh('取消','Cancel'):b.t<earliest()?zh('第三拍可落令','Order on beat 3'):zh('暂停落令','Aim order'),'mainbtn',b.t<earliest()))+
 dispatch()+'<!--pin--><div class="primary stack">'+(paused?btn('step',zh('前进一拍','Step one beat'),'frame'):'')+btn('speed',speed+'×','frame')+btn('hold',paused?zh('继续交战','Resume'):zh('暂停','Hold'),'frame')+'</div>'
}
function board(){
 let out='';const mark=aim&&folded()?thickest():-1
 for(let p of cells){
  const u=alive(shown).find(a=>a.p===p),sel=u&&selected===u.id
  let tag=u?'<span class="tag"><span class="sideIcon"></span>'+(u.stun?'× ':'')+(u.boss||u.leader?zh('王 ','♛ '):u.elite?'◆ ':u.s>1?'★'+u.s:'')+name(u)+'<i style="width:'+100*u.hp/u.max+'%"></i></span>':(b.cfg.marks?.[p]?'<span class="mark">'+t(b.cfg.marks[p])+'</span>':'')
  if(u?.kit!=null)tag+='<span class="gearname">'+t(gear[u.kit][0])+'</span>'
  if(b.cfg.command?.p===p)tag+='<span class="objective">'+zh('令','Go')+'</span>'
  if(u&&b.cfg.command?.id===u.id)tag+='<span class="objective role">'+t(tactics[b.cfg.command.k])+'</span>'
  if(u&&b.cfg.marks[p]&&t(b.cfg.marks[p])!==zh('浅','Ford'))tag+='<span class="objective">'+t(b.cfg.marks[p])+'</span>'
  if(point==='work'&&sites(b.cfg).includes(p))tag='<span class="worksite">'+t(works[g.c][0])+'</span>'
  const crowded=u&&alive(shown).some(a=>a.p===p+7)
  out+=btn('p:'+p,tag,'cell '+(crowded?'raised ':'')+(u?.side?'foe ':'')+(sel?'selected ':'')+(g.mode==='opening'&&phase==='prep'&&u?.id===hero?'hero ':'')+(g.mode==='opening'&&phase==='prep'&&p===goal||p===mark?'goal ':''),false,u&&!folded()?details(u):'')
 }
 $('board').innerHTML=out
 for(const el of $('board').children)el.id='p'+el.dataset.do.split(':')[1]
 V.tint(g.mode==='opening'?-1:b.units.find(u=>u.id===selected)?.p??-1,point==='work'?sites(b.cfg):[],2)
}
function finish(){
 const campaign=g.mode==='story'||g.mode==='hard'
 const onward=campaign&&g.c<11
 const choose=onward&&g.mode==='story'
 const veterans=[...new Set(g.army.map(a=>a.k))]
 return modal(t(chapters[g.c][0])+'　'+zh('凯旋','Victory'),
  P(t(epilogue[g.c]))+
  (campaign&&profile.wins.length===12?P(zh('十二片玉重合。你将玉玺沉入大江，从此命运归于众人。','The seal is whole. You cast it into the river. The people rule their fate.')):'')+
  P(strong(g.round+zh(' 胜　功 ',' wins • Merit ')+g.prestige+' / 12')+(campaign?zh('　旧部入籍　',' • Veteran ')+t(names[g.c]):''))+
  (choose?'<hr>'+P(zh('下一程　','Next • ')+strong(t(chapters[g.c+1][0]))+'　'+t(chapters[g.c+1][1]))+
   small(zh('任选三名亲军，依次接替左前、后排、右前。新卷从一星起，不选则照常起兵。','Choose three to replace the front left, rear and front right starters at one star, or leave empty for the normal lineup.'))+
   '<div class="party">'+veterans.map(i=>btn('party:'+i,(party.includes(i)?(party.indexOf(i)+1)+' ':'')+t(names[i]),party.includes(i)?'on frame':'frame',party.length===3&&!party.includes(i))).join('')+'</div>':'')+
  (onward?btn('march',zh('续征　','March ')+t(chapters[g.c+1][0]),'mainbtn',choose&&party.length>0&&party.length<3):'')+
  btn('home',zh('归营','Home')),false,'home')
}
function render(anim=false){
 $('tip').style.display='none'
 document.body.className=(opt.lang?'en ':'')+(opt.color?'color':'')+(phase!=='home'&&phase!=='finish'&&folded()?' open':'')
 document.documentElement.style.setProperty('--font',opt.font)
 document.documentElement.lang=opt.lang?'en':'zh-CN'
 shown=b
 if(preview||replay>=0){
  shown=init(b.cfg)
  for(let i=0;i<(preview||replay);i++)step(shown,order?.t===i+1?order:null)
 }
 schedule=g?.mode==='opening'?lines():phase==='prep'&&!point&&!preview&&!g.draft&&selected!==-999?forecast(b.cfg,selected):[]
 V.frame(phase!=='home'&&phase!=='finish'&&folded(),phase==='prep'&&g?.mode!=='opening'?.09:0)
 V.show(shown,phase==='home',anim,schedule)
 if(g?.mode==='opening'&&phase==='prep'&&!menu)V.hint(hero,goal)
 else if(aim&&!menu&&folded()&&phase==='fight'){const p=thickest();V.hint(p<0?null:0,p);if(p>=0){V.close(p,.42);V.tint(-1,cells.filter(q=>inOrder(b.cfg,q,p)),0)}}
 else V.hint(null)
 if(phase==='home'||phase==='finish')$('board').innerHTML=''
 else board()
 let content=phase==='home'?stageTitle():folded()?first():side()
 if(phase==='finish')content=finish()
 $('ui').innerHTML=content+panel()
 music(phase==='home'?12:g.c,phase==='fight'&&!paused&&!menu)
}
function fusion(before){
 const k=before.shop.find((v,i)=>v!=null&&g.shop[i]==null)
 const a=g.army.find(z=>z.k===k&&z.s>1)
 if(!a)return ''
 const start=init(config(before)),after=init(config(g))
 const dropped=active(before).length-active(g).length
 let msg=strong(t(names[k])+' ★'.repeat(a.s))+'　'
 const old=start.units.find(z=>z.id===a.id),u=after.units.find(z=>z.id===a.id)
 if(old&&u)msg+=zh('体力 ','HP ')+old.hp+' → '+u.hp+'　'+zh('攻 ','ATK ')+old.d+' → '+u.d
 else msg+=u?zh('已上阵','Deployed'):zh('候补','Bench')
 if(dropped>0)msg+='<br><em>'+zh('合星空出一位，记得补将。','A slot opened. Deploy a reserve.')+'</em>'
 else msg+='<br>'+zh('同距先打低血，集火可能改变。','Ties target lower HP. Focus may shift.')
 return msg
}
function change(cmd,n,p){
 point=false
 let prev=structuredClone(g)
 if(!action(g,cmd,n,p)){notice(zh('无法执行，请查看上阵人数与空位','Check your slots and capacity'));return}
 mergeNote=''
 if(cmd==='draft'||cmd==='roll')history=[]
 else{history.push(prev);if(history.length>32)history.shift()}
 if(cmd==='buy'){
  if(g.army.length<=prev.army.length)mergeNote=fusion(prev)
  g.buys=(g.buys||0)+1
  sound(g.army.length<=prev.army.length?'merge':'buy')
  if(g.army.some(a=>a.s===3))profile.star=true
 }
 selected=-999;b=init(config(g));render(cmd==='move'||cmd==='buy');save()
}
function tile(p){
 if(preview||replay>=0||g.draft||phase==='finish')return
 let a=alive(b).find(u=>u.p===p)
 if(g.mode==='opening'){
  if(phase!=='prep')return
  if(selected<0&&p===goal)return play(hero,goal)
  if(selected>0&&p>=21&&a?.id!==selected&&!b.walls.includes(p))return play(selected,p)
  selected=a&&!a.side&&a.id!==selected?a.id:-999
  sound('tap');render();return
 }
 if(phase==='prep'){
  if(point==='work'){
   if(!sites(b.cfg).includes(p)){notice(zh('请选择亮起的格子','Select a lit tile'));return}
   return change('site',p)
  }
  if(a?.k===12){notice(details(a));return}
  if(g.mode==='signal'){selected=a?.id===selected?-999:a?.id??-999;render();return}
  if(point){
   if(a||b.walls.includes(p)){notice(zh('请选空地','Choose an open tile'));return}
   let old=structuredClone(g)
   if(!action(g,'command',selected,3)||!action(g,'point',p)){g=old;return}
   point=false;history.push(old);selected=-999;b=init(config(g));render();save();return
  }
  if(selected>0&&p>=21&&a?.k!==12&&a?.id!==selected)return change('move',selected,p)
  selected=a&&a.k!==12&&a.id!==selected?a.id:-999
 }else if(phase==='fight'&&aim){
  if(g.order===3&&a&&!a.side&&a.k!==12){relay=a.id;notice(name(a));V.tint(-1,cells.filter(p=>valid(b,{id:relay,p,k:3})),2);return}
  let o={k:g.order,p,id:relay,t:b.t+1}
  if(!valid(b,o)){notice(zh('此处没有有效目标','No valid target'));return}
  order=o;aim=paused=false;beat(o);return
 }else if(a)notice(details(a))
 render()
}
// Lean in for the first felled archer, a volley, and the last blow.
function spotlight(o){
 if(!folded()||!b.events.length)return
 const fell=b.events.filter(e=>e.d&&e.type!=='heal'&&b.units.some(u=>u.id===e.to&&u.side&&!u.hp)).at(-1)
 const by=fell&&b.units.find(u=>u.id===fell.id)
 if(b.end){
  curtain=b.end==='win'?opt.calm?1:2.7:.9
  if(b.end==='win'&&fell){cinema(.26,1.7,fell.p,1,by);V.burst(fell.p)}
 }else if(o){cinema(.4,1.1,o.p,.6);V.burst(o.p)}
 else if(g.mode==='opening'&&fell?.d>=80){cinema(.3,1.25,fell.p,.9,by);V.burst(fell.p)}
}
function beat(o){
 acc=0;step(b,o)
 spotlight(o)
 if(b.end){
  phase='result';aim=paused=false;sound(b.end)
 }else{
  if(o||b.events.length)sound(o?'cast':'hit')
  if(g.mode==='story'&&!b.used&&b.t===2&&g.c===0&&g.w===0&&!profile.battles){aim=paused=true}
 }
 render(true);save()
}
function next(){
 if(g.mode==='opening'){
  if(b.end!=='win'){tries++;return prologue()}
  profile.opened=true;debut=true;return fresh(0,'story')
 }
 const relief=!!g.main
 if(relief){
  g=rejoin(g,b)
  mode=g.mode
  if(b.end!=='win'){settle(g,b);return setup()}
 }
 if(knockout())return fresh(g.mode==='daily'?daily()%chapters.length:0,g.mode)
 if(g.mode==='signal'){
  if(b.end!=='win')return fresh(g.index,'signal')
  profile.timed??=[]
  if(!profile.timed.includes(g.index))profile.timed.push(g.index)
  profile.game=null;write(opt.slot,profile);home();menu='signals';render();return
 }
 if(g.mode==='puzzle'){
  if(b.end!=='win')return fresh(g.index,'puzzle')
  profile.solved??=[]
  if(!profile.solved.includes(g.index))profile.solved.push(g.index)
  profile.game=null;write(opt.slot,profile);home();menu='puzzles';render();return
 }
 let victory=b.end==='win',count=badges().filter(a=>a[1]).length
 settle(g,b)
 if(victory){
  profile.battles++;profile.buys+=g.buys||0;g.buys=0
  if(!b.used&&!relief)profile.silent=true
  if(g.loss)profile.recover=true
  if(!b.units.some(a=>!a.side&&!a.hp))profile.clean=true
  if(b.cfg.bond.includes(3))profile.bond=true
  if(b.cfg.reward>6+3*Number(b.cfg.perks.includes(3)))profile.risk=true
  if(!relief&&order?.k===0){let f=[];sim(b.cfg,order,3,f);if(f[order.t].events.filter(e=>e.type==='fire').length>=3)profile.triple=true}
  if(g.mode==='endless')profile.record=Math.max(profile.record,g.round)
  if(g.done){
   profile.merits??={};let table=profile.merits[g.mode]??={}
   table[g.c]=Math.max(table[g.c]??(g.mode==='story'?profile.best?.[g.c]||0:0),g.prestige)
   if(g.mode==='daily')profile.daily=true
   else if(g.mode==='oath'){profile.oaths??=[];if(!profile.oaths.includes(g.c))profile.oaths.push(g.c)}
   else{
    if(!profile.wins.includes(g.c))profile.wins.push(g.c)
    profile.unlocked??=[]
    if(!profile.unlocked.includes(g.c))profile.unlocked.push(g.c)
    if(g.mode==='hard'&&!profile.hard.includes(g.c))profile.hard.push(g.c)
   }
   party=[];phase='finish';profile.game=null;write(opt.slot,profile);render();return
  }
 }
 setup()
 if(stageOf()>2&&badges().filter(a=>a[1]).length>count)notice(zh('新功名已记入军籍','New honor earned'))
}
function click(code){
 let [k,m]=code.split(':'),n=+m
 if(!k)return
 unlock(opt.vol);sound('tap')
 if(['modes','slots','career','credits','settings','manual','pause'].includes(k)){menu=k;bind=false}
 else switch(k){
 case 'close':menu='';break
 case 'skip':profile.opened=true;g=null;write(opt.slot,profile);return home()
 case 'all':delete g.first;break
 case 'lang':opt.lang=1-opt.lang;break
 case 'resume':return resume()
 case 'home':if(g?.mode==='opening'){profile.opened=true;write(opt.slot,profile)}if(phase!=='finish')save();else write(opt.slot,profile);return home()
 case 'party':{
  if(party.includes(n))party.splice(party.indexOf(n),1)
  else if(party.length<3)party.push(n)
  break
 }
 case 'march':{
  let c=g.c+1;mode=g.mode;write(opt.slot,profile);home()
  if(mode==='story'&&party.length===3)inherit={c,party:[...party]}
  chapter=c;menu='intro';break
 }
 case 'heir':profile.heir=profile.heir===n?-1:n;write(opt.slot,profile);break
 case 'seal':profile.seal=profile.seal===n?-1:n;break
 case 'slot':opt.slot=n;load();menu='';break
 case 'quality':opt.quality=n;V.settings(opt);break
 case 'font':opt.font=opt.font===1?1.16:1;break
 case 'color':case 'calm':opt[k]=!opt[k];break
 case 'bind':bind=true;break
 case 'signals':menu='signals';break
 case 'signal':mode='signal';chapter=n;if(!profile.game)return fresh(n,mode);menu='pconfirm';break
 case 'puzzle':mode='puzzle';chapter=n;if(!profile.game)return fresh(n,mode);menu='pconfirm';break
 case 'puzzles':menu='puzzles';break
 case 'map':mode='story';menu='map';break
 case 'mapBack':inherit=null;menu='map';break
 case 'oath':mode='oath';menu='map';break
 case 'hard':mode='hard';menu='map';break
 case 'new0':inherit=null;mode='story';chapter=0;menu='intro';break
 case 'endless':case 'daily':mode=k;chapter=k==='daily'?daily()%chapters.length:0;menu='intro';break
 case 'chapter':inherit=null;chapter=n;menu='intro';break
 case 'begin':return fresh(chapter,mode)
 case 'p':return tile(n)
 case 'reserve':point=false;selected=n;break
 case 'build':selected=-999;point='work';break
 case 'site':return change('site',n)
 case 'cancelpoint':point=false;break
 case 'command':if(n===3){point=true;break}
  return change('command',selected,n)
 case 'undo':mergeNote='';point=false;if(history.length){g=history.pop();selected=-999;b=init(config(g))}break
 case 'equip':case 'buy':case 'roll':case 'draft':case 'order':case 'risk':return change(k,n)
 case 'bench':return change('move',selected,-1)
 case 'sell':return change('sell',selected)
 case 'review':replay=n;break
 case 'detour':g=detour(g);return setup()
 case 'backroad':g=g.main;return setup()
 case 'preview':point=false;preview=Math.min(2,analysis.b.t);break
 case 'replay':replay=0;break
 case 'prev':case 'forward':if(preview)preview+=k==='prev'?-1:1;else replay+=k==='prev'?-1:1;break
 case 'exitfilm':preview=0;replay=-1;break
 case 'rewind':{
  let losses=g.loss+1,score=g.prestige;g=structuredClone(g.prepStart);g.loss=losses;g.prestige=Math.max(0,score-1);return setup()
 }
 case 'reset':if(g.main){g=detour(g.main);return setup()}return fresh(g.index,'puzzle')
 case 'fight':if(!legal(g)||point||g.mode==='opening')return
  phase='fight';selected=-999;acc=0;aim=false;paused=g.mode==='signal';break
 case 'step':if(paused&&phase==='fight'){aim=false;beat()}return
 case 'speed':speed=speed===1?2:speed===2?.5:1;break
 case 'aim':if(g.mode==='puzzle')return;aim=!aim;paused=aim;relay=0;if(!aim&&folded())V.wide();break
 case 'hold':paused=!paused;aim=false;break
 case 'next':return next()
 }
 render();if(phase!=='finish')save()
}
const cellAt=(X,Y)=>{const id=document.elementFromPoint(X,Y)?.closest('.cell')?.dataset.do;return id?+id.slice(2):-1}
let dropped=0
document.addEventListener('pointerdown',e=>{
 if(curtain>0&&phase==='result'&&g?.mode){curtain=.01;return}
 if(phase!=='prep'||menu||point||preview||g.draft||g.mode==='signal'||e.button)return
 const p=cellAt(e.clientX,e.clientY),a=b.units.find(u=>u.p===p&&!u.side&&u.k!==12)
 if(a)grab={id:a.id,p,X:e.clientX,Y:e.clientY,on:false,over:p}
})
document.addEventListener('pointermove',e=>{
 if(!grab){
  if(g?.mode==='opening'&&phase==='prep'&&selected>0){const p=cellAt(e.clientX,e.clientY);if(p>=21&&p!==over){over=p;V.plan(lines())}}
  return
 }
 if(!grab.on&&Math.hypot(e.clientX-grab.X,e.clientY-grab.Y)<9)return
 grab.on=true;V.hold(grab.id,e.clientX,e.clientY)
 const p=cellAt(e.clientX,e.clientY)
 if(p!==grab.over){grab.over=p;if(g.mode==='opening'){over=p;V.plan(lines(grab.id))}}
})
const release=e=>{
 const h=grab;grab=null;if(!h?.on)return
 const p=e.type==='pointerup'?cellAt(e.clientX,e.clientY):-1;V.hold(null);dropped=performance.now()
 if(p<21||p===h.p||b.walls.includes(p)){V.plan(schedule);return}
 unlock(opt.vol)
 if(g.mode==='opening')play(h.id,p)
 else{selected=-999;point=false;change('move',h.id,p)}
}
document.addEventListener('pointerup',release);document.addEventListener('pointercancel',release)
document.addEventListener('click',e=>{if(performance.now()-dropped<60)return;let el=e.target.closest('button');if(el&&!el.disabled)click(el.dataset.do)})
document.addEventListener('input',e=>{opt.vol=+e.target.value;unlock(opt.vol);save()})
document.addEventListener('pointerover',e=>{
 let a=e.target.closest('[data-tip]'),tip=$('tip')
 if(a&&e.pointerType!=='touch'&&!menu){
  tip.innerHTML=a.dataset.tip;tip.style.display='block'
  tip.style.left=Math.min(innerWidth-tip.offsetWidth-10,e.clientX+17)+'px'
  tip.style.top=Math.max(5,e.clientY-tip.offsetHeight-21)+'px'
 }else tip.style.display='none'
 if(aim&&!menu){
  let id=e.target.closest('button')?.dataset.do
  V.tint(-1,g.order===3&&relay?cells.filter(p=>valid(b,{id:relay,p,k:3})):id?.startsWith('p:')?cells.filter(p=>inOrder(b.cfg,p,+id.slice(2))):[],g.order)
 }
})
function key(k){
 if(bind){bind=false;if(!['Enter','Escape','Tab'].includes(k)&&!k.startsWith('Arrow'))opt.key=k;save();render();return}
 if(k==='Escape'){
  if(menu)click(menu==='manual'||menu==='settings'&&phase!=='home'?'pause':'close')
  else if(point)click('cancelpoint')
  else if(preview||replay>=0)click('exitfilm')
  else if(aim)click('aim')
  else if(phase!=='home'&&phase!=='finish')click('pause')
  return
 }
 if(k===opt.key&&!menu){
  if(phase==='fight')click('hold')
  else if(phase==='prep'&&!preview)click('fight')
  else if(phase==='result'&&replay<0)click('next')
  return
 }
 let list=[...document.querySelectorAll((menu||phase==='finish'?'.dialog ':'')+'button:not(:disabled)')]
 if(!menu&&phase!=='finish')list.sort((a,b)=>Number(a.classList.contains('cell'))-Number(b.classList.contains('cell')))
 if(k==='Enter'){(list.includes(document.activeElement)?document.activeElement:list[pad%list.length])?.click();return}
 if(!k.startsWith('Arrow'))return
 let j=list.indexOf(document.activeElement),d=({ArrowRight:1,ArrowLeft:-1,ArrowUp:-1,ArrowDown:1})[k]
 if(list[j]?.classList.contains('cell')&&['ArrowUp','ArrowDown'].includes(k))d*=7
 pad=(j<0?0:j+d+list.length)%list.length
 document.querySelector('.pad')?.classList.remove('pad')
 list[pad]?.focus();list[pad]?.classList.add('pad')
}
document.addEventListener('keydown',e=>{
 if(e.target.tagName==='INPUT'&&e.code.startsWith('Arrow'))return
 if(bind||e.code===opt.key||['Enter','Escape'].includes(e.code)||e.code.startsWith('Arrow')){e.preventDefault();if(!e.repeat||e.code.startsWith('Arrow'))key(e.code)}
})
let padLast=''
function controller(){
 const h=navigator.getGamepads?.()[0];if(!h)return
 let k=['Enter','Escape','','','','','','','',opt.key,'','','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].find((k,i)=>k&&h.buttons[i]?.pressed)||''
 if(k&&k!==padLast)key(k)
 padLast=k
}
await V.boot(opt)
await document.fonts.load('24px Kai');await document.fonts.load('34px Brush')
if(newcomer())prologue();else home()
$('boot')?.remove()
let last=performance.now(),time=0
function frame(ms){
 let real=Math.min(.1,(ms-last)/1000);last=ms;controller()
 if(slowFor>0&&(slowFor-=real)<=0){slow=1;if(!b?.end||phase!=='result')V.wide()}
 const dt=real*slow;time+=dt
 if(phase==='fight'&&!paused&&!menu){acc+=dt*speed;if(acc>=1.08)beat()}
 if(curtain>0&&!menu&&(curtain-=real)<=0){curtain=0;V.beside(victor);render()}
 const n=$('foeHp');if(n){const to=+n.dataset.to;foeHp=foeHp?foeHp+(to-foeHp)*Math.min(1,real*7):to;if(Math.abs(foeHp-to)<1)foeHp=to;const v=''+Math.round(foeHp);if(n.textContent!==v){n.textContent=v;$('foeBar').style.width=100*foeHp/n.dataset.max+'%'}}
 V.draw(time,real)
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
window.ready=true
window.inspect=()=>structuredClone({phase,menu,g,b,paused,aim,profile,shown})
