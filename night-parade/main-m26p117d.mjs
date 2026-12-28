import {print as emblem,relic} from './prints.mjs'
import {renderer} from './art-m26pf33a.mjs'
import {tick,start,choose,items,arts,fusions,dt,clamp,brief,fuse,foes,odds,plan} from './core-m26.mjs'
import {portal} from './portal-m26.mjs'
import {paint} from './paint-m26pa903.mjs'
import {pilot} from './pilot-m26.mjs'
import {nights,trophies,fieldNotes} from './book-m26.mjs'
import {audio} from './sound.mjs'
import {quests,reckon} from './quest-m26.mjs'
const params=new URLSearchParams(location.search),qa=params.has('qa'),mute=params.get('mute')==='1'
const stage=document.querySelector('#stage'),ink=document.querySelector('#ink'),ui=document.querySelector('#ui');let q=ink.getContext('2d',{willReadFrequently:true}),paintFrame=-1
let storage=true
function read(k){try{return JSON.parse(portal.load('np2'+k))}catch{return null}}
function write(k,o){try{portal.save('np2'+k,JSON.stringify(o))}catch{storage=false}}
// Any Chinese entry in the browser's list means Chinese. A saved choice always wins.
const chinese=(navigator.languages?.length?navigator.languages:[navigator.language||'']).some(l=>/^zh/i.test(l))
const touch=matchMedia('(pointer:coarse)').matches
let config={vol:6,low:false,large:false,cb:false,quiet:false,en:!chinese,keys:['W','A','S','D','Space','J'],slot:0,touch,...read('prefs')}
if(touch&&!config.hd){config.low=false;config.hd=1}   // 旧档里的「轻量」是以前替手机选的,改一次
config.keys.forEach((k,i)=>{if(k.startsWith('Arrow'))config.keys[i]=['W','A','S','D','Space','J'].find(x=>!config.keys.includes(x))})
let L=+config.en,T=(a,b)=>L?b:a,aud=audio(config,mute),save,g=start(),screen='title',back='title',night=0,kit=0,mode=0
let v,W,H,queue=[],held={},stick={},aim={},mouse=null,shown=0,over=0,gain=0,slow=0,frames=0,trim=1,last=0,carry=0,focus=-1,bind=-1,folio=0,pad={},padState=[],page=0
function load(){save={stars:[],a:[],run:null,best:0,oil:0,up:[0,0,0],plays:0,...read(config.slot)}}
load()
function store(){write(config.slot,save)}
function snap(){if(!g.end){if(screen==='game')mark();save.run=JSON.parse(JSON.stringify({...g,fx:[]}));store()}}
function awards(){
 let a=[g.kills>=100,g.kills>=1000,g.kills>=10000,g.best>=10,g.best>=100,g.best>=1000,g.stats[1]>=100,g.stats[2]>=1000,g.stats[3]>=500,g.seals>=30,fusions.filter(([i,j])=>g.bag[i]>=2&&g.bag[j]>=2).length>=2,g.bosses===3,g.end===1&&g.mode===1,g.hp>=g.cap&&g.end===1,g.peak>=500,g.mode===2&&g.end===1,save.stars.filter(Boolean).length===12]
 a.forEach((ok,i)=>{if(ok)save.a[12+i]=1})
}
// Three permanent upgrades, five steps each, paid with lamp oil.
const prices=[10,30,70,120,190],perks=[['命','Life','+8','+8'],['火','Fire','+7%','+7%'],['步','Pace','+3%','+3%']]
function settle(){
 told(g.end>0?'win':'lose',tale(g))
 gain=Math.round(10+g.t/10+g.kills/40+12*g.bosses+(g.found||0)+(g.end>0?g.v===4?75:30:0))
 save.oil+=gain;save.plays++
 // What went wrong last time is shown again on the page before the next try.
 save.last??=[];save.last[g.n]=g.v===4&&g.end<0?reckon(g,items,fusions):null
 if(g.end===1){
 save.records??=[]
 let old=save.records[g.n]||{}
 save.records[g.n]={best:Math.max(old.best||0,g.score),chain:Math.max(old.chain||0,g.best),rites:Math.max(old.rites||0,g.rites||0)}
 save.stars[g.n]=(save.stars[g.n]||0)|(1<<g.mode);save.a[g.n]=1}
 awards();save.best=Math.max(save.best,g.score);save.run=null;store()
}
// Play log: stays on this device, copied by hand from the pause page. The game runs the same without it.
const told=(...a)=>{try{window.playlog?.(...a)}catch{}}
const tale=g=>'第'+(g.n+1)+'夜·'+nights[g.n][0]+(g.mode?['','逆夜','日课'][g.mode]:'')+'|Night '+(g.n+1)+'·'+nights[g.n][1]+(g.mode?['',' (Rift)',' (Daily)'][g.mode]:'')
const mark=()=>{const m=Math.floor(g.t/60),s=Math.floor(g.t%60);told('at',tale(g),m+'分'+s+'秒，剩'+Math.ceil(g.hp)+'血，倒王'+g.bosses+'|'+m+':'+String(s).padStart(2,'0')+', HP '+Math.ceil(g.hp)+', kings '+g.bosses)}
const pages={title:'标题|Title',map:'选夜|Night select',intro:'进夜说明|Night briefing',draft:'选牌|Relic pick',pause:'暂停|Paused',guide:'法器谱|Relics',result:'结算|Results',settings:'调校|Settings',slots:'灯簿|Slots',journal:'妖王志|Bestiary',feats:'功簿|Feats',credits:'制作|Credits'}
function finish(){settle();show('result')}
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
 if(g.f&&!g.end)told('quit')
 else if(g.end<0&&g.n===n&&g.mode===m)told('retry',tale(g))
 night=n;mode=m;kit=k
 let day=Math.floor(Date.now()/86400000)
 g=start(n,m,m===2?day:qa?1023:Math.floor(Math.random()*4294967296),k,save.up,save.plays||0)
 snap();show('game')
}
// First line: who did it. Second line: what to do next time. Both come from what actually landed the blow.
function epitaph(){
 const k=g.killer,D=config.touch?T('点「冲」','Dash'):T('按'+(config.keys[4]==='Space'?'空格':config.keys[4])+'冲刺','Dash ('+config.keys[4]+')')
 const king=nights[g.n][2+L]
 const odd=k?.odd
 if(odd==='bomb'||g.reason==='boom')return [T('被胖灯笼炸飞','Blown up by a Bloat Lantern'),T('它鼓起来就快炸了：扇远，或者跑开','Once it swells, fan it away or run')]
 if(odd==='drake')return [T('撞上了纸龙','Ran into the Paper Dragon'),T('别从龙身上穿，绕去尾巴，亮着的那节能烧','Never cut across its body. Circle to the glowing tail')]
 if(odd==='door'&&k.ring<6)return [T('被门板鬼压住','Pinned by a Door Ghoul'),T(D+'撞碎门板，火才打得进去',D+' to smash the door. Fire cannot get past it')]
 if(g.reason==='claw'&&k?.boss)return [T('被妖王「'+king+'」撞倒','Struck down by the king, '+king),T('它贴身才伤人：隔三四步绕着它走，灯会自己打','He only hurts up close. Circle a few steps away and let the lantern work')]
 if(g.reason==='claw'&&k){
  const name=(k.mini?T('巨','Giant '):'')+(k.odd?odds[k.odd]:foes[k.type])[L]
  if(k.ring>=6)return [T('被 '+k.ring+' 只小妖围死，最后一下是'+name,'Swarmed by '+k.ring+' spirits. '+name+' landed the last hit'),T(D+'穿出去，再回身扇一把','Before the ring closes, '+D.replace(/^Dash/,'dash')+' out, then fan them')]
  return [T('被'+name+'抓倒','Caught by '+(/^[AEIOU]/.test(name)?'an ':'a ')+name),[T('它走得慢，别停在它前面','Slow but wide. Keep moving'),T('它跑得快：先扇开，再走','Fast. Fan it back, then move'),T('它左右晃着来，斜着走开','It weaves. Slip away at an angle'),T('它皮厚又慢，绕开它','Tough but slow. Walk around it'),T('先收拾它，它会在你脚下画朱印','Kill it first. It draws red seals under you'),T('它会突然扑一下，往侧面让','It lunges. Step sideways')][k.type]]
 }
 if(g.reason==='curse')return [k?.boss?T('被妖王「'+king+'」的朱印烧中','Burned by the red seal of '+king):k?.type===4?T('被伞妖的朱印烧中','Burned by an Umbrella Witch\u2019s red seal'):T('被横扫的红线扫中','Cut down by a red crossing line'),T('红圈合拢前走出去，或合拢那一刻'+D,'Leave the red mark before it closes, or '+D.replace(/^Dash/,'dash')+' through it at the last moment')]
 return [{boss:T('天亮了，妖王还在','Dawn came, but a king still stands'),rift:T('被逆夜中线吞没','The rift claimed you')}[g.reason]||nights[g.n][4+L],{boss:T('走进七步内，灯才会打妖王','Stay within seven steps so the lantern targets him'),rift:T('红带亮起就离开中线','Leave the center lane when it glows')}[g.reason]||'']
}
// How these nights are won, in the same three lines before every try.
const howTo=n=>{const q=quests[n];return '<div class="goal"><p class="aim"><b>'+T('赢法','Win')+'</b>'+q.win[L]+'</p><p>'+q.rule[L]+'</p><p class="fail"><b>'+T('输','Lose')+'</b>'+q.lose[L]+'</p>'+(save.last?.[n]?'<p class="last"><b>'+T('上次','Last try')+'</b>'+save.last[n].gap[L]+T('。','. ')+save.last[n].next[L]+'</p>':'')+'</div>'}
function show(k){
 over=0
 if(k==='title'){if(g.f&&!g.end)told('leave');g=start()}
 ui.dataset.screen=k
 if(k==='pause')snap()
 if(k==='game'&&g.options)k='draft'
 if(k!=='settings')bind=-1
 if(k==='draft'){held.tapDash=held.tapFan=false}
 else if(k!=='game'){held={};stick={};aim={}}
 if((k==='game')!==(screen==='game'))k==='game'?portal.start():portal.pause()
 shown=Date.now();mouse=null
 if(k==='game'){told('start',tale(g),g.n+':'+g.mode+':'+g.initial);mark()}else if(pages[k])told('at',pages[k])
 screen=k;paintFrame=-1;queue=[];focus=-1;carry=0
 L=+config.en;document.documentElement.lang=L?'en':'zh-CN';document.title=T('百鬼夜行　一人对千妖','Night Parade');document.body.className=(L?'en ':'')+(config.touch?'finger ':'')+(config.large?'large':'')
 let h='',n=nights[night],names=[T('火纸','Oil'),T('雷雨','Storm'),T('钟燕','Bell')],modes=[T('夜行','Story'),T('逆夜','Rift'),T('日课','Daily')]
 let menu=(label,t)=>B(label,()=>{back=k;show(t)})
 if(k==='title'){
 h='<div class="splash"><h1>'+T('百鬼夜行','Night<br>Parade')+'</h1><div class="sub"><span class="seal">'+T('渡','渡')+'</span>'+T('一人对千妖','One against a thousand')+'</div><div class="nav">'+
 (save.run?B(T('续燃','Resume')+'  '+clock(save.run.t),()=>{g=structuredClone(save.run);night=g.n;mode=g.mode;kit=g.kit;show('game')},'main'):'')+
 B(T('提灯入夜','Play'),()=>{
 // Nobody who has yet to clear a night should read a page first.
 if(!save.stars.some(Boolean))return begin(0,0,0)
 night=Math.max(0,nights.findIndex((n,i)=>!save.stars[i]));mode=0;show('intro')},save.run?'':'main')+
 (save.plays||save.stars.length||save.run?goto(T('十二夜','Twelve nights'),'map')+menu(T('功簿','Feats'),'feats'):'')+menu(T('调校','Settings'),'settings')+'</div><div class="foot">'+menu(T('灯簿 ','Slot ')+(config.slot+1),'slots')+menu(T('制作','Credits'),'credits')+B(T('English','中文'),()=>{config.en=!config.en;write('prefs',config);show(k)})+'</div></div>'
 }else if(k==='map'){
 const actions=T(['触灯引火',...[1,2,3,4].map(i=>quests[i].act[0]),'借影潜行','采药解毒','抢礁避潮','借力绕星','引魂入城','控温破甲','离魂取灯'],['Light beacons',...[1,2,3,4].map(i=>quests[i].act[1]),'Hide in shade','Mix antidotes','Outrun tides','Orbit stars','Lead spirits','Temper steel','Recover flame'])
 h=panel(T('十二夜','Twelve nights'),phrase(T('任选一夜。通关一夜开雷雨，两夜不同开钟燕。','Choose any night. Clear one night for Storm, two distinct nights for Bell.'))+list(nights.map((a,i)=>B(emblem(i)+'<b>'+a[L]+'</b><small>'+('0'+(i+1)).slice(-2)+'　'+((save.stars[i]&1?'◆':'◇')+(save.stars[i]&2?'◆':'◇')+(save.stars[i]&4?'◆':'◇'))+'</small><span>'+actions[i]+'</span>',()=>{night=i;mode=0;show('intro')})).join(''))+row(B(T('今日日课','Daily run'),()=>{mode=2;night=Math.floor(Date.now()/86400000)%12;show('intro')},'main')+titleBtn()))
 }else if(k==='intro'){
 let open=save.stars.filter(Boolean).length
 h=panel(n[L],'<div style="width:7em;margin:auto">'+emblem(night)+'</div>'+phrase(n[6+L])+'<div class="line"></div>'+(quests[night]?howTo(night):'<h3>'+n[4+L]+'</h3>'+phrase(night?T('守满十五分钟，击败妖王三次。','Survive 15 minutes. Defeat the king three times.'):T('击败三位妖王，四秒后天亮。','Beat three kings. Dawn follows in 4 seconds.')))+
 row(names.map((s,i)=>B(s+(open<i?' ◇':''),()=>{kit=i;show(k)},i===kit?'main':'',open<i)).join(''))+
 phrase([T('自动点火，穿阵铺纸，扇风传火','Auto ember, oil dash and spreading fan'),T('落雨导电，扇风推敌','Rain and chain lightning'),T('钟定群妖，穿阵飞刃','Bell stun and knife dash')][kit])+
 row(mode===2?modes[2]:[0,1].map(i=>B(modes[i],()=>{mode=i;show(k)},i===mode?'main':'')).join(''))+
 phrase(mode===1?T('每半分钟中线撕裂，妖群增援。','The center ruptures every 30s. Larger waves.'):config.touch?T('拖动移动　点「冲」冲刺　点「扇」扇火','Drag to move • Tap Dash or Fan'):T(config.keys.slice(0,4).join('')+' 或按住鼠标移动　'+config.keys[4]+' 或右键冲刺　'+config.keys[5]+' 或单击扇风',config.keys.slice(0,4).join('')+' or hold the mouse to move • '+config.keys[4]+' or right-click to dash • '+config.keys[5]+' or click to fan'))+
 (save.run?phrase(T('出发将覆盖本档断点','Starting replaces this checkpoint.')):'')+row(goto(T('选夜','Chapters'),'map')+B(T('出发','Begin'),()=>begin(),'main')+titleBtn()))
 }else if(k==='game'){
 h=B('Ⅱ',()=>show('pause'),'pause')
 if(config.touch)h+='<span class="joy"><i></i></span>'
 // Both skills are buttons on every device, so a mouse alone is enough.
 let c=config.touch?'touch':'skill',k=i=>config.touch?'':'<small>'+(config.keys[i]==='Space'?T('空格','Space'):config.keys[i])+'</small>'
 h+=B('<i></i><b>'+T(config.touch?'冲':'冲刺','Dash')+'</b>'+k(4),()=>held.tapDash=true,c)+B('<i></i><b>'+T(config.touch?'扇':'扇风','Fan')+'</b>'+k(5),()=>held.tapFan=true,c)
 }else if(k==='draft'){
 h=panel(T('添一味灯油','Pick one'),(g.v>=3&&g.sync<3?'<p class="why">'+T('盖「合」印的和你现在的打法最配，拿了当场爆发','Fits: best with what you carry, and it goes off at once')+'</p>':'')+'<div class="talents">'+g.options.map((x,i)=>{
 let id=x-1,a=items[id],f=fusions.findIndex(t=>t[0]===id||t[1]===id),pair=fusions[f],other=pair[0]===id?pair[1]:pair[0],n=g.bag[id]
 // The pair is only mentioned on the card that completes it.
 let fused=n===1&&g.bag[other]>=2
 const suits=g.v>=3&&i===g.fit
 return B((config.touch?'':'<kbd>'+(i+1)+'</kbd>')+(suits?'<b class="suits">'+T('合','Fits')+'</b>':'')+relic(id)+'<h3>'+a[L]+' <em>'+'◆'.repeat(n+1)+'</em></h3><p'+(fused?' class="fuse"':'')+'>'+(fused?pair[2+L]+T(' ',': ')+fuse[f][L]:brief[id][L])+'</p>',()=>{choose(g,i);snap();show('game')},suits?'suited':'')
 }).join('')+'</div>')
 }else if(k==='pause'){
 h=panel(nights[g.n][L]+' '+clock(g.t),phrase(storage?T('已记下此刻','Checkpoint saved'):T('存档不可用','Storage unavailable'))+row(B(T('继续','Continue'),()=>show('game'),'main')+menu(T('调校','Settings'),'settings')+menu(T('法器谱','Relics'),'guide')+B(T('重开','Retry'),()=>begin(g.n,g.mode,g.kit))+titleBtn())+row(B(T('复制试玩记录','Copy playtest log'),()=>told('open')))+(config.touch?'':phrase(T('P 或 Esc 继续。手柄：左摇杆移动，A 冲刺，X 扇风','P or Esc to resume • Gamepad: stick, A dash, X fan'))))
 }else if(k==='guide'){
 h=panel(T('法器谱','Relics'),phrase(g.art>=0?arts[g.art][L]+' · '+arts[g.art][L+2]:T('首融后，爆燃、传雷、碎玉、回响或引灯可破王甲八秒','After fusion, oil blasts, arcs, Shatter, Resonance or Wisp expose the last king for 8s'))+list(items.map((a,i)=>'<div class="entry win">'+relic(i)+a[L]+' '+g.bag[i]+'<br><small>'+a[L+2]+'</small></div>').join(''))+fusions.map(([i,j,...s])=>phrase(items[i][L]+' + '+items[j][L]+'  /  '+s[L]+'　'+s[L+2])).join('')+row(exit()))
 }else if(k==='result'){
 let ok=g.end>0
 let ending=T('天亮了。河里漂着一千盏熄掉的灯。岸上，一千个人喊回了我的名字。','Day breaks. A thousand lamps drift dark on the river. A thousand voices return my name.')
 let shop='<div class="shop"><h3>'+T('灯油 ','Lamp oil ')+save.oil+' <small>+'+gain+'</small></h3><div>'+perks.map((p,i)=>{
 let n=save.up[i],cost=prices[n]
 return B('<b>'+p[L]+' '+(n<5?p[2+L]:'')+'</b><span>'+'◆'.repeat(n)+'◇'.repeat(5-n)+'</span><small>'+(n<5?cost+T(' 灯油',' oil'):T('已满','Max'))+'</small>',()=>{save.oil-=cost;save.up[i]++;store();show(k)},n<5&&save.oil>=cost?'can':'',n>=5||save.oil<cost)
 }).join('')+'</div></div>'
 let [who,how]=ok?[g.n===11?ending:nights[g.n+1][6+L],'']:epitaph(),R=!ok&&g.v===4?reckon(g,items,fusions):null
 if(R){how=(R.why?'':who+T('。','. ')+how+'</p><p class="how">')+(R.why?R.why[L]:'')+(R.why?'</p><p class="how">':'')+'<b class="tip">'+R.next[L]+'</b>';who=R.gap[L]}
 let line=clock(g.t)+'　'+g.kills+T(' 斩',' slain')+'　'+g.best+T(' 连',' chain')+'　'+(g.v===4?'':T('破阵 ','Kings ')+g.bosses+'/3　')+T('灯印 ','Seals ')+g.seals+'　'+T('最高分 ','Best ')+save.best
 h=panel(ok?T('破晓','Dawn'):T('灯灭','Lights out'),'<p class="who">'+who+'</p>'+(how?'<p class="how">'+how+'</p>':'')+'<p class="tally">'+line+'</p>'+shop+
 row((ok&&g.n<11?B(T('下一夜','Next night'),()=>{night=g.n+1;mode=0;show('intro')},'main'):'')+B(T('再来一局','Play again'),()=>begin(g.n,g.mode,g.kit),ok?'':'main'))+
 row((ok?B(T('收录 · 妖王志','Bestiary'),()=>{back='title';folio=g.n;show('journal')}):'')+goto(T('选夜','Chapters'),'map')+titleBtn()))
 }else if(k==='settings'){
 let update=fn=>()=>{fn();write('prefs',config);resize();show(k)}
 let toggle=(s,label,on=T('开','On'),off=T('关','Off'))=>B(label+' <small>'+(config[s]?on:off)+'</small>',update(()=>config[s]=!config[s]))
 h=panel(T('调校','Settings'),list(toggle('low',T('画质','Graphics'),T('轻量','Low'),T('精细','High'))+toggle('large',T('大字幕','Large text'))+toggle('cb',T('色弱警示','Contrast'))+toggle('quiet',T('减少晃动','Reduce shake'))+toggle('touch',T('触控','Touch'))+toggle('en','语言', 'English','中文'))+row(B('−',update(()=>config.vol=Math.max(0,config.vol-1)))+T('音量 ','Sound ')+config.vol+B('+',update(()=>config.vol=Math.min(10,config.vol+1))))+
 (config.touch?'':phrase(T('方向键固定移动，改键请用其他键','Arrow keys always move. Bind other keys.'))+row(config.keys.map((s,i)=>B((T(['上','左','下','右','踏','风'],['Up','Left','Down','Right','Dash','Fan'])[i])+' '+(bind===i?'…':s),()=>{bind=i;show(k)})).join('')))+row(exit()))
 }else if(k==='slots'){
 h=panel(T('灯簿','Slots'),[0,1,2].map(i=>{let a=read(i);return row(B('0'+(1+i)+'　'+(a?a.stars.filter(Boolean).length+'/12　'+(a.run?nights[a.run.n][L]+' '+clock(a.run.t):''):T('空白','Empty')),()=>{config.slot=i;write('prefs',config);load();kit=0;show('title')},config.slot===i?'main':''))}).join('')+row(exit()))
 }else if(k==='journal'){
 let a=nights[folio],record=save.records?.[folio],found=!!save.stars[folio]
 h=panel(a[2+L],'<div style="width:12em;margin:auto">'+emblem(folio)+'</div><h3>'+a[L]+'</h3>'+
 phrase(found?fieldNotes[folio][L]:T('守至破晓，收此夜妖王印记','Clear this night to reveal its seal.'))+
 (record?row(T('高分 ','Score ')+record.best+'　'+T('连斩 ','Chain ')+record.chain+'　'+T('祈愿 ','Rites ')+record.rites+(folio===0&&record.rites<=1?'/1':'/9')):'')+
 row(B('‹',()=>{folio=(folio+11)%12;show(k)})+(folio+1)+' / 12'+B('›',()=>{folio=(folio+1)%12;show(k)})+goto(T('功簿','Feats'),'feats')+B(T('此夜再行','Play'),()=>{night=folio;mode=0;show('intro')},'main')))
 }else if(k==='feats'){
 h=panel(T('功簿','Feats')+' '+save.a.filter(Boolean).length+'/'+trophies.length,list(trophies.slice(page*10,page*10+10).map((a,i)=>'<div class="entry '+(save.a[page*10+i]?'win':'')+'">'+(save.a[page*10+i]?'◆ ':'◇ ')+a[L]+'</div>').join(''))+row(B(T('妖王志','Bestiary'),()=>{folio=Math.max(0,save.stars.findIndex(Boolean));show('journal')},'main')+B('‹',()=>{page=(page+2)%3;show(k)})+(page+1)+' / 3'+B('›',()=>{page=(page+1)%3;show(k)})+exit()))
 }else if(k==='credits')h=panel(T('制作名单','Credits'),phrase(T('策划、建模、程序与配乐　Codex','Design, art, code & music • Codex')+'<br>Three.js contributors　/　MIT<br>Ma Shan Zheng Project Authors　/　OFL 1.1')+row(exit()))
 ui.innerHTML=h;skills=[...ui.querySelectorAll('.skill>i,.touch>i')]
 let buttons=ui.querySelectorAll('.touch');buttons.forEach((b,i)=>b.style.right=i?'14px':'90px')
}
function clock(t){return [Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':')}
function activate(btn){if(!btn||btn.disabled)return
 // A card or a button that has only just appeared is never what the player was aiming at.
 if((screen==='draft'||screen==='result')&&Date.now()-shown<320)return
 aud.wake();aud.tap();queue[btn.dataset.i]?.()}
