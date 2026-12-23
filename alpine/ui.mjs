import {objective,progress,tips,tokens,days,chapters} from './tour.mjs'
export const ui=document.getElementById('ui')
let en=false, keys={}
function withKeys(text){
 return text.replace(/SPACE|Space|空格|\b[ADWSF]\b/g,token=>keys[token]||token)
}
const L=(a,b)=>en?b:a
const btn=(id,v,on=false)=>'<button data-id="'+id+'" class="'+(on?'on':'')+'">'+v+'</button>'
const go=(a,b)=>'<button data-id="start" class="go">'+L(a,b)+'<i>ENTER　 ❯❯</i></button>'
const logo='<div class="logo"><svg viewBox="0 0 55 30"><path fill="white" d="M0 28 19 0 25 9 21 15 19 11 8 28ZM12 28 31 0 50 28H41L31 11 20 28ZM25 28 31 19 37 28Z"/></svg> RIDGELINE</div>'
const row=(a,b,pair)=>'<div class="line"><div class="label">'+L(a,b)+'</div><div class="pair">'+pair+'</div></div>'
const info=(a,b)=>'<div><div class="num">'+a+'</div><small>'+b+'</small></div>'
const id=x=>document.getElementById(x)
const fmt=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0')
function messages(){return {
 sample:L('任务完成度 +1','CHECK +1'),empty:L('错过站点','MISSED STOP'),incomplete:L('任务未完成','GOAL MISSED'),hit:L('穿门','GATE')+'　+150',miss:L('漏门','MISSED')+'　+3 s',jump:withKeys(L('腾空　F 空翻','AIR   F / FLIP')),flip:L('空翻','FLIP')+'　+500',land:L('落地','LANDED'),
 win:L('抵达山脚','FINISH'),pause:L('暂停','PAUSED'),slide:L('被雪崩吞没','BURIED'),fall:L('落地失衡','HARD LANDING'),out:L('偏离山脊','OFF COURSE'),crash:L('撞上障碍','COLLISION'),impact:L('触地坠落','IMPACT'),help:L('下降指南','FIELD GUIDE')
}}
export function paint(p,o,page,record,newBest){
 en=o.en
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
 row('天象','Sky',btn('time',[L('晨曦','Dawn'),L('白昼','Noon'),L('月夜','Moon')][o.time]+' ↻')+btn('storm',(o.storm?L('风雪','Snow'):L('晴朗','Clear'))+' ↻'))+
 '<div class="launch">'+go(o.expert?'专家出发':'出发',o.expert?'EXPERT':'DROP IN')+'<button data-id="journey">'+L('远征','Tour')+' <small>'+o.steps+(o.steps>=72?'/504':'/72')+'</small></button></div>'+'</div></div><div class="foot"><span>'+(record?L('个人最佳','BEST')+'　'+(race?fmt(record.total):record.score+' PT')+'　/　'+(o.noGhost?L('影子已关闭','GHOST OFF'):L('影子已就绪','GHOST READY')):L('完成首次下降，留下你的影子','Finish a descent to record your ghost'))+'</span><span><b>'+withKeys('A D')+'</b>'+L('转向','Turn')+'　　 <b>'+withKeys('W S')+'</b>'+L(fly?'俯冲 / 拉起':'加速 / 制动',fly?'Dive / Lift':'Tuck / Brake')+(fly?'':'　　 <b>'+withKeys('SPACE')+'</b>'+L('跳跃','Jump')+'　　 <b>'+withKeys('F')+'</b>'+L('空翻','Flip'))+'</span></div></div>'
 }else if(page==='run'){
 ui.innerHTML='<div class="race"><div class="top"><div class="data">'+info('<span id="timer"></span>',name+'　/　'+mode)+info('<span id="stat"></span>',race?L('穿门','GATES'):L('里程 M','RUN M'))+'</div><div class="data">'+info('<span id="score"></span>',L('得分','POINTS'))+'<button class="pause" data-id="pause">Ⅱ</button></div></div><div class="guide"><div class="gate" id="ahead"></div><div class="meter"><div class="tip" id="tip"></div></div><div class="hint" id="delta"></div></div><div class="coach" id="coach"></div><div class="burst" id="burst"></div><div class="bottom"><div class="speed"><span class="num" id="speed"></span><span class="unit">KM/H<br>'+kit+'</span></div><div class="data">'+info('<span id="air"></span>',fly?L('离地 M','AGL M'):L('海拔 M','ALT M'))+info('<span id="tail"></span>',race?L('⚠ 雪崩距离 M','⚠ AVALANCHE M'):L('剩余 M','TO GO M'))+'</div></div><div class="pad"><div>'+btn('left','◀')+btn('right','▶')+'</div><div>'+btn('down','▼')+btn('up','▲')+(fly?'':btn('jump',L('跳','J'))+btn('flip',L('翻','F')))+'</div></div><div class="progress"><div id="bar"></div></div></div>'
 }else{
 let guide=page==='help'||page==='pause',win=page==='win'
 let tips=L('A / D 或 ← →　左右压弯　　 W / S　加减速\n空格起跳，在起跳时按 F 完成空翻，落地加速。\n翼装用 W 俯冲，S 拉起。离地 5 米内持续得分。\n穿过两旗之间，翼装低于 19 米（白渊远征后段低于 13 米）。漏门加 3 秒。\n竞速时别让雪崩追上。自由模式不设门限。\nC 回望　G 影子　H 仪表　R 重试　Esc 暂停\n触屏用左右键转向，▲ ▼ 控制速度或高度。','A / D or ← → to turn. W / S to tuck or brake.\nSpace to jump. Press F at takeoff for a flip.\nW to dive, S to lift. Fly under 5 m for points.\nPass between flags below 19 m (late Abyss tour gates <13 m). Misses add 3 s.\nOutrun the avalanche. Free mode has no gates.\nC rear　 G ghost　 H HUD　 R retry　 Esc pause\nTouch ◀ ▶ to steer and ▲ ▼ for speed or altitude.')
 let hint=({incomplete:p.mission?objective(p.mission,en)+'　 /　'+L('本次','This run')+' '+progress(p).value:'',impact:L('按 S 拉起，留意前方凸坡。','Hold S to lift over rises.'),slide:L('用 W 加速，连续穿门能保持速度。','Tuck with W and chain gates to build speed.'),fall:L('起跳时就按 F，给空翻留足时间。','Press F earlier to complete the flip.'),out:L('跟随上方指针回到山脊。','Follow the pointer to the ridge.'),crash:L('提前切弯，避开树木和岩石。','Turn early to dodge trees and rocks.')})[page]||''
 let result=p.mission?L('远征进度已保存','Tour progress saved'):p.daily?L('今日最佳','Daily best')+' '+fmt(p.dailyBest||0):newBest?L('个人新纪录　 /　 影子已保存','NEW BEST　 /　 GHOST SAVED'):L('完成下降','LINE COMPLETE')
 if(p.unsaved)result=L('存储已满，进度无法保留','Storage full, progress not saved')
 if(p.mission?.part===5&&win)result+='　'+tokens[p.mission.stage][+en]+L('章',' pin')
 if(p.trophies?.length)result+='　★ '+p.trophies.join(' · ')
 tips=withKeys(tips);hint=withKeys(hint)
 if(p.mission&&page==='pause')tips=objective(p.mission,en)+'　/　'+progress(p).value+'\n'+tips
 ui.innerHTML='<div class="sheet"><div class="panel"><b>'+tag+'　 /　 '+name+'　　 '+kit+'　 ·　 '+mode+'</b><h1>'+messages()[page]+'</h1>'+(guide?'<p>'+tips+'</p>':'<p>'+(win?result:hint)+'</p><div class="data">'+info(fmt(p.total),L('用时','TIME'))+info(Math.floor(p.score),L('得分','POINTS'))+info(Math.round(p.peak*3.6),'KM/H')+info(race?'+'+p.pen+' s':Math.round(p.d)+' m',race?L('罚时','PENALTY'):L('里程','RUN'))+'</div>')+ (win&&p.mission?'<div class="line"><b>'+objective(p.mission,en)+'</b><span>✓</span></div>':win?goals.map((s,i)=>'<div class="line"><span>'+s+'</span><b>'+(p.medals[i]?'✓':'—')+'</b></div>').join(''):'')+(page==='help'?go('返回','BACK'):page==='pause'?go('继续','RESUME'):win&&p.mission?go('下一段','NEXT'):go('再次出发','RETRY'))+(page==='help'?'':'<button class="back" data-id="menu">‹　'+L('返回峰顶','Summit')+'</button>')+'</div></div>'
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
 put('delta',ghost?L('影子','GHOST')+'　'+(p.d>=ghost[1]?'+':'')+Math.round(p.d-ghost[1])+' m':p.pen?'+'+p.pen+' s':'')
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
 else if(p.m.i>=6&&p.t<6&&(p.race||p.m.i<10))coach=chapters[p.m.i][+en]
 put('coach',coach)
 let b=id('burst')
 b.className='burst'+(p.gap<21||p.event==='miss'&&p.flash>0?' danger':'')
 b.textContent=p.race&&p.gap<21?L('雪崩逼近','AVALANCHE'):p.low>.1?L('贴地　','SKIM　')+p.low.toFixed(1)+' s':p.flash>0?messages()[p.event]+(p.event==='hit'&&p.chain>=3?'　'+p.chain+L(' 连门',' IN A ROW'):''):''
 b.style.opacity=p.low>.1||p.gap<21?1:Math.min(1,Math.max(0,p.flash*3))
 id('bar').style.width=100*p.d/p.m.len+'%'
}
