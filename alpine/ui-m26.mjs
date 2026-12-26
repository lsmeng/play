import {kits,unlocked,css} from './kits.mjs'
import {routes} from './physics-m26.mjs'
import {objective,progress,tips,tokens,days,chapters} from './tour-m26.mjs'
export const ui=document.getElementById('ui')
let en=false, keys={}, U={}
// 触屏上不出现键盘字母
const T=(key,touch)=>U.touch?touch:key
function withKeys(text){
 return text.replace(/SPACE|Space|空格|\b[ADWSF]\b/g,token=>keys[token]||token)
}
const L=(a,b)=>en?b:a
const btn=(id,v,on=false)=>'<button data-id="'+id+'" class="'+(on?'on':'')+'">'+v+'</button>'
const go=(a,b)=>'<button data-id="start" class="go">'+L(a,b)+'<i><kbd>ENTER　 </kbd>❯❯</i></button>'
const logo='<div class="logo"><svg viewBox="0 0 55 30"><path fill="white" d="M0 28 19 0 25 9 21 15 19 11 8 28ZM12 28 31 0 50 28H41L31 11 20 28ZM25 28 31 19 37 28Z"/></svg> RIDGELINE</div>'
const row=(a,b,pair)=>'<div class="line"><div class="label">'+L(a,b)+'</div><div class="pair">'+pair+'</div></div>'
const info=(a,b)=>'<div><div class="num">'+a+'</div><small>'+b+'</small></div>'
const id=x=>document.getElementById(x)
const fmt=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0')
function messages(){return {
 sample:L('任务完成度 +1','CHECK +1'),empty:L('错过站点','MISSED STOP'),incomplete:L('任务未完成','GOAL MISSED'),hit:L('穿门','GATE')+'　+150',miss:L('漏门','MISSED GATE')+'　+3 s',jump:U.touch?L('腾空　上划空翻','AIR　SWIPE UP TO FLIP'):withKeys(L('腾空　F 空翻','AIR   F / FLIP')),flip:L('空翻','FLIP')+'　+500',near:L('擦身而过','CLOSE CALL')+'　+120',over:L('飞越','CLEARED IT')+'　+120',air:'',bump:L('撞开了','KNOCKED BACK')+'　+2 s',tumble:L('摔倒了，再撞就结束','WIPEOUT! ONE MORE ENDS IT'),land:'',train:L('飞越火车！','OVER THE TRAIN!'),arch:L('岩拱亮起','ARCH LIT'),star:L('接住流星','STAR CAUGHT'),bigstar:L('接住大火球','FIREBALL CAUGHT')+'　❄ +20',fireball:L('大火球要落下来了','FIREBALL INCOMING'),hurry:L('快，前面的灯要灭了','HURRY, THE LAMPS ARE DYING'),beat:L('灯还亮着','STILL LIT'),dark:L('一道灯灭了','AN ARCH WENT DARK'),first:L('你先到','YOU GOT THERE FIRST'),second:L('影子先到了','THE GHOST GOT IT'),
 win:L('抵达山脚','FINISH'),pause:L('暂停','PAUSED'),slide:L('被雪崩吞没','BURIED'),fall:L('落地失衡','HARD LANDING'),out:L('偏离山脊','OFF COURSE'),crash:L('撞上障碍','COLLISION'),impact:L('触地坠落','IMPACT'),help:L('下降指南','FIELD GUIDE')
}}
export function paint(p,o,page,record,newBest){
 en=o.en;U=o.ui||{}
 let [A,D,W,S,jump,F]=['left','right','up','down','jump','flip'].map(k=>o.bind?.[k]?.replace(/^Key/,''))
 keys={A,D,W,S,F,SPACE:jump?.toUpperCase(),Space:jump,空格:jump==='Space'?'空格':jump}
 ui.className=en?'en':''
 let m=p.m,name=en?m.en:m.cn,tag=String(m.i+1).padStart(2,'0'),race=p.race,fly=p.fly
 let kit=fly?L('翼装','FLIGHT'):L('滑雪','SKI'),mode=race?L('竞速','RACE'):L('自由','FREE')
 let tools='<div class="tools">'+btn('settings',L('设置','Setup'))+btn('trial',L('挑战','Goals')+' '+o.badges.filter(Boolean).length+'/3')+btn('help',L('操作指南','Guide'))+btn('sound',o.mute?L('静音','Muted'):L('声音开','Sound on'))+btn('lang',L('EN','中文'))+'</div>'
 let goals=[L('完成下降','Finish the run'),race?L('全门通过','Clear all gates'):fly?L('累计贴地 5 秒','Skim for 5 s total'):L('成功空翻 3 次','Land 3 flips'),race?L('含罚时不超过 ','Incl. penalties ≤ ')+p.goal+' s':fly?L('连续贴地 1.4 秒','Continuous skim 1.4 s'):L('累计压弯 7 秒','Carve for 7 s total')]
 if(page==='trial'){
  ui.innerHTML='<div class="sheet"><div class="panel"><b>'+name+' / '+kit+' / '+mode+'</b><h1>'+L('峰顶挑战','GOALS')+'</h1>'+goals.map((s,i)=>'<div class="line"><b>'+s+'</b><span>'+(o.badges[i]?L('已达成','Earned'):'—')+'</span></div>').join('')+'<p>'+L('挑战十二座山的两种装备与玩法，共 144 枚印记。','12 peaks. Two disciplines. Two modes. 144 marks.')+'</p>'+go('返回','BACK')+'</div></div>'
 }else if(page==='menu'){
 ui.innerHTML='<div class="sheet"><div class="top">'+logo+tools+'</div><div class="main"><h1 class="title">'+L('雪线之上','ABOVE THE SNOW')+'</h1><div class="sub">'+L('ABOVE THE SNOW','ALPINE DESCENT')+'</div><div class="pick"><div class="route"><div class="no">'+tag+'</div><div class="mt"><strong>'+name+'</strong><small>'+m.alt+' M　/　'+(m.len/1000).toFixed(2)+' KM</small></div><button class="arrow" data-id="prev">‹</button><button class="arrow" data-id="next">›</button></div>'+
 row('装备','Gear',btn('ski',L('滑雪','Ski'),!fly)+btn('fly',L('翼装','Wingsuit'),fly))+
 row('玩法','Mode',btn('race',L('竞速','Race'),race)+btn('free',L('自由','Free'),!race))+
 row('雪服','Suit',suit(o))+
 row('天象','Sky',btn('time',[L('晨曦','Dawn'),L('白昼','Noon'),L('月夜','Moon')][o.time]+' ↻')+btn('storm',(o.storm?L('风雪','Snow'):L('晴朗','Clear'))+' ↻'))+
 '<div class="launch">'+go(o.expert?'专家出发':'出发',o.expert?'EXPERT':'DROP IN')+'<button data-id="journey">'+L('远征','Tour')+' <small>'+o.steps+(o.steps>=72?'/504':'/72')+'</small></button></div>'+'</div></div><div class="foot"><span>'+(!record&&U.soft?L('热身最佳','WARM-UP BEST')+'　'+(race?fmt(U.soft.total):U.soft.score+' PT')+'　/　'+L('不进纪录','Unranked'):!record&&U.old?L('旧雪道纪录','OLD COURSE')+'　'+(race?fmt(U.old.total):U.old.score+' PT')+'　/　'+L('雪道重排了，滑出新纪录','New course, set a new best'):record?L('个人最佳','BEST')+'　'+(race?fmt(record.total):record.score+' PT')+'　/　'+(o.noGhost?L('影子已关闭','GHOST OFF'):L('影子已就绪','GHOST READY')):U.ghost?L('追着上一趟的影子滑','Chase the ghost of your last run'):L('滑一趟，留下你的影子','Take a run to leave a ghost'))+'</span><span class="keys"><b>'+withKeys('A D')+'</b>'+L('转向','Turn')+'　　 <b>'+withKeys('W S')+'</b>'+L(fly?'俯冲 / 拉起':'加速 / 制动',fly?'Dive / Lift':'Tuck / Brake')+(fly?'':'　　 <b>'+withKeys('SPACE')+'</b>'+L('跳跃','Jump')+'　　 <b>'+withKeys('F')+'</b>'+L('空翻','Flip'))+'</span></div></div>'
 }else if(page==='run'){
 ui.innerHTML='<div class="race"><div class="top"><div class="data">'+info('<span id="timer"></span>',name+'<span class="modes">　/　'+mode+'</span>')+info('<span id="stat"></span>',race?L('穿门','GATES'):L('里程 M','RUN M'))+'</div><div class="data">'+'<div class="flake"><div class="num"><span class="sf">❄</span><span id="got"></span></div><small>'+L('雪花','FLAKES')+'</small></div>'+info('<span id="score"></span>',L('得分','POINTS'))+'<button class="pause" data-id="pause">Ⅱ</button></div></div><div class="guide"><div class="gate" id="ahead"></div><div class="meter"><div class="tip" id="tip"></div></div><div class="hint" id="delta"></div></div><div class="hands" id="hands"><div>'+hand('left')+'</div><div>'+hand('right')+'</div></div><div class="coach" id="coach"></div><div class="burst" id="burst"></div><div class="bottom"><div class="speed"><span class="num" id="speed"></span><span class="unit">KM/H<br>'+kit+'</span></div><div class="data">'+info('<span id="air"></span>',fly?L('离地 M','AGL M'):L('海拔 M','ALT M'))+info('<span id="tail"></span>',race?L('⚠ 雪崩距离 M','⚠ AVALANCHE M'):L('剩余 M','TO GO M'))+'</div></div><div class="pad"><div>'+btn('left','◀')+btn('right','▶')+'</div><div>'+btn('down','▼')+btn('up','▲')+(fly?'':btn('jump',L('跳','Jump'))+btn('flip',L('翻','Flip')))+'</div></div><div class="progress"><div id="bar"></div></div></div>'
 }else{
 let guide=page==='help'||page==='pause',win=page==='win'
 if(!guide&&!p.mission)return ending(p,o,page,record,newBest,{tag,name,kit,mode,goals})
 let tips=L('A / D 或 ← →　左右压弯　　 W / S　加减速\n空格起跳，在起跳时按 F 完成空翻，落地加速。\n翼装用 W 俯冲，S 拉起。离地 5 米内持续得分。\n穿过两旗之间，翼装低于 19 米（白渊远征后段低于 13 米）。漏门加 3 秒。\n竞速时别让雪崩追上。自由模式不设门限。\nC 回望　G 影子　H 仪表　R 重试　Esc 暂停\n鼠标：按住左半边或右半边转向，上划跳，空中上划空翻。','A / D or ← → to turn. W / S to tuck or brake.\nSpace to jump. Press F at takeoff for a flip.\nW to dive, S to lift. Fly under 5 m for points.\nPass between flags below 19 m (late Abyss tour gates <13 m). Misses add 3 s.\nOutrun the avalanche. Free mode has no gates.\nC rear　 G ghost　 H HUD　 R retry　 Esc pause\nMouse: hold left or right half to steer, flick up to jump, flick again to flip.')
 let hint=({incomplete:p.mission?objective(p.mission,en)+'　 /　'+L('本次','This run')+' '+progress(p).value:'',impact:L('按 S 拉起，留意前方凸坡。','Hold S to lift over rises.'),slide:L('用 W 加速，连续穿门能保持速度。','Tuck with W and chain gates to build speed.'),fall:L('起跳时就按 F，给空翻留足时间。','Press F earlier to complete the flip.'),out:L('跟随上方指针回到山脊。','Follow the pointer to the ridge.'),crash:L('提前切弯，避开树木和岩石。','Turn early to dodge trees and rocks.')})[page]||''
 if(U.touch)hint=({impact:L('往下拖拉起，留意前方凸坡。','Drag down to lift over rises.'),slide:L('连续穿门能保持速度，甩开雪崩。','Chain gates to keep your speed up.'),fall:L('一离地就上划，给空翻留足时间。','Swipe up as soon as you leave the ground.')})[page]||hint
 let result=p.mission?L('远征进度已保存','Tour progress saved'):p.daily?L('今日最佳','Daily best')+' '+fmt(p.dailyBest||0):newBest?L('个人新纪录　 /　 影子已保存','NEW BEST　 /　 GHOST SAVED'):L('完成下降','LINE COMPLETE')
 if(p.unsaved)result=L('存储已满，进度无法保留','Storage full, progress not saved')
 if(p.mission?.part===5&&win)result+='　'+tokens[p.mission.stage][+en]+L('章',' pin')
 if(p.trophies?.length)result+='　★ '+p.trophies.join(' · ')
 tips=withKeys(tips);hint=withKeys(hint)
 if(U.touch)tips=L('按住左半边往左，按住右半边往右，自动加速。\n上划起跳，空中再上划就空翻，落地加速。\n往下拖减速。翼装往上拖俯冲，往下拖拉起。\n穿过两旗之间，漏门加 3 秒。别让雪崩追上。\n蓝色箭头指着下一道门。捡雪花换雪服。','Hold the left side to go left, right side to go right.\nSwipe up to jump. Swipe up again in the air to flip.\nDrag down to brake. Wingsuit: drag up to dive, down to lift.\nPass between the flags. A miss adds 3 s. Outrun the avalanche.\nBlue arrows point to the next gate. Flakes unlock suits.')
 if(p.mission&&page==='pause')tips=objective(p.mission,en)+'　/　'+progress(p).value+'\n'+tips
 ui.innerHTML='<div class="sheet"><div class="panel"><b>'+tag+'　 /　 '+name+'　　 '+kit+'　 ·　 '+mode+'</b><h1>'+messages()[page]+'</h1>'+(page==='pause'?go('继续','RESUME')+'<button class="back" data-id="menu">‹　'+L('返回峰顶','Summit')+'</button><button class="back" data-id="playlog">'+L('复制试玩记录','Copy playtest log')+'</button>':'')+(guide?'<p>'+tips+'</p>':'<p>'+(win?result:hint)+'</p><div class="data">'+info(fmt(p.total),L('用时','TIME'))+info(Math.floor(p.score),L('得分','POINTS'))+info(Math.round(p.peak*3.6),'KM/H')+info(race?'+'+p.pen+' s':Math.round(p.d)+' m',race?L('罚时','PENALTY'):L('里程','RUN'))+'</div>')+ (win&&p.mission?'<div class="line"><b>'+objective(p.mission,en)+'</b><span>✓</span></div>':win?goals.map((s,i)=>'<div class="line"><span>'+s+'</span><b>'+(p.medals[i]?'✓':'—')+'</b></div>').join(''):'')+(page==='help'?go('返回','BACK'):page==='pause'?'':win&&p.mission?go('下一段','NEXT'):go('再次出发','RETRY'))+(guide?'':'<button class="back" data-id="menu">‹　'+L('返回峰顶','Summit')+'</button>')+'</div></div>'
 }
}
export function hud(p,ghost){
 const put=(key,v)=>{let a=id(key);if(a&&a.textContent!==String(v))a.textContent=v}
 put('timer',fmt(p.t+p.pen));put('speed',Math.round(p.v*3.6));put('score',Math.floor(p.score))
 put('air',p.fly?p.h.toFixed(1):Math.round(p.m.alt+p.m.ground(p.x,p.d)+p.h))
 id('tail').className=p.race&&p.gap<28?'danger':''
 id('tail').closest('.num').parentNode.className=p.race?'avalanche':''
 ui.style.setProperty('--hazard',Math.min(100,Math.max(9,(78-p.gap)*1.6))+'%')
 put('tail',Math.ceil(p.race?p.gap:p.m.len-p.d));put('stat',p.race?p.passed+' / '+p.m.gates.length:p.d|0)
 let station=p.m.stations?.[p.station]
 let g=station|| (p.race?p.m.gates[p.gate]:{x:p.m.center(p.d+51),d:p.m.len})
 if(!g)return
 let dx=g.x-p.x
 put('ahead',(Math.abs(dx)>3?(dx>0?'→　':'←　'):'')+(station?L('黄门','POST'):g.fork?L('金道','GOLD'):p.race?L('旗门','GATE'):L('终点','FINISH'))+'　'+Math.ceil(g.d-p.d)+' m')
 id('tip').style.left=Math.min(98,Math.max(2,50+dx*2.2))+'%'
 let sp=p.split&&p.t-p.split.t<2.8?p.split:null;id('delta').className='hint'+(sp?sp.dt<.05?' split up':' split':'')
 if(sp)put('delta',L('第 '+sp.k+' 段　','PART '+sp.k+'　')+faster(sp.dt))
 else put('delta',ghost?L('影子','GHOST')+'　'+(p.d>=ghost[1]?'+':'')+Math.round(p.d-ghost[1])+' m':p.pen?'+'+p.pen+' s':'')
 let task=p.mission,coach=''
 if(task){
  let txt=objective(task,en),value=progress(p).value
  if(task.training&&p.t<9)txt=tips[task.part][+en]
  else if(task.training&&task.part===0&&p.t<18)txt=L('上键加速，下键制动','Up to tuck, down to brake')
  else if(task.training&&task.part===0&&p.t<32)txt=L('跳起时同时按翻，转完一圈再落地','Jump and flip together. Finish the turn before landing.')
  else if(task.type===6&&p.t<7)txt=L('起跳同时按翻转，稳稳落地','Jump and flip together. Land upright.')
  else if(![0,3,7].includes(task.type))txt+='　·　'+value
  if(task.type===8&&station&&g.d-p.d<65)txt=p.v*3.6>=60?L('制动 ↓ 低于 60 km/h','BRAKE ↓ under 60 km/h'):L('保持低速通过','Coast through')
  if(task.type===12&&p.v*3.6>100)txt+=' ↓'
  if(task.type===11&&p.h<12)txt+=' · '+L('下键拉升','Hold down to lift')
  if(!task.training&&task.type<8&&(p.race||![0,5,10,11].includes(p.m.i))&&p.d>=p.m.zone&&p.d-p.m.zone<155)txt=chapters[p.m.i][+en]
  coach=(task.stage?days[task.stage][+en]:[p.m.cn,p.m.en][+en])+'　'+(task.part+1)+'/6　　'+txt
 }else if(p.daily)coach=L('今日挑战','DAILY')+'　'+p.daily
 else if(p.turn&&p.t<3.6)coach=turnLine(p.turn.mode)
 else if(p.turn&&p.notice>=0&&p.t<6.6)coach=rule(p.notice)
 else if(!p.turn&&p.notice>=0&&p.t<(p.m.sight?.kind==='train'&&!p.fly?2.3:p.notice===1?3:4.4))coach=rule(p.notice)
 else if(p.m.sight?.kind==='train'&&!p.fly&&p.d<118)coach=L('冲上跳台，从火车顶上飞过去','Hit the ramp and fly over the train')
 else if(p.m.i>=6&&p.t<6&&(p.race||p.m.i<10))coach=chapters[p.m.i][+en]
 else if(p.m.open)coach=lesson(p)
 put('coach',coach);id('coach').classList.toggle('big',!task&&!p.daily&&p.t<8&&!!p.m.i)
 put('got',p.got)
 let hands=id('hands'),show=U.runs<2&&p.t<7&&!(U.did?.left&&U.did?.right)
 if(show){U.did??={};if(p.lean<-.3)U.did.left=1;if(p.lean>.3)U.did.right=1}
 hands.className=show?'hands show':'hands'
 let b=id('burst')
 b.className='burst'+(p.m.open||p.grace||p.event==='train'||p.turn?' pop':'')+(['near','over','train','arch','star','bigstar','beat','first','fireball'].includes(p.event)?' warm':'')+((p.event==='bump'||p.event==='tumble')&&p.flash>0?' danger':'')+(p.gap<21||['miss','hurry','dark'].includes(p.event)&&p.flash>0?' danger':'')
 b.textContent=p.race&&p.gap<21?L('雪崩逼近','AVALANCHE'):p.low>.1?L('贴地　','SKIM　')+p.low.toFixed(1)+' s':p.flash>0?(messages()[p.event]||'')+(p.event==='arch'?'　'+p.seen+' / '+p.m.sight.marks.length:'')+(p.event==='star'?'　'+p.turn.n+' / '+p.turn.all+'　❄ +6':p.event==='beat'||p.event==='first'?'　'+(p.event==='beat'?L('还剩 ','')+p.turn.last.left.toFixed(1)+L(' 秒',' s left'):p.turn.last.left<.05?'':faster(-p.turn.last.left)):'')+(p.event==='hit'&&p.chain>=3?'　'+p.chain+L(' 连门',' IN A ROW'):''):''
 b.style.opacity=p.low>.1||p.gap<21?1:Math.min(1,Math.max(0,p.flash*3))
 id('bar').style.width=100*p.d/p.m.len+'%'
}