ui.onclick=e=>{const b=e.target.closest('button');if(b&&b.classList.contains('touch')&&e.detail!==0&&Date.now()-tapped<900)return;activate(b)}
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
 if(c==='P'&&bind<0&&!config.keys.includes('P')&&(screen==='game'||screen==='pause')){esc();return}
 if(bind>=0){
 if(c.startsWith('Arrow')){e.preventDefault();bind=-1;show('settings');return}
 let i=config.keys.indexOf(c);if(i>=0)config.keys[i]=config.keys[bind];config.keys[bind]=c;bind=-1;write('prefs',config);show('settings');return
 }
 if(screen==='game'){e.preventDefault();held[c]=true;if(c===config.keys[4])held.tapDash=true;if(c===config.keys[5])held.tapFan=true;return}
 if(screen==='draft'&&['1','2','3'].includes(c)){activate(ui.querySelectorAll('button')[+c-1]);return}
 if(c==='Enter'||c==='Space'){e.preventDefault();if(screen==='result'&&Date.now()-shown<700)return;activate(ui.querySelector('button.focus')||(screen==='intro'&&ui.querySelector('.row:last-child .main'))||ui.querySelector('button.main')||ui.querySelector('button'));return}
 if(c.startsWith('Arrow')){e.preventDefault();navigate(c==='ArrowUp'||c==='ArrowLeft'?-1:1)}
}
onkeyup=e=>delete held[keyName(e)]
oncontextmenu=e=>e.preventDefault()
onblur=()=>{held={};mouse=null}
// Mouse: hold to walk towards the pointer, click to fan at it, right button to dash. Touch: drag is the stick.
let tapped=0
onpointerdown=e=>{
 aud.wake()
 const pb=screen==='game'&&e.pointerType==='touch'&&e.target.closest?.('button');if(pb&&pb.classList.contains('touch')){tapped=Date.now();activate(pb);return}
 if(pb&&stick.id!=null){activate(pb);return}   // 按着摇杆时点暂停
 if(e.pointerType==='touch'&&!config.touch){config.touch=true;if(screen==='game')show('game')}
 if(screen!=='game'||e.target.closest('button'))return
 if(e.button===2){held.tapDash=true;return}
 if(e.pointerType==='touch'||config.touch&&e.pointerType!=='mouse'){
 if(stick.id!=null)return
 stick={x:e.clientX,z:e.clientY,id:e.pointerId}
 const j=ui.querySelector('.joy');if(j){j.style.left=clamp(e.clientX-34,4,W-72)+'px';j.style.bottom='auto';j.style.top=clamp(e.clientY-34,4,H-72)+'px';j.classList.add('on')}
 }
 else mouse={x:e.clientX,z:e.clientY,id:e.pointerId,at:Date.now()}
}
onpointermove=e=>{
 if(mouse&&mouse.id===e.pointerId){mouse.x=e.clientX;mouse.z=e.clientY}
 if(stick.id===e.pointerId){let x=e.clientX-stick.x,z=e.clientY-stick.z;const far=Math.hypot(x,z);if(far>46){stick.x+=x*(1-46/far);stick.z+=z*(1-46/far);x*=46/far;z*=46/far}stick.ax=x/36;stick.az=z/36
 let el=ui.querySelector('.joy i');if(el)el.style.transform='translate('+clamp(x,-24,24)+'px,'+clamp(z,-24,24)+'px)'}
}
onpointerup=onpointercancel=e=>{
 if(stick.id===e.pointerId){stick={};let el=ui.querySelector('.joy i');if(el){el.style.transform='';const j=el.parentNode;j.style.cssText='';j.classList.remove('on')}}
 if(mouse&&mouse.id===e.pointerId&&e.button!==2){
 if(Date.now()-mouse.at<200){let [x,y]=v.project(g.x,0,g.z);aim={ax:e.clientX-x,az:(e.clientY-y)*1.39};held.tapFan=true}
 mouse=null
 }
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
 let r={x:k(d,'ArrowRight')-k(a,'ArrowLeft')+(pad.x||0)+(stick.ax||0),z:k(s,'ArrowDown')-k(w,'ArrowUp')+(pad.z||0)+(stick.az||0),dash:held[h]||pad.dash||held.tapDash,fan:held[j]||pad.fan||held.tapFan,...aim}
 if(mouse&&Date.now()-mouse.at>=120){let [x,y]=v.project(g.x,0,g.z),X=mouse.x-x,Y=(mouse.z-y)*1.39;if(Math.hypot(X,Y)>16){r.x+=X;r.z+=Y}}
 held.tapDash=held.tapFan=false;aim={};return r
}
function resize(){
 W=innerWidth;H=innerHeight
 // Keep the 3D buffer native. The translucent effects are painted once per logic tick.
 const hd=/*auto27+*/self.__pa?__pa.ratio(1):/*auto27-*/crisp.touch&&!config.low?Math.max(.69,Math.min(devicePixelRatio||1,1.7)*fit):0
 const scale=hd?Math.min(1.5,Math.max(1,hd)):config.low||crisp.touch?Math.min(1,(config.low?870:1200)/W):Math.max(Math.min(1,1200/W),Math.min(devicePixelRatio,2400/W)*crisp.res)
 ink.width=Math.round(W*scale);ink.height=Math.round(H*scale)
 q.setTransform(ink.width/W,0,0,ink.height/H,0,0);paintFrame=-1
 v.resize(W,H,hd?(qa&&+params.get('px')||hd):config.low||crisp.touch?(config.low?.69:1)*trim*(qa&&+params.get('px')||1):qa&&+params.get('px')||crisp.ratio(1))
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
 if(g.end<0){settle();over=1.3}
 else if(g.end)finish()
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
let skills=[]
let manual=false
// Two slow seconds in a row on a weak laptop: draw the 3D layer a little smaller, twice at most.
let fit=1,ph={L:[],t:0,hold:0,calm:0,wait:6,was:null,top:null,up:false}
function phone(ms){
 // 手机:每一秒半看一次帧时(最差的 15% 不算)
 if(ms>250||document.hidden)return
 const a=ph,lo=.69/Math.min(devicePixelRatio||1,1.7),back=s=>{fit=s;a.hold=60;a.top=null;resize()}
 a.hold=Math.max(0,a.hold-ms*.001);a.t+=ms;a.L.push(ms);if(a.t<1500)return
 const k=a.L.sort((x,y)=>x-y).slice(0,Math.max(1,Math.ceil(a.L.length*.85))),m=k.reduce((x,y)=>x+y,0)/k.length,w=a.was
 a.L=[];a.t=0;a.was=null
 if(w&&m>24&&m>w.m*.93)return back(w.s)
 if(a.top&&m>24&&fit<=lo+.001&&m>a.top.m*.75)return back(a.top.s)
 if(m>24){a.calm=0
  if(a.hold<=0&&fit>lo+.001){a.was={m,s:fit};a.top??=a.was;if(a.up)a.wait=Math.min(90,a.wait*2);a.up=false;fit=Math.max(lo,fit*Math.max(.7,Math.min(.86,Math.sqrt(16.5/m))));resize()}
 }else if(m<18.5&&fit<1){a.calm+=1.5;if(a.calm>=a.wait){a.calm=0;a.up=true;a.top=null;fit=Math.min(1,fit*1.16);resize()}}
 else a.calm=0
}
function pace(ms){
 if(crisp.touch&&!config.low)return phone(ms)
 if(!crisp.touch&&!config.low)return
 slow+=ms;frames++
 if(slow<2000)return
 if(frames<76&&trim>.7&&!document.hidden){if(++pace.bad>1){trim*=.82;pace.bad=0;resize()}}else pace.bad=0
 slow=frames=0
}
pace.bad=0
function animate(ms){
 requestAnimationFrame(animate)
 if(!manual){
 gamepad()
 if(screen==='game'){
 let d=Math.min(.18,(ms-last)*.001)
 // The blow that ended the run stays on screen, ringed, before the page comes up.
 if(over>0){over-=d;g.over=1.3-over;paintFrame=-1;if(over<=0)show('result')}
 else{carry+=d;while(carry>=dt&&screen==='game'&&!over){carry-=dt;step()}}
 pace(ms-last)
 if(skills[0]){skills[0].style.height=g.dash/(2.9-.38*g.bag[6])*100+'%';skills[1].style.height=g.fan/(3.7-.44*g.bag[2])*100+'%'}
 }
 if(screen==='game')interpolate(ms*.001);else render(ms*.001)
 aud.update(screen==='game'?g:null,screen==='game'?g.n:12)
 }
 last=ms
}
addEventListener('visibilitychange',()=>{if(document.hidden&&screen==='game'&&!qa)show('pause')})
addEventListener('pagehide',()=>{if((screen==='game'||screen==='draft')&&!over)snap()})
await document.fonts.load('40px Brush')
v=await renderer(stage,true)
onresize=resize;resize();crisp.on(resize)
portal.bind({pause(){if(screen==='game')show('pause')},resume(){if(screen==='pause')show('game')},mute(on){aud.hush=on}})
show('title');requestAnimationFrame(animate)
if(qa){
 let u
 window.test={get state(){return g},get screen(){return screen},get config(){return config},get v(){return v},show,gamepad,
 play(n=0,kit=0,m=0,seed=1023){manual=true;night=n;over=0;g=start(n,m,seed,kit);show('game');u=null},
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
