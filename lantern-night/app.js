import {gear,links,nights,styles,gifts} from './data.js'
import {create,step,choose,quota,linked,clamp,sq,dt,parade} from './game.js'
import {renderer,scene} from './view.js'
import {volume,sound} from './sound.js'
const $=id=>document.getElementById(id),page=$('page'),hud=$('hud'),hint=$('hint'),ink=$('ink'),ctx=ink.getContext('2d'),cn=$('world')
const read=(id,f)=>JSON.parse(localStorage.getItem('wick4'+id)||'null')??f,write=(id,x)=>localStorage.setItem('wick4'+id,JSON.stringify(x))
let opt=read('cfg',{q:matchMedia('(pointer:coarse)').matches?0:1,vol:5,en:0,still:false,safe:false,big:false,slot:0,key:'Space'}),profile,s=create(),ui='home',back,menu=[],keys={},press=false,stick=null,axis=[0,0],padWas=[],held=false,last=0,carry=0,clock=0,frame=0,selected=0,style=0,gift=-1,mode=0,focus=-1,lock=0
const R=await renderer(cn),view=scene(R)
function resize(){ink.width=innerWidth;ink.height=innerHeight;view.resize(opt.q)}
onresize=resize;resize()
const tr=(zh,en)=>opt.en?en:zh,word=(a,i=0)=>a[i+opt.en],num=n=>String(n).padStart(2,'0'),time=t=>num(Math.floor(t/60))+':'+num(Math.floor(t%60)),pct=x=>Math.round(x*100)+'%'
const op=()=>opt.key==='Space'?tr('空格','Space'):opt.key.replace('Key','')
function load(){gift=-1;profile=read('p'+opt.slot,{wins:[],records:[],seen:[],pairs:[],kills:0,peak:0,plays:0,hard:0});selected=profile.wins.length%nights.length}
load()
function persist(){write('p'+opt.slot,profile)}
function save(){if(!s.over&&s.t>0)write('s'+opt.slot,s)}
function resume(){s=read('s'+opt.slot);s.boss=s.m.find(e=>e.boss&&e.hp>0)||null;play();if(s.choices.length)draft()}
function btn(text,fn,cls='',off=false,tip=''){
 let i=menu.push(fn)-1
 return '<button data-idx="'+i+'" class="'+cls+'" '+(off?'disabled':'')+(tip?' data-tip="'+tip+'"':'')+'>'+text+'</button>'
}
function reset(id){
 held=false;ui=id;menu=[];hint.textContent='';focus=-1;keys={};press=false;stick=null;hud.innerHTML='';ctx.clearRect(0,0,ink.width,ink.height)
 document.body.className=(['home','map','book','cfg','credit','archive'].includes(id)?'home ':'')+(opt.big?'large ':'')
 document.body.dataset.ui=id;document.documentElement.lang=opt.en?'en':'zh-CN'
}
function show(html,cls='panel'){page.innerHTML='<main class="'+cls+'">'+html+'</main>';page.scrollTop=0}
function act(i){if(performance.now()<lock)return;volume(opt.vol/10);menu[i]?.()}
document.addEventListener('click',e=>{let b=e.target.closest('button');if(b&&!b.disabled)act(+b.dataset.idx)})
document.addEventListener('pointerover',e=>{let a=e.target.closest('[data-tip]');hint.innerText=a?.dataset.tip||'';hint.style.left=Math.max(0,Math.min(innerWidth-hint.offsetWidth-10,e.clientX))+'px';hint.style.top=Math.max(5,e.clientY-hint.offsetHeight-14)+'px'})
function home(){
 reset('home');back=null
 let old=read('s'+opt.slot)
 show('<svg class="moth" viewBox="0 0 160 86" aria-hidden="true"><defs><g id="wing"><path fill="#bfe9df" d="M77 48 Q30 7 3 15 L21 38 48 42 61 53Z"/><path fill="#baccdf" d="M64 57 L14 41 39 62 48 60 30 76 55 69Z"/><path fill="#e5c0c7" d="M51 74 L76 54 67 74 61 84Z"/><path fill="#3f3939" d="M37 26l16 8-9 3z M20 24L49 42 33 36Z"/><path stroke="#f6efd8" fill="none" d="M78 40Q75 19 55 9"/></g></defs><use href="#wing"/><use href="#wing" transform="translate(160 0) scale(-1 1)"/><path fill="#e9dac5" d="M80 33l6 13-6 31-6-31z"/></svg><h1>'+tr('守灯人','Wickkeeper')+' <span class="stamp">'+tr('夜巡','夜')+'</span></h1>'+
 (old?btn(tr('续上灯火','Continue')+'  '+time(old.t),resume,'go'):'')+
 btn(tr('提灯入夜','Begin patrol'),map,old?'':'go')+btn(tr('夜巡簿','Journal'),()=>book(home))+btn(tr('灯匣与设置','Saves & settings'),()=>config(home))+btn(tr('制作者','Credits'),credits)+
 '<span class="foot">'+tr('第 '+(opt.slot+1)+' 册　　已送 '+profile.wins.length+' 夜','Slot '+(opt.slot+1)+'　 '+profile.wins.length+' nights')+'</span>','menu')
}
function credits(){reset('credit');back=home;show('<h2>'+tr('灯下留名','Credits')+'</h2><p>'+tr('守灯人　　纸城十夜\n游戏设计、纸扎造型、场景、音乐与程序　Codex\n字体　朱雀仿宋、霞鹜文楷\n三维引擎　Three.js','Wickkeeper\nDesign, art, sound and code by Codex\nType by Zhuque Fangsong & LXGW WenKai\nRendered with Three.js')+'</p>'+btn(tr('回去','Back'),home))}
const modes=[['夜巡','Patrol'],['魇夜','Nightmare'],['风烛','Thin wick'],['轮值','Daily']]
const innate=[['收线留下火圈','Cuts leave flame'],['收线冰封近敌，碎冰补甲','Cuts freeze nearby mobs. Shatter restores guard'],['暗行从线头打出影刃','Fire from the origin when closed'],['群体蚀毒','Poison packs'],['剪掉流矢可补甲','Cut missiles to gain guard'],['放香引走附近小怪','Lure away nearby mobs']]
function map(){
 reset('map');back=home
 let night=nights[selected],seed=Math.floor(Date.now()/86400000)
 show('<div class="row">'+nights.map((n,i)=>btn(num(i+1)+(profile.wins.includes(i)?' ✓':''),()=>{selected=i;map()},selected===i?'sel':'',i>profile.wins.length,word(n))).join('')+'</div><br><h2>'+word(night)+'</h2><h3>'+word(night,4)+'</h3><p>'+word(night,6)+'　 /　'+tr('大精怪　','Guardian　')+word(night,2)+'</p><div class="row">'+modes.map((m,i)=>btn(word(m),()=>{mode=i;if(i==3){style=seed%6;gift=-1};map()},mode==i?'sel':'')).join('')+'</div><p>'+[tr('每更四分半，依次收 3、4、5 印。十四分半破甲斩祟。','Collect 3, 4, 5 seals in successive 4½-minute watches. Guardian at 14:30.'),tr('受伤增五成，敌人更坚韧','Take 50% more damage against tougher foes'),tr('明灯基础油耗每秒 4.8，敌人更强','Base open drain 4.8 per second, stronger foes'),tr('今日固定种子与首器　','Fixed seed and starter　')+seed][mode]+'</p><div class="row">'+styles.map(([i],j)=>btn(word(gear[i]),()=>{style=j;map()},style===j?'sel':'',mode==3,word(gear[i],3))).join('')+'</div><p>'+word(gear[styles[style][0]])+'　'+word(innate[style])+'</p>'+(profile.wins.length&&mode!=3?btn(gift<0?tr('佩物　未戴','Equip keepsake'):word(gifts[gift])+'　'+word(gifts[gift],2),()=>{gift=gift==profile.wins.length-1?-1:gift+1;map()}):'')+'<nav>'+btn(tr('出发','Depart'),()=>start(selected,styles[style][0],mode==3?seed:Math.floor(Math.random()*1e9),mode),'go')+btn(tr('返回','Back'),home)+'<small>'+tr('新局覆盖本册断点','Replaces this slot’s checkpoint')+'</small></nav>')
}
function config(from){
 reset(from==home?'cfg':'adjust');back=from
 function change(k,v){opt[k]=v;write('cfg',opt);volume(opt.vol/10);resize();if(k=='slot')load();config(from)}
 show('<h2>'+tr('灯匣','Settings')+'</h2>'+(from===home?'<p>'+tr('存档册','Save slot')+'</p><div class="row">'+[0,1,2].map(i=>btn((i+1)+'　'+(read('p'+i)?.wins.length||0)+'/10',()=>change('slot',i),i===opt.slot?'sel':'')).join('')+'</div><br>':'')+
 '<div class="grid">'+btn(opt.en?'中文':'English',()=>change('en',1-opt.en))+btn(tr('画质 ','Quality ')+tr(['省电','标准','精细'][opt.q],['Low','Medium','High'][opt.q]),()=>change('q',(opt.q+1)%3))+btn(tr('音量 ','Volume ')+opt.vol,()=>change('vol',(opt.vol+1)%11))+
 [['big','放大字幕','Large captions'],['safe','色弱警圈','Alt. warning'],['still','减少晃动','Steady view']].map(([k,a,b])=>btn(tr(a,b)+' '+(opt[k]?'✓':'−'),()=>change(k,!opt[k]))).join('')+
 btn(tr('开合键 ','Lamp ')+op(),()=>{held=k=>change('key',k);$('remap').textContent=tr('按新键，方向键、选择键除外','Press a new unused key')})+'</div><p id="remap">'+tr('WASD / 方向键移动　鼠标拖动也可　Esc 暂停\n手柄左摇杆移动　A 开合或确定　B 返回　Start 暂停','WASD / arrows or drag to move, Esc to pause\nStick to move, A to toggle / accept, B back, Start pause')+'</p>'+btn(tr('返回','Back'),from))
}
function achievements(){
 return [...nights.map((n,i)=>[word(n),profile.wins.includes(i)]),...styles.map(([i])=>[word(gear[i])+tr('过夜',' clear'),profile.records.some(r=>r.starter===i)]),...[50,150,500].map(v=>[v+tr(' 连斩',' combo'),profile.peak>=v]),...[1000,10000,50000].map(v=>[tr('斩纸 ','Cuts ')+v,profile.kills>=v]),...[1,6,12,18].map(v=>[v+tr(' 合成',' fusions'),profile.pairs.length>=v]),[tr('齐器','All relics'),profile.seen.length===24],[tr('魇夜破晓','Survive nightmare'),profile.hard>0]]
}
function book(from,tab=0){
 reset(from===home?'book':'notes');back=from
 let entries=tab==0?links.map(([a,b],i)=>[word(links[i],2)+'　'+word(gear[a])+' × '+word(gear[b])+'　'+word(links[i],4),profile.pairs.includes(i)]):tab==1?gear.map((a,i)=>[word(a)+'　'+word(a,3),profile.seen.includes(i)]):achievements()
 show('<div class="row">'+[tr('合成','Fusion'),tr('法器','Relics'),tr('成就','Honours')].map((v,i)=>btn(v,()=>book(from,i),tab==i?'sel':'')).join('')+'　'+entries.filter(x=>x[1]).length+' / '+entries.length+'</div><div class="list">'+entries.map(([a,b])=>'<div>'+(b?'◆　':'◇　')+a+'</div>').join('')+'</div>'+btn(tr('回去','Back'),from))
}
function start(n,i,seed,m,h=m==3?-1:gift){s=create(n,i,seed,m,h);write('s'+opt.slot,s);profile.plays++;persist();play()}
function play(){
 reset('play');page.innerHTML='';back=pause
 let act=btn('',()=>{press=true}),pa=btn('Ⅱ',pause)
 hud.innerHTML='<div class="vitals"><div>♥<meter id="life" max="100"></meter><span id="hp"></span></div><div>◇<meter id="guard" class="guard" max="40"></meter></div><div>☼<meter id="oil" class="oil" max="100"></meter></div></div><div class="time" id="timer"></div><div class="stats">'+pa+'<br><span id="score"></span></div><div class="notice" id="msg"></div><div class="boss" id="boss"></div><div class="belt" id="bag"></div><div class="action" id="switch">'+act+'</div><div class="lesson" id="task"></div>'
 $('bag').innerHTML='<span>'+tr('阶 ','Lv ')+s.lv+'<meter class="xp" id="xp" max="1"></meter></span>'+s.bag.map(i=>btn((opt.en?gear[i][1]:gear[i][2])+' '+s.G[i],pause,'',false,word(gear[i])+'　'+word(gear[i],3))).join('')
 update()
}
function pause(){save();reset('pause');back=play
 show('<h2>'+word(nights[s.n])+'　'+time(s.t)+'</h2><p>'+lesson(true)+'</p><p>'+word(gear[s.starter])+'　'+word(innate[styles.findIndex(x=>x[0]===s.starter)]||innate[0])+'</p><div class="row">'+s.oaths.map(i=>word(vows[i])).join('　')+s.bag.map(i=>'<span>'+word(gear[i])+' '+s.G[i]+'</span>').join('')+'</div><p>'+links.filter((_,i)=>linked(s,i)).map(l=>word(l,2)).join('　')+'</p><nav>'+btn(tr('继续','Return'),play,'go')+btn(tr('夜巡簿','Journal'),()=>book(pause))+btn(tr('设置','Settings'),()=>config(pause))+btn(tr('存好回城','Save & quit'),home)+'</nav>')}