function hand(side){
 let l=side==='left'
 if(U.touch)return (l?'◀':'▶')+'<small>'+L('按住','HOLD')+'</small>'
 return '<b>'+(keys[l?'A':'D']||(l?'A':'D'))+'</b><small>'+L('或按住鼠标','OR HOLD MOUSE')+'</small>'
}
// 玄岩岭这一趟的目标、结果、下一趟换什么
function turnLine(k){
 return [L('这趟：穿过岩拱，把灯点亮','This run: ride through the arches and light them'),
  L('这趟：流星会落在雪道上，滑过去接住','This run: stars land on the slope. Ride over them'),
  L('这趟：拱灯会一道道灭，赶在灭之前穿过去','This run: arches go dark one by one. Beat the lamps'),
  L('这趟：和影子抢灯，你在前亮橙灯，它在前亮蓝灯','This run: race your ghost. Orange lamps if you lead, blue if it does')][k]
}
function turnDone(t){
 let s=[L('点亮岩拱 ','Arches lit '),L('接住流星 ','Stars caught '),L('灯灭前穿过 ','Arches beaten '),L('抢到岩拱 ','Arches won ')][t.mode]+t.n+' / '+t.all
 return s+(t.best&&t.n>t.best?L('　比以前多 ','　up by ')+(t.n-t.best):t.best>t.n?L('　最多 ','　best ')+t.best:'')
}
const turnNext=k=>L('下一趟换个玩法：','Next run: ')+[ '',L('接落在雪道上的流星','catch stars on the slope'),L('赶在拱灯熄灭前穿过去','beat the dying lamps'),L('和影子抢灯','race your ghost to each arch')][k]
const faster=dt=>Math.abs(dt)<.05?L('一样快','level'):(dt<0?L('快 ','')+(-dt).toFixed(1)+L(' 秒',' s faster'):L('慢 ','')+dt.toFixed(1)+L(' 秒',' s slower'))
// 差在哪一段、为什么
function verdict(p,win,newBest){
 let v=p.versus;if(!v||!p.race)return ''
 let w=v.segs.reduce((a,b)=>b.dt>a.dt?b:a),g=v.segs.reduce((a,b)=>b.dt<a.dt?b:a),n=s=>L('第 '+(s.k+1)+' 段','part '+(s.k+1))
 let why=w.miss>0?L('漏了 '+w.miss+' 道门',w.miss+(w.miss>1?' missed gates':' missed gate')):w.fall>0?L('摔了、撞了','you crashed there'):L('滑慢了','you were slower there')
 if(newBest)return L('快在'+n(g)+'，快了 '+Math.max(0,-g.dt).toFixed(1)+' 秒','You gained '+Math.max(0,-g.dt).toFixed(1)+' s in '+n(g))+(w.dt>.15?L('；'+n(w)+'还慢 '+w.dt.toFixed(1)+' 秒','. Still '+w.dt.toFixed(1)+' s slower in '+n(w)):'')
 if(win)return w.dt>.05?L('差在'+n(w)+'：'+why+'，多用 '+w.dt.toFixed(1)+' 秒','You lost '+w.dt.toFixed(1)+' s in '+n(w)+': '+why):''
 let base=v.full?L('最好那趟','your best run'):L('上一趟','your last run')
 if(v.sum<-.05)return L('到这儿比'+base+'还快 '+(-v.sum).toFixed(1)+' 秒',(-v.sum).toFixed(1)+' s ahead of '+base+' up to here')
 return w.dt>.05?L('到这儿比'+base+'慢 '+v.sum.toFixed(1)+' 秒，差在'+n(w)+'：'+why,v.sum.toFixed(1)+' s behind '+base+'. Lost in '+n(w)+': '+why):''
}
function parts(p){
 let v=p.versus;if(!v||!p.race)return ''
 let w=v.segs.reduce((a,b)=>b.dt>a.dt?b:a)
 return '<div class="segs">'+[0,1,2,3].map(k=>{let s=v.segs[k];return '<span class="'+(!s?'none':s.dt>.05?'slow':'fast')+(s&&s===w&&s.dt>.05?' worst':'')+'"><small>'+L('第 '+(k+1)+' 段','Part '+(k+1))+'</small><b>'+(s?(s.dt>.05?'+':s.dt<-.05?'−':'±')+Math.abs(s.dt).toFixed(1):'–')+'</b></span>'}).join('')+'<em>'+(v.full?L('和最好那趟比，秒','seconds vs best'):L('和上一趟比，秒','seconds vs last run'))+'</em></div>'
}
// 放宽到收紧,每一步开滑时说一句
function rule(n){
 return [L('头两趟放宽：撞了能爬起来','Two easy runs: crash and you get back up'),
  L('这趟还放宽，下趟开始收紧','Still an easy run. Stricter next time'),
  L('收紧一点：这趟只能摔一次','Stricter now: only one wipeout'),
  L('从这趟起一撞就结束，成绩进纪录','From now on a crash ends the run, and times count')][n]
}
// 只在需要的那一刻说一句
function lesson(p){
 if(p.flips||U.flips||p.race&&p.gap<21)return ''
 let r=p.m.ramps.find(r=>r.d>p.d-45)
 if(!r||p.d<120||p.d>1000)return ''
 if(p.h>.3||r.d-p.d<60&&r.d>p.d)return T(L('离地后按 '+keys.F+' 空翻','In the air, press '+keys.F+' to flip'),L('离地后上划，空翻','In the air, swipe up to flip'))
 return ''
}
function suit(o){
 let n=U.flakes||0,have=unlocked(n),k=kits[o.kit]||kits[0],next=kits[have]
 let dot='<span class="dots">'+kits.map((x,i)=>'<i style="background:'+css(x.jacket)+'" class="'+(i<have?i===o.kit?'me':'':'lock')+'"></i>').join('')+'</span>'
 return btn('kit',dot+(have>1?' ↻':''))+(next?'<small class="need">❄ '+n+' / '+next.need+'</small>':'')
}
const medal=n=>n?[L('铜牌','bronze'),L('银牌','silver'),L('金牌','gold')][n-1]:''
// 第一行永远是「差一点点」
function headline(p,win,record,newBest){
 let d=Math.floor(p.d),togo=Math.ceil(p.m.len-p.d),lines=[],gate='',next=p.tiers?.[p.medalBest]
 if(p.race&&next){let n=next-p.passed;gate=L('再过 '+n+' 个门拿到'+medal(p.medalBest+1),n+(n===1?' more gate':' more gates')+' for '+medal(p.medalBest+1))
  if(n>0)lines.push([n/6,gate])}
 if(win){
  let b=p.before
  if(!b)lines.push([0,p.warmed?L('第一个正式纪录','Your first ranked time'):L('第一次滑到山脚','First time down the mountain')])
  else if(newBest)lines.push([0,p.race?L((p.grace?'热身最佳':'新纪录')+'，快了 '+(b.total-p.total).toFixed(2)+' 秒',(p.grace?'Warm-up best by ':'New record by ')+(b.total-p.total).toFixed(2)+' s'):L((p.grace?'热身最佳':'新纪录')+'，多了 '+(Math.floor(p.score)-b.score)+' 分',(p.grace?'Warm-up best by ':'New record by ')+(Math.floor(p.score)-b.score)+' points')])
  else if(p.race&&p.total-b.total<.005)lines.push([0,L('和'+(p.grace?'热身最佳':'纪录')+'一样快',p.grace?'Level with your warm-up best':'Level with your record')])
  else lines.push(p.race?[(p.total-b.total)/6,L('差 '+(p.total-b.total).toFixed(2)+' 秒'+(p.grace?'追平热身最佳':'破纪录'),(p.total-b.total).toFixed(2)+(p.grace?' s off your warm-up best':' s off your record'))]:[.5,L('差 '+(b.score-Math.floor(p.score))+' 分'+(p.grace?'追平热身最佳':'破纪录'),(b.score-Math.floor(p.score))+(p.grace?' points off your warm-up best':' points off your record'))])
 }else if(p.newFar&&p.far)lines.push([0,L('比上次远了 '+(d-p.far)+' 米',(d-p.far)+' m farther than your best')])
 else if(p.far>d&&!p.before)lines.push([(p.far-d)/200,L('差 '+(p.far-d+1)+' 米破纪录',(p.far-d+1)+' m short of your best')])
 else lines.push([togo/300,togo<p.m.len*.35?L('离终点只差 '+togo+' 米','Only '+togo+' m from the finish'):L('这趟滑了 '+d+' 米',d+' m down the mountain')])
 lines.sort((a,b)=>a[0]-b[0]);return lines.map(x=>x[1])
}
function ending(p,o,page,record,newBest,{tag,name,goals}){
 let win=page==='win',[first,second]=headline(p,win,record,newBest),told=verdict(p,win,newBest),need=kits[p.kits||1],n=U.flakes||0
 let why=win?L('抵达山脚','FINISH'):messages()[page]
 let hint=({impact:T(L('按 S 拉起，留意前方凸坡。','Hold S to lift over rises.'),L('往下拖拉起，留意前方凸坡。','Drag down to lift over rises.')),slide:L('被雪崩追上了。连续穿门会越来越快。','The avalanche got you. Chain gates to go faster.'),fall:L('一离地就翻，给空翻留足时间。','Flip as soon as you leave the ground.'),out:L('跟着上方指针回到山脊。','Follow the pointer back to the ridge.'),crash:L('提前转弯，躲开树和石头。','Turn early to dodge trees and rocks.')})[page]||''
 if(p.daily&&win)second=L('今日最佳','Daily best')+' '+fmt(p.dailyBest||0)
 let left=p.left||1,later=left>1?L('再滑 '+(left-1)+' 趟开始记纪录',(left-1)+(left>2?' more easy runs':' more easy run')+', then records count'):L('下一趟开始记纪录','records count from the next run')
 let warm=p.grace?'<p class="warmup">'+(win?L('热身成绩已记下','Warm-up time saved'):L('热身趟，摔了不要紧','Warm-up run, no harm done'))+'　·　'+later+'</p>':''
 let peak=p.offer,r=peak===undefined?null:routes[peak],k=p.newKit?kits[p.newKit]:null
 let stars='<div class="stars">'+[1,2,3].map(i=>'<i class="m'+i+(p.medalBest>=i?' won':'')+(p.medalNew&&p.medal===i?' new':'')+'"></i>').join('')+'<span>'+L('穿门','GATES')+' '+p.passed+' / '+p.m.gates.length+'</span></div>'
 ui.innerHTML='<div class="sheet"><div class="panel end"><b class="why">'+name+'　·　'+why+'</b><h1>'+first+'</h1><p>'+(p.unsaved?L('存储已满，进度无法保留','Storage full, progress not saved'):told||second||hint)+'</p>'+(p.turn?'<p class="turned">'+turnDone(p.turn)+'</p>':'')+warm+
 go(win?'再滑一趟':'马上再来',win?'GO AGAIN':'TRY AGAIN')+
 (p.turn?'<p class="next">'+turnNext(p.nextTurn)+'</p>':'')+parts(p)+
 (k?'<button class="wear" data-id="wear"><i style="background:linear-gradient(90deg,'+css(k.jacket)+' 58%,'+css(k.pants)+' 58%)"></i><span>'+L('新雪服　','New suit　')+'<strong>'+(en?k.en:k.cn)+'</strong></span><em>'+L('换上再滑','Wear it')+' ❯</em></button>':'')+
 (p.race?stars:'')+
 '<div class="data">'+info(fmt(p.total),L('用时','TIME'))+info(Math.floor(p.score),L('得分','POINTS'))+info(Math.round(p.peak*3.6),'KM/H')+info('<span class="sf">❄</span>+'+p.got,need?n+' / '+need.need:L('全部解锁','ALL SUITS'))+'</div>'+
 (win?'<div class="goals">'+goals.map((s,i)=>'<span class="'+(p.medals[i]?'ok':'')+'">'+(p.medals[i]?'✓ ':'– ')+s+'</span>').join('')+'</div>':'')+
 '<button class="back" data-id="menu">‹　'+L('回标题','Title')+'</button></div>'+
 (r?'<button class="peak" data-id="nextpeak"><img src="peaks/'+peak+'.jpg" alt=""><span><small>'+L('去下一座山','NEXT MOUNTAIN')+'</small><strong>'+(en?r[1]:r[0])+'</strong><small>'+lure(peak,p.fly)+'</small></span><em>❯❯</em></button>':'')+'</div>'
}

// 去下一座山的卡片上写一句那儿有什么
function lure(i,fly){
 if(i===1)return fly?L('火车桥下穿过去','Fly under the rail bridge'):L('从火车顶上飞过去','Jump over a moving train')
 if(i===2)return L('每趟换一个玩法：点灯、接流星、抢灯','A new goal every run: arches, stars, lamps')
 return routes[i][2]+' M'
}