const vows=[
 ['长练','Ribbon','线斩加宽 2.8','Add 2.8 to cut width'],
 ['燎原','Scorch','收线留下四秒火墙','Cuts leave four seconds of fire'],
 ['饮露','Dew','每十五连斩回两血','Heal two every 15 in a chain'],
 ['翻腕','Quick draw','复明后 0.32 秒可合灯','Close again after 0.32s'],
 ['傀儡','Puppet','线头留三秒诱饵','Leave a three-second lure at origin'],
 ['硬骨','Grit','受击保护延至 1.16 秒','1.16s protection after hits'],
 ['返箭','Parry','剪掉的流矢反炸敌阵','Severed missiles explode'],
 ['封雪','Winter','收线冰封身边小怪','Freeze nearby mobs on cut'],
 ['割命','Blood','生命高于 25，收线耗三血大爆','Above 25 HP, pay 3 HP for a blast on cut']]
function draft(){
 reset('pick');back=null;lock=performance.now()+160
 let more=[[tr('药汤','Broth'),tr('回复 20 生命','Recover 20 HP')],[tr('磨刃','Hone'),tr('基础伤害加 6%','+6% base damage')],[tr('护纸','Guard'),tr('恢复 25 护甲','Restore 25 guard')]]
 function take(i){choose(s,i);if(i===3){draft();return}logItems();save();play()}
 if(s.fate){show('<h2>'+tr('换更立誓','Swear a vow')+'</h2><p>'+tr('本夜不可改选','Bound until dawn')+'</p><div class="draft">'+vows.slice(3*s.stage,3*s.stage+3).map((a,i)=>btn('<b>'+(i+1)+'　'+word(a)+'</b><p>'+word(a,2)+'</p>',()=>take(i))).join('')+'</div>','');return}
 show('<h2>'+tr('添一件灯器','Take a relic')+'　<small>'+s.lv+' → '+(s.lv+1)+'</small></h2><div class="draft">'+s.choices.map((g,i)=>{
 if(g<0)return btn((i+1)+'　'+more[-g-1].join('<br>'),()=>take(i))
 let a=gear[g],pairs=links.filter(([x,y])=>x==g||y==g).sort((a,b)=>+(s.G[b[0]+b[1]-g]>0)-+(s.G[a[0]+a[1]-g]>0))
 return btn('<span class="sigil" style="color:#'+a[5].toString(16).padStart(6,'0')+'">'+(opt.en?i+1:a[2])+'</span><b>'+word(a)+' '+(s.G[g]+1)+'</b><p>'+word(a,3)+'</p>'+pairs.slice(0,2).map(l=>'<small>'+(s.G[l[0]+l[1]-g]?'◆ ':'+ '+word(gear[l[0]+l[1]-g])+'　')+word(l,2)+'　'+word(l,4)+'</small>').join(''),()=>take(i))
 }).join('')+'</div><div class="row">'+btn(tr('换一批 ','Redraw ')+s.reroll,()=>take(3),'',!s.reroll)+s.bag.map(i=>word(gear[i])+s.G[i]).join('　')+'</div>','')
}
function logItems(){
 s.bag.forEach(i=>{if(!profile.seen.includes(i))profile.seen.push(i)})
 links.forEach((_,i)=>{if(linked(s,i)&&!profile.pairs.includes(i))profile.pairs.push(i)});persist()
}
const reasons={home:['棺灯已灭，先拦截红色盗灯者','Vigil lost. Intercept red thieves'],beat:['错过鼓点，拍点前后半秒开灯','Missed beat. Open within half a second'],spotted:['笼前露了行踪，合灯潜行','Spotted. Sneak closed'],echo:['幽影夺走青灯','Echo stole the seal'],wick:['灯油耗尽，合灯回油','Out of oil. Close to refill'],boss:['撞上大精怪，收线破甲','Guardian strike. Cut through its shield'],crush:['被纸兽围住，暗行穿阵','Surrounded. Slip through in darkness'],shot:['流矢伤身，收线可清弹','Shot. Cut to clear shots'],fire:['陷入火阵，留意红色预警','Caught in a hazard. Watch warnings'],debt:['更鼓响时差事未完','Watch quota missed'],dawn:['天明时大精怪仍在','Guardian survived until dawn'],win:['这一夜，灯还亮着','The wick survives']}
function finish(){
 write('s'+opt.slot,null);profile.kills+=s.kills;profile.peak=Math.max(profile.peak,s.best);logItems()
 if(s.win){if(!profile.wins.includes(s.n))profile.wins.push(s.n);profile.records.push({n:s.n,starter:s.starter,t:s.t,mode:s.mode});if(s.mode==1)profile.hard++}
 persist();reset('end');back=home
 show('<h2>'+word(reasons[s.over])+'</h2><h3>'+time(s.t)+'　'+s.kills+tr(' 斩　',' cut　')+s.best+tr(' 连　',' chain　')+s.total+tr(' 印',' seals')+'</h3><p>'+links.filter((_,i)=>linked(s,i)).map(a=>word(a,2)).join('　')+'</p>'+(s.win?'<h3>'+tr('夜礼　','Keepsake　')+word(gifts[s.n])+'　'+word(gifts[s.n],2)+'</h3>':'')+(s.win&&s.n==9?'<p>'+tr('娘吹熄最后一盏灯。桥那头，纸城的窗一扇扇亮了起来。这回换她提灯，送我回家。','Mother snuffs the wick. Across the bridge each window lights up. This time she carries the lantern home.')+'</p>':'')+'<nav>'+(s.win&&s.n<nights.length-1?btn(tr('下一夜','Next night'),()=>{selected=s.n+1;map()},'go'):'')+btn(tr('原局重试','Retry seed'),()=>start(s.n,s.starter,s.init,s.mode,s.gift),'go')+btn(tr('选夜','Nights'),map)+btn(tr('回城','Home'),home)+'</nav>')
}
const messages={revive:['炉灰续命','Ash saves you'],mask1:['冲阵面　剪断面甲，阻止夺油','Ram mask · cut plates before it steals oil'],mask2:['雨箭面　穿线挡箭，剪碎面甲','Arrow mask · cut through missiles and plates'],mask3:['遁形面　追剪瞬移的面甲','Veil mask · cut the blinking plates'],unmask:['破面　增伤并补满护甲','Unmasked · power and full guard'],escape:['面客遁走　损失 18 灯油','Mask escaped with 18 oil'],twin:['双灯齐剪　增伤并多得一印','Twin cut · extra seal and power'],short:['线太短，先走两步','Move farther before opening'],seal:['收印　护甲恢复','Seal taken · guard restored'],slain:['祟已除　守至十五分','Hold until 15:00'],elite:['六臂客携药与换签而来','Six Arms carries a heal & redraw'],parade:['百鬼过街　开灯剪阵','Procession! Cut a path'],change:['更鼓响　地势已变','New watch, new rules'],altar:['朱印　亮取药，暗增伤引精英','Red seal · open to heal, closed for power + elite'],rest:['药汤　补油疗伤','Restored oil and health'],deal:['换命　增伤并惊醒六臂客','More power, Six Arms approaches'],final:['差事已清　守住最后的街','Keep the street until the guardian comes'],boss:['收线穿过头目　破甲五秒','Cut through the guardian to break armour for 5s']}
function lesson(all=false){
 let t=s.t
 if(s.boss)return word(messages.boss)
 if(t>=810)return t<870?tr('十四分半　大精怪现身','Guardian at 14:30'):word(messages.slain)
 if(!s.n&&!all){
 if(t<6&&sq(s.p,{x:0,z:0})<2)return tr('方向键或拖动走位　法器自动攻击','Move with arrows or drag · Auto attack')
 if(!s.cut)return s.dark?tr('拉出金线穿过青灯，再按一次开灯','Stretch the line across cyan, then open'):tr(op()+' 或点右下合灯　暗行回油','Close with '+op()+' or tap below to refill')
 if(t<40&&!s.target)return tr('明灯有护甲也更招怪　暗行更快，四秒自动开灯','Open draws foes and shields you. Close for speed, up to 4s')
 if(t>40&&t<55)return tr('走近灯花升阶　配对的法器自动合成','Collect sparks · matched relics fuse automatically')
 if(t>90&&t<102)return tr('收线清弹　避开火阵','Cut through shots · avoid warning zones')
 if(t>180&&t<193)return tr('更鼓响前攒够印，额外的印能补甲','Meet quota before the bell · extra seals refill guard')
 }
 if(s.n===6&&t<810&&!all)return tr('棺灯 ','Vigil ')+Math.ceil(s.home)+'　'+(s.target?word(nights[6],6)+' '+Math.floor(s.hold)+'/'+(7+s.stage*2):tr('守住中央，拦截红色盗灯者','Defend centre against red thieves'))+(s.stage?tr('　出圈损灯','　Stay inside'):'')
 if(!s.target&&!all)return tr('下一印　','Next seal　')+Math.ceil(s.wait-s.t)
 let a=word(nights[s.n],6)
 if(s.n==3)return a+'　'+s.bell.toFixed(1)+'s'
 if(s.n==1||s.n==2||s.n==7){let m=s.stage,d=[0,3+m,.85+m*.32+Math.floor(t/90)%3*.12,0,0,0,0,1.5+m*.46][s.n];return a+'　'+pct(s.hold/d)}
 if(s.n==4&&s.carry)return tr('已取火　勿合灯，送往中央','Carry home · keep lamp open')
 if(s.n==5)return a+'　'+Math.hypot(s.v.x,s.v.z).toFixed(1)+' / '+(4.2+s.stage*.45).toFixed(2)
 if(s.n==7)return a
 return !s.n&&s.cut>0?tr('剪青灯收印　同剪金灯多一印','Cut cyan · include gold for a bonus seal'):word(nights[s.n],6)
}
function update(){
 document.body.classList.toggle('dark',s.dark)
 $('hp').textContent=Math.ceil(s.hp);$('life').value=s.hp;$('oil').value=s.oil;$('guard').value=s.ward;$('xp').value=s.xp/s.req
 $('timer').innerHTML='<b>'+word(nights[s.n])+'　'+time(s.t)+'</b><br>'+(s.t<810?tr('印 ','Seals ')+s.count+'/'+quota(s)+'　'+time(270*(s.stage+1)-s.t):'')
 $('score').innerHTML=s.kills+tr(' 斩',' cuts')+'<br><small>'+(s.combo>2?s.combo+tr(' 连',' chain'):'')+'</small>'
 $('msg').style.display=s.msgT>s.t?'block':'none';$('msg').textContent=s.msg?word(messages[s.msg]):''
 $('boss').innerHTML=s.boss?word(nights[s.n],2)+(s.boss.shield?' ◇':' ✧')+'<meter max="1" value="'+s.boss.hp/s.boss.max+'"></meter>':''
 $('switch').firstChild.textContent=s.dark?tr('开灯 ','Open ')+Math.max(0,Math.ceil(4-s.t+s.hide)):tr('合灯 ','Close ')+op()
 $('task').textContent=lesson()
}
function mark(p,text,col){
 let [u,v]=view.screen(p,2.6),w=innerWidth,h=innerHeight,x=clamp(u,52,w-52),y=clamp(v,h*.24,h*.76)
 ctx.save();ctx.translate(x,y);ctx.fillStyle=col;ctx.shadowColor='#090e16';ctx.shadowBlur=5;ctx.font='bold '+(w<660?15:21)+'px kai';ctx.textAlign='center';ctx.fillText(text,0,0)
 ctx.rotate(Math.atan2(v-y||1,u-x));ctx.beginPath();ctx.moveTo(27,0);ctx.lineTo(15,-6);ctx.lineTo(15,6);ctx.fill();ctx.restore()
}
function paint(){
 ctx.clearRect(0,0,ink.width,ink.height)
 let mask=s.m.find(e=>e.crest&&e.plates)
 if(mask)mark(mask,'◇'.repeat(mask.plates)+' '+Math.ceil(mask.end-s.t),'#ffa287')
 if(s.twin)mark(s.twin,tr('双','Twin'),'#ffe4a0');if(s.target)mark(s.target,tr('印','Seal'),'#9cffee')
 if(s.altar)mark(s.altar,tr('契','Pact'),'#ff906d')
 if(s.boss&&sq(s.p,s.boss)>70)mark(s.boss,tr('祟','Foe'),'#ff877e')
 ctx.font='18px kai';ctx.textAlign='center'
 for(let f of s.fx)if(f.label){let k=(s.t-f.t)/f.d,[x,y]=view.screen(f,1.73+1.71*k);ctx.fillStyle=f.label<0?'#ff9180':'#fff4cb';ctx.fillText(f.label,x,y)}
 if(stick){ctx.strokeStyle='#fff8';ctx.lineWidth=2;for(let [x,y,r] of [[stick.x,stick.y,48],[stick.x+stick.u*42,stick.y+stick.v*42,19]]){ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke()}}
}
function moveMenu(delta){let list=[...page.querySelectorAll('button:not(:disabled)')];if(!list.length)return;focus=(focus+delta+list.length)%list.length;list[focus].focus()}
function enter(){let b=page.querySelector('button:focus')||page.querySelector('button:not(:disabled)');if(b)act(+b.dataset.idx)}
onkeydown=e=>{
 let k=e.code
 if(held){if(!/^(Arrow|Digit|Key[WASD]|Enter|Escape|Tab)/.test(k)){let fn=held;held=false;fn(k)}else if(k==='Escape'){held=false;back?.()}return}
 if(e.repeat&&k!=='ArrowDown'&&k!=='ArrowUp')return
 keys[k]=true
 if(k=='Escape'){back?.();return}
 if(ui=='play'){if(k==opt.key&&!e.repeat){press=true;e.preventDefault()}return}
 if(ui=='pick'&&/^Digit[123]$/.test(k))act(+k.at(-1)-1)
 if(k.startsWith('Arrow')){e.preventDefault();moveMenu(k=='ArrowDown'||k=='ArrowRight'?1:-1)}
 if(k=='Enter'||k=='Space'){e.preventDefault();if(!e.repeat)enter()}
}
onkeyup=e=>{keys[e.code]=false}
cn.onpointerdown=e=>{if(ui!='play')return;cn.setPointerCapture(e.pointerId);stick={x:e.clientX,y:e.clientY,id:e.pointerId,u:0,v:0}}
cn.onpointermove=e=>{if(stick?.id!==e.pointerId)return;let x=e.clientX-stick.x,y=e.clientY-stick.y,d=Math.max(42,Math.hypot(x,y));stick.u=x/d;stick.v=y/d}
cn.onlostpointercapture=()=>stick=null
function pad(){
 let g=navigator.getGamepads?.()[0];if(!g){axis=[0,0];return}
 let down=i=>g.buttons[i]?.pressed,gate=i=>down(i)&&!padWas[i],x=g.axes[0],z=g.axes[1]
 axis=[Math.abs(x)>.2?x:0,Math.abs(z)>.2?z:0]
 if(ui==='play'){if(gate(0))press=true;if(gate(9))pause()}
 else if(gate(1)||gate(9))back?.()
 else if(gate(0))enter()
 else if(gate(12)||gate(14)||gate(13)||gate(15)||(!padWas[32]&&Math.hypot(x,z)>.65))moveMenu(gate(12)||gate(14)||x+z<-.5?-1:1)
 padWas=g.buttons.map(b=>b.pressed);padWas[32]=Math.hypot(x,z)>.58
}
function control(){
 let down=(a,b)=>+(keys[a]||keys[b]||false)
 let u={x:down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+axis[0]+(stick?.u||0),z:down('KeyS','ArrowDown')-down('KeyW','ArrowUp')+axis[1]+(stick?.v||0),toggle:press};press=false;return u
}
function tick(u){
 step(s,u)
 if(s.over)finish()
 else if(s.choices.length)draft()
 else if(s.k%300===0)save()
}
function draw(){
 let title=document.body.classList.contains('home')
 if(title)demo.n=ui==='map'?selected:0
 view.render(title?demo:s,clock,title,opt)
 if(ui==='play'){paint();if(frame%4==0)update()}
 if(title||ui==='play')sound(s,title,clock)
}
let demo=create(),auto=false
function loop(ms){
 requestAnimationFrame(loop)
 if(auto)return
 let diff=Math.min(.18,(ms-last)*.001);last=ms;clock+=diff;frame++
 pad()
 if(ui==='play'){carry+=diff;while(carry>=dt&&ui==='play'){tick(control());carry-=dt}}else carry=0
 draw()
}
onpagehide=()=>{if(ui==='play'||ui==='pick')save()}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&ui==='play')pause()})
home();requestAnimationFrame(loop)
if(location.search.includes('qa'))window.lab={get s(){return s},get ui(){return ui},get opt(){return opt},get profile(){return profile},get menu(){return menu},resume,save,lesson,achievements,credits,start,play,home,finish,pause,map,config,book,draft,view,control,draw,update,step,tick,choose,parade,act,stop(b=true){auto=b},render(t){clock=t;frame=0;draw()},replace(a){s=a;play()}}
