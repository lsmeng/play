import {risk} from './front.js'
import {radio} from './rescue.js'
import {start,step,act,forecast,quota,mission,limit,dist,clamp,active,cost,tug,crossFeed,sprintIssue,shutTemp,affected,hasLoop,note} from './sim.js'
import {sensors,names,stories,task,special} from './site.js'
import {makeView} from './view.js'
import {audio,cue,music,arrivals} from './audio.js'
import {cold} from './open.js'
const $=s=>document.querySelector(s),param=new URLSearchParams(location.search),small=()=>innerWidth<740||innerHeight<510
const read=(k,d)=>JSON.parse(window.__saveStore.getItem('rp-'+k)||'null')??d,write=(k,d)=>window.__saveStore.setItem('rp-'+k,JSON.stringify(d))
let opt=read('opt',{quality:small()?0:1,en:+!!window.startEnglish,volume:46,still:0,access:0,size:0,keys:['w','s','a','d','r',' ','q','e']}),meta=read('meta',{wins:{},badges:[],slot:1}),muted=param.has('mute')
const main=$('main'),hud=$('#hud'),layer=$('#layer'),pen=layer.getContext('2d'),tip=$('aside'),view=await makeView($('#world'),opt),cam=view.cam
let s=start(),page='home',mode='title',tool=0,focus=null,first=-1,rate=1,slot=meta.slot,level=0,diff=0,keys={},pointer={},buttons=[],busy=false,acc=0,then=0,now=0,guide=true,caption=0,listen=-1,vis=true,drag=null,selected=0,over=null,logs=null
const TOUCH=matchMedia('(pointer:coarse)').matches
let t=(a,b)=>opt.en?b:a,tr=x=>x?.split('|')[+opt.en]||'',num=n=>Math.round(n),pad=i=>String(i).padStart(2,'0'),timer=v=>pad(Math.floor(Math.ceil(Math.max(0,v))/60))+':'+pad(Math.ceil(Math.max(0,v))%60)
let namesK=['着陆舱|Pod','冰井|Well','电解器|O₂ plant','光伏翼|Solar','电池|Cell','掩体|Shield','热机|RTG','救生舱|Refuge','旁路|Pipe','车|Rover','抢装|Rush','应急|Reserve','调度|Supply','视角|View']
let explain=['点设备看压力，点接头查温度、隔离和抢修。|Select units for pressure and joints for heat, isolation and repair.','点冰脉菱标抽水。耗电 4 kW|Tap ice to pump water. Uses 4 kW','用水造氧，压力沿管传递。耗电 5 kW|Converts water to oxygen. Draws 5 kW','随光照发电，峰值 22 kW|Up to 22 kW in daylight','多存 730 单位电量，撑过沙墙|Store 730 more charge for storms','粒子事件中保护队员。耗电 3 kW|Protects crew from radiation. Draws 3 kW','同位素热源，供电 7 kW，给管束伴热|Isotope heat, 7 kW and warmer pipes','','先后点两座未直连的设备，花3件|Pick two separate units to link. Costs 3','点地驾驶'+(TOUCH?'':'或用方向键')+'，靠站充电|'+(TOUCH?'Tap ground to drive':'Click to drive or use arrows')+'. Recharge at pod','消耗14压、145电和16水，装载+27。冷却56秒|Trade 14 pressure, 145 charge and 16 water for 27 load. Cooldown 56s','释放备用氧与电力|Release reserve oxygen and charge','为下一次补给选择载荷|Choose the next payload','切换近景与俯视流量图|Toggle close-up and overhead flow map']
const paths=['','M5 29L20 3 35 29ZM8 24H32M20 3V29M15 12H25M14 17H26M12 22H28','M5 9Q12 1 19 9V28H5ZM22 9Q29 1 36 9V28H22ZM5 14H19M23 14H36M12 6V2H29V6','M7 5H39L33 21H1ZM20 21V28M11 28H29M4 13H36M17 5L11 21M28 5L22 21','M4 7H36V29H4ZM11 7V3H16V7M24 7V3H29V7M9 17H17M13 13V21M24 17H31','M2 28V20A18 17 0 0 1 38 20V28ZM2 20H38M16 28V21H24V28M20 3V16','M9 27V9H31V27ZM6 14H34M6 19H34M6 24H34M15 8V2M24 8V2','','M4 8H27V24H36M4 15H20V31H36M10 5V18M17 21H30','M3 22V11H28L37 20V23H34M9 10V6H24V10M11 24a4 4 0 1 1-8 0 4 4 0 1 1 8 0M33 24a4 4 0 1 1-8 0 4 4 0 1 1 8 0M11 24H25','M4 19V28H36V19M20 22V2M10 12L20 2 30 12','M15 3H25V11H34V21H25V29H15V21H6V11H15Z','M3 14A17 12 0 0 1 37 14ZM3 14L16 24M37 14L24 24M13 23H27V30H13ZM13 14L20 23 27 14','M3 16Q20 -6 37 16Q20 38 3 16ZM26 16a6 6 0 1 1-12 0 6 6 0 1 1 12 0']
const perk=['扩容电池 +460|Battery +460','高效电解 +48%|Oxygen +48%','绝热管套 +15°C|Thermal liner +15°C','耗氧降低 22%|Use 22% less oxygen','越野传动 +38%|Rover speed +38%','装载速度 +20%|Loading speed +20%','远程抢修半价|Half-price remote repairs','井泵 1.45 水/秒|Pump 1.45 water/s','应急瓶 +2|Reserve +2']
const modes=['值守|Watch','严酷|Harsh','限材|Lean','无尽|Endless']
const btn=(id,text,cls='',title='')=>'<button data-do="'+id+'" class="'+cls+'" data-tip="'+title+'">'+text+'</button>'
const B=(id,x,y,c)=>btn(id,t(x,y),c),prime=(id,x,y)=>B(id,x,y,'prime'),field=(a,b)=>'<div class=row><span>'+a+'</span>'+b+'</div>'
const back=()=>B('back','返回','Back'),homeBtn=()=>B('home','主菜单','Title'),wrap=x=>'<nav>'+x+'</nav>'
const earn=i=>{if(!meta.badges.includes(i)){meta.badges.push(i);write('meta',meta);caption=now+3;selected=i}}
const badges=['初次施工|First build','闭环|Closed loop','火星车手|Driver','冰下水|Ice water','合成氧|New air','现场抢修|Mechanic','赶上投送|Catch','临时隔离|Isolation','充满电池|Full charge','紧急救生|Reserve','抢先发货|Rush load','行驶千米|One kilometre','调度员|Dispatcher','强化改造|Retrofit','严酷胜利|Hard win','限材胜利|Lean win','无尽第四幕|Endless IV','完整远征|Expedition',...names]
function save(){if(mode!='title'&&mode!='open'&&!s.end)write('slot'+slot,{s,rate,mode})}
function apply(){
 write('opt',opt);document.documentElement.style.setProperty('--scale',opt.size?1.14:1)
 document.documentElement.style.setProperty('--a',opt.access?'#fff46e':'#9be8df')
 document.documentElement.style.setProperty('--red',opt.access?'#b0ddff':'#ff9a82')
 document.documentElement.lang=opt.en?'en':'zh'
}
function cameraFactor(){return Math.min(1,innerWidth/innerHeight)}
function reset(){radioOpen=showFlow=false;mode='base';tool=0;focus=null;first=-1;rate=1;logs=null;acc=0;guide=true;vis=true;Object.assign(cam,{x:0,z:0,lift:0+1.37,range:innerWidth<700?Math.min(118,47/cameraFactor()):47,yaw:.39,pitch:.65,orbit:0});view.render(s,mode,now,true)}
function begin(l=level,m=diff,seed){s=start(l,m,seed??(m==3?17+Math.floor(Math.random()*321):17));reset();menu('');save()}
function resume(i){let p=read('slot'+i);if(!p)return;slot=i;meta.slot=i;write('meta',meta);s=p.s;reset();mode=p.mode;rate=p.rate;menu(s.choice?'perk':'')}
const routeGoals=['闭环隔离|Bypass a rupture','穿门接力|Convoy relay','走时定位|Arrival times','追光蓄能|Track the sun','封井迁建|Cap a bore','盲搜信标|Find a beacon','极夜加注|Polar fuelling','辐射转运|Evacuate crew','过顶通联|Orbital uplink','分气稳压|Split the flow','避让滑坡|Dodge a slide','分级升空|Launch stages']
function profile(i){
 let shape=['0,5 18,7 26,4 32,21 36,23 38,33 60,31 72,17 76,5 99,8','0,24 13,17 31,25 52,20 65,14 76,18 93,20 99,17','0,10 12,6 28,14 34,38 39,12 52,11 58,29 62,14 80,13 99,21','0,34 16,28 30,24 55,11 61,12 69,7 86,13 99,16','0,18 17,16 27,23 34,31 43,27 58,17 76,22 89,18 99,21','0,5 12,12 21,25 34,32 66,29 81,20 94,8 99,12','0,13 8,13 11,19 26,20 29,27 49,28 57,18 81,18 83,11 99,11','0,36 33,26 49,16 62,6 80,6 95,16 99,16','0,21 19,25 28,28 57,29 76,19 83,7 91,9 99,6','0,9 19,14 23,26 33,23 38,32 56,31 76,16 89,15 99,7','0,38 16,20 25,23 46,6 54,8 63,19 76,13 90,26 99,21','0,11 15,33 31,29 56,7 70,18 78,29 89,34 99,20'][i]
 return '<svg class=profile viewBox="0 0 100 46" aria-hidden="true"><polygon points="0,46 '+shape+' 100,46" fill="currentColor" opacity=".13"/><polyline fill="none" stroke="currentColor" stroke-width="2" points="'+shape+'"/><path d="M0 44H100M2 37V44M25 40V44M50 37V44M75 40V44M98 37V44" stroke="currentColor"/></svg>'
}
function atlas(){
 let total=names.filter((_,i)=>meta.wins[i+'-0']).length
 return '<div class=atlasTitle>'+t('值守完成 ','Cleared ')+total+'/12　　'+t('◆ 依次标记值守、严酷、限材','◆ marks Watch, Harsh and Lean in order')+'</div><div class="grid atlas">'+names.map((n,i)=>btn('level'+i,profile(i)+'<strong>'+pad(i+1)+'　'+tr(n)+'</strong><small>'+tr(routeGoals[i])+'</small><small>'+[0,1,2].map(m=>meta.wins[i+'-'+m]?'◆':'◇').join(' ')+(meta.saved?.[i]?'　✚ '+meta.saved[i]:'')+'</small>')).join('')+'</div>'+wrap(homeBtn())
}

// Loss: how close it was. Win: what the next site asks for.
function ending(){
 if(s.end>0)return s.l<11?'<p><b>'+t('下一站　','Next　')+tr(names[s.l+1])+'</b>　'+tr(routeGoals[s.l+1])+'</p>':''
 const left=Math.max(1,Math.ceil(quota(s)-s.work)),part=(s.stage*100+Math.min(99,Math.floor(s.work/quota(s)*100)))/3
 return '<p><b>'+(s.mode==3?t('撑到第 '+(s.stage+1)+' 幕','You reached shift '+(s.stage+1)):t('第 '+(s.stage+1)+' 幕，全程走了 '+Math.floor(part)+'%','Shift '+(s.stage+1)+' of 3, '+Math.floor(part)+'% of the way'))+'</b>　'+(s.work>=quota(s)?t('货已装满，只差现场任务','Cargo was full. Only the field task was left'):t('这一幕还差 '+left+' 货','This shift was '+left+' cargo short'))+'</p>'
}
const keyLabel=i=>opt.keys[i]===' '?t('空格','Space'):opt.keys[i].toUpperCase()
const driveKeys=()=>[0,2,1,3].map(keyLabel).join('')
function menu(k){
 page=k;tip.textContent='';main.hidden=!k;hud.hidden=!!k;keys={};drag=null;listen=-1
 if(!k){paint();return}
 let title='',out='',wide=false,home=k=='home'
 let slotText=i=>{let p=read('slot'+i)?.s;return p?tr(names[p.l])+'　'+timer(p.t):t('空','Empty')}
 if(home){
 mode='title';s=start();let save=read('slot'+slot)
 out='<svg class=sig viewBox="0 0 310 39"><g fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="18" cy="19" r="15"/><path d="M0 21L9 21 13 18 16 25 19 9 22 21H36M45 19H108L110 16 113 25 117 8 119 33 122 12 125 25 128 16 131 21 137 18 143 20H170L174 15 178 28 182 3 186 31 189 11 193 26 196 17 199 22 202 18 208 20H302"/></g></svg><h1 class="'+(opt.en?'en':'')+'">'+t('余压','Residual')+'</h1>'
 let a=t('进入着陆舱','Land at the rift')
 out+=wrap((save?btn('resume'+slot,t('继续','Resume')+'　'+timer(save.s.t)+'<span>↗</span>'):btn('intro',a+'<span>↗</span>'))+B('map','远征选站','Expedition')+B('slots','值守记录','Saves')+btn('badges',t('勋章','Badges')+'<span>'+meta.badges.length+'/30</span>')+B('options','控制与设置','Controls')+B('credits','制作名单','Credits'))+'<div class=coord>'+t('水手峡谷　 一号着陆点','MARINER RIFT　 LANDING 01')+'<br>14° S　 59° W</div>'
 }else if(k=='map'){
 wide=true;title=t('十二座站','Twelve outposts')
 out=atlas()
 }else if(k=='brief'||k=='intro'){
 if(k=='intro'){level=0;diff=0}let available=diff===2?start(level,2).mat:0;title=pad(level+1)+'　'+tr(names[level])
 out='<h3>'+tr(stories[level])+'</h3><p>'+t('维持接通的冰井与电解器、供电、水量>1 和 ≥62 kPa 舱压来装载。每幕还要完成一项现场任务。','Load with a powered well and electrolyser, water >1 and ≥62 kPa. Each shift also has a field objective.')+'</p>'+wrap(modes.map((x,i)=>btn('diff'+i,tr(x),i==diff?'active':'')).join(''))+'<p>'+[t('三幕，正常储备','Three shifts, standard supply'),t('预警更密，耗氧增加','More disasters and higher oxygen use'),t('预建后可用'+available+'件，补给减量','After setup: '+available+' parts, leaner drops'),t('持续值守，随机冰脉','New ice fields, no final shift')][diff]+'</p>'+field(t('写入','Write to'),btn('cycle','#'+slot+'　'+slotText(slot)+' ↻'))+wrap(prime('start',read('slot'+slot)?'覆盖并出发':'出发',read('slot'+slot)?'Overwrite & land':'Land')+B('map','换站','Sites')+homeBtn())
 }else if(k=='slots'){
 title=t('值守记录','Saves')
 out=[1,2,3].map(i=>field('#'+i+'　'+slotText(i),(mode!='title'?B('save'+i,'写入','Save'):'')+(read('slot'+i)?B('resume'+i,'读取','Load'):''))).join('')+wrap(back())
 }else if(k=='pause'){
 title=t('暂停值守','Paused')
 out=tr(names[s.l])+'　'+timer(s.t)+'　#'+slot+wrap(prime('return','继续','Return')+B('hold','停表操作','Plan on hold')+B('slots','存档','Save')+B('help','操作手册','Manual')+B('options','设置','Options')+B('retry','重试','Restart')+homeBtn())
 }else if(k=='options'){
 title=t('设置','Settings')
 let o=(id,a,b,value)=>field(t(a,b),btn(id,value+'　↻'))
 out=o('en','语言','Language',t('简体中文','English'))+o('quality','画质','Graphics',opt.quality?t('高','High'):t('节能','Low'))+o('size','字幕字号','Text',opt.size?'114%':'100%')+o('access','色弱辅助','Colour assist',opt.access?'ON':'OFF')+o('still','减少晃动','Reduce motion',opt.still?'ON':'OFF')+field(t('音量','Volume'),'<input type=range aria-label="Volume" value="'+opt.volume+'">')+wrap((TOUCH?'':B('keys','键位','Keys'))+back())
 }else if(k=='keys'){
 title=t('点选后按键','Choose and press a key')
 out=opt.keys.map((x,i)=>field(t(['前进','倒车','左转','右转','驾驶','暂停','左旋','右旋'][i],['Forward','Reverse','Left','Right','Rover','Pause','Orbit L','Orbit R'][i]),btn('key'+i,x==' '?'SPACE':x.toUpperCase()))).join('')+wrap(B('options','返回','Back'))
 }else if(k=='help'){
 title=t('随舱手册','Field manual')
 out=t('点工具再点地面，自动接最近节点，半径61米内施工。受力管先搭旁路，临近冲击再关，久关会失温。负温先加固再通气，加固本身挡不住寒潮和地震冲击。点击管束看流量和温度，故障时派车到8米内免费修。舱压低于48会伤人。电量见底停机，不能伴热会冻裂。接热机御寒、建电池扛风暴、建掩体挡辐射。任务完成后用旁路直连冰井与电解器，可用直送取代增压，每秒多装6（改装前），消耗28 kW、1.8水/秒及全网0.54压/秒。','Build within 61 m. Units connect to the nearest port. Bypass, then shut just before impact. Shut pipes cool. Wrap subzero ones to reopen. Wrapping alone cannot stop frost or quake impacts. Tap joints for flow and heat. Repair within 8 m of rover for free. Below 48 kPa the crew suffers. No power freezes pipes. Direct well–O₂ pipe unlocks express after task. Replaces boost. Base +6/s costs 28 kW, 1.8 water/s and 0.54 air/s. RTG heats, cells store electricity, shields stop radiation.')+'<p>'+(TOUCH?t('点顶部倍速循环切换1、2、6、半速，新警报取消加速。单指拖动环视，双指缩放和平移。点「车」驾车，再点地面开过去。点补给标自动前往。','Speed cycles 1, 2, 6 and half. Alerts end fast forward. Drag to orbit, two fingers to zoom and pan. Tap Rover, then tap the ground to drive. Tap cargo marker for autopilot.'):t('点顶部倍速循环切换1、2、6、半速，新警报取消加速。拖动环视，滚轮缩放，右拖平移。'+keyLabel(4)+' 驾车，点地或 '+driveKeys()+'。点补给标自动前往。1–6 施工，'+keyLabel(5)+' 暂停。手柄左摇杆移动，右摇杆转向，A 确认，B 取消，肩键选施工工具，Y 驾车，开始暂停。','Speed cycles 1, 2, 6 and half. Alerts end fast forward. Drag to orbit, scroll to zoom, right drag to pan. '+keyLabel(4)+' drives, click ground or '+driveKeys()+'. Tap cargo marker for autopilot. 1–6 build. '+keyLabel(5)+' pauses. Pad sticks move and orbit, A confirms, B cancels, bumpers select build tools, Y drives, Start pauses.'))+'</p>'+wrap(back())
 }else if(k=='badges'){
 wide=true;title=t('勋章','Badges')+'　'+meta.badges.length+'/30'
 out='<div class=grid>'+badges.map((x,i)=>'<div class=mini>'+(meta.badges.includes(i)?'<b>◆　'+tr(x)+'</b>':'◇　'+tr(x))+'</div>').join('')+'</div>'+wrap(back())
 }else if(k=='credits'){
 title=t('制作名单','Credits')
 out=t('余压　火星站远征<br>设计、程序、美术与合成音乐　Codex<br>渲染　Three.js<br>地表与材料　ambientCG、Poly Haven<br><br>地点和工程参数为游戏化简。','Residual　Mars expedition<br>Design, code, art & music　Codex<br>Rendering　Three.js<br>Surfaces　ambientCG & Poly Haven<br><br>Locations and engineering parameters are simplified.')+wrap(homeBtn())
 }else if(k=='perk'){
 title=t('交班改装','Shift retrofit')
 out=(s.tugShift===s.stage-1?t('快船已交接 · 已加8件。','Tug docked · 8 parts added. '):'')+t('装载完成，选一项带入下一幕。另有7件可用。','Load secure. Keep one retrofit and 7 more parts.')+wrap(s.choice.map((x,i)=>btn('perk'+i,tr(perk[x])+(s.bonus.includes(x)&&x!==8?t('（已有，不叠加）',' (owned, no stacking)'):''))).join(''))
 }else if(k=='end'){
 title=s.end>0?(s.l==11?t('地面仍在呼吸','Still breathing'):t('交付完成','Cargo away')):t('值守中断','Station lost')
 out=tr(names[s.l])+'　'+timer(s.t)+'　'+t('快船 ','Tugs ')+(s.tugCount||0)+'　'+t('抢修','Repairs')+' '+s.repairs+'　'+s.km.toFixed(2)+' km　'+t('救援 ','Rescues ')+(s.saved||0)+(s.mode===3?'':'/3')+'<p>'+(s.end>0?s.l==11?t('最后一级划过盖尔的晨光。轨道上传来回音，下一艘船已经转向。地面的灯还亮着。','The last stage arcs across Gale. A second ship changes course. The lights below are still on.'):tr(stories[s.l+1]):tr(['失压。补断管，接电解器，及时开应急瓶。|Pressure loss. Repair, make oxygen or use a reserve.','断电。提前接入电池和热机。|Power loss. Add batteries and an RTG.','辐射。接入掩体。|Radiation. Connect shelter.','现场事故。检查本关任务。|Field accident. Check the site objective.','错过窗口。满足现场条件并保持生产。|Missed window. Finish field tasks and sustain production.'][s.reason]))+'</p>'+ending()+wrap((s.end>0&&s.l<11?prime('next','接着去下一站','On to the next site'):'')+(s.end<0?prime('retry','马上再来','Go again'):B('retry','再打一次','Replay'))+homeBtn())
 }
 main.className=home?'home':'';main.innerHTML='<article class="'+(wide?'wide':'')+'">'+(title?'<h2>'+title+'</h2>':'')+out+'</article>';main.scrollTop=0
}
function put(id,html){let el=$(id);if(el._html!==html&&!el.contains(dragBtn)){let old=[...el.querySelectorAll('button')];el.innerHTML=html;el._html=html
 for(let b of el.querySelectorAll('button')){let keep=old.find(x=>x.dataset.do==b.dataset.do&&x.outerHTML==b.outerHTML);if(keep)b.replaceWith(keep)}}}
function send(k,...p){
 const patch=k==='fix'&&s.pipes[p[0]]?.broken&&dist(s.pipes[p[0]],s.car)<8
 let ok=act(s,k,...p);if(ok&&k==='fire'){focus=null;first=-1}if(k=='listen'&&ok)arrivals(s.stage%3==2&&!s.synced?s.wave.slice(0,2):s.wave)
 if(ok){let a={build:0,link:1,fix:5,valve:7,reserve:9,ship:10,drop:12,perk:13}[k];if(a!=null&&(k!='link'||hasLoop(s))&&(k!='fix'||patch)&&(k!='valve'||s.pipes[p[0]].closed))earn(a)}
 if(ok&&['scrap','link','fix','perk'].includes(k))focus=null
 return ok
}
let radioOpen=false,showFlow=false,dragBtn=null
// First visit: straight into a live emergency, menus afterwards.
const opened=()=>{meta.opened=1;write('meta',meta)}
const co=cold({view,t:(a,b)=>t(a,b),still:()=>opt.still,done(){opened();level=diff=0;mode='base';begin(0,0);s.lite=1;save()},skip(){opened();menu('home')}})
function openCold(beat=0){page='open';mode='open';main.hidden=hud.hidden=true;s=co.run(beat);view.render(s,'base',now,true);co.draw()}
function choose(k){
 focus=null;first=-1;tool=0
 if(k==9){mode=mode=='car'?'base':'car';cam.orbit=0;if(mode==='car')earn(2)}
 else if(k==10)send('ship')
 else if(k==11)send('reserve')
 else if(k==12)focus=['cargo']
 else if(k==13){if(mode=='car'){cam.orbit=0;mode='base'}else{showFlow=!showFlow;cam.range=(showFlow?64:37)/Math.max(.48,cameraFactor());cam.pitch=showFlow?1.19:.39}cam.x=cam.z=0}
 else{mode='base';tool=k}
}
function action(id){
 tip.textContent='';audio(muted?0:opt.volume)
 if(page=='open'){
 if(id=='cen'){opt.en=1-opt.en;apply();document.title=opt.en?'Residual':'余压 / Residual';openCold(co.o.beat)}
 else{const again=co.act(id);if(again)s=again}
 return
 }
 cue('tap')
 let x=id.match(/^([^0-9]+)(\d+)?$/),k=x?.[1],i=Number(x?.[2])
 if(['en','size','access','still','quality'].includes(k)){opt[k]=1-opt[k];apply();view.resize();menu(page)}
 else if(k=='key'){listen=i;$('[data-do="'+id+'"]').textContent='…'}
 else if(k=='back')menu(mode=='title'?'home':'pause')
 else if(k=='save'||k=='cycle'){slot=k=='cycle'?slot%3+1:i;meta.slot=slot;write('meta',meta);if(k=='save')save();menu(page)}
 else if(k=='resume')resume(i)
 else if(k=='next')begin(s.l+1,s.mode)
 else if(k=='level'){level=i;menu('brief')}
 else if(k=='diff'){diff=i;menu('brief')}
 else if(k=='start')begin()
 else if(k=='manual')menu('help')
 else if(k=='home'){save();menu('home')}
 else if(k=='hold'){rate=rate===0&&!page?1:0;acc=0;menu('');paint()}
 else if(k=='return'){if(rate===0)rate=1;menu('')}
 else if(k=='retry')begin(s.l,s.mode,s.seed)
 else if(k=='perk'){send(k,i);menu('');save()}
 else if(['pause','slots','intro','map','options','badges','credits','keys','help'].includes(k))menu(k)
 else if(!page){
 if(k=='radio')radioOpen=!radioOpen
 else if(k=='evac'){if(mode!='car')choose(9);send(k);radioOpen=false}
 else if(k=='tool')choose(i)
 else if(k=='close'){focus=null;tool=0}
 else if(k=='speed')rate=!rate?1:rate==1?2:rate==2?6:rate==6?.5:1
 else if(k=='pick'){
 focus=['pipe',i];mode='base';tool=0;first=-1
 let p=s.pipes[i]
 if(p)Object.assign(cam,{x:p.x,z:p.z,range:small()?44:35,pitch:.85})
 }
 else if(k=='drop'){send(k,i);focus=null}
 else if(k=='ride'){let o=i==6?sensors[2]:i==5?s.coring:i==4?s.fork:i==1?s.drop:i==2?s.target:i==3?s.pipes[focus[1]]:s.nodes[0];if(o){let keep=i==3?focus:null;if(mode!='car')choose(9);focus=keep;send('go',o.x,o.z)}}
 else if(k=='tips')guide=!guide
 else if(id=='spot'){const n=lite(),q=n&&spotFor(n);if(q){if(n===8)send('link',...pairUp());else if(n===9||n===12){s.sprang=1;send('sprint')}else if(n>9)send('valve',litePipe);else send('build',n,q.x,q.z)}}
 else if(k=='spot'){mode='base';let o=s.nodes[i];if(o){cam.x=o.x;cam.z=o.z;cam.range=31;focus=['node',i]}}
 else send(k,i)
 paint()
 }
}
function diagnosis(){
 let offline=s.nodes.some(n=>!n.live&&!n.dead&&n.on),h=s.nodes[0],fault=s.pipes.findIndex(p=>p.broken&&!p.closed)
 if(fault>=0)return t('泄漏　','Breach　')+'#'+(fault+1)
 if(!s.power&&s.tick)return t('断电，管温下降','No power. Lines cooling.')
 if(h.p<48)return t('失压，先释放应急瓶','Low pressure. Use reserve.')
 if(s.rad>0&&!active(s,5).length)return t('受辐射，接入掩体','Radiation. Link shield.')
 if(!active(s,1).length)return t('等冰井','Need well')
 if(!active(s,2).length)return t('等电解器','Need O₂')
 if(s.water<=1)return t('水量需超过1','Need water >1')
 if(h.p<62)return t('等待复压','Repressurising')
 if(offline)return t('设备离网','Disconnected')
 return ''
}
function ticker(){
 let n=s.nodes[0],bad=diagnosis(),f=s.pipes.filter(p=>!p.closed).sort((a,b)=>a.temp-b.temp)[0],cold=f?.temp??15
 let k=clamp(s.work/quota(s),0,1),frozen=cold<4,low=n.p<62
 let h=s.history||[]
 let path=(i,scale,base)=>h.map((p,j)=>(j?'L':'M')+(120-h.length+j)*2+' '+clamp(29-(p[i]-base)*scale,1,30).toFixed(1)).join(' ')
 let lines='<svg viewBox="0 0 240 32" preserveAspectRatio="none"><path stroke="#f0dcd058" d="M0 10H240M0 21H240M0 31H240"/><path d="'+path(0,.32,22)+'" stroke="var(--a)"/><path d="'+path(1,.73,-10)+'" stroke="#e9d9c0" stroke-dasharray="3 2"/></svg>'
 let temp=f?'<span class="'+(frozen?'warn':'')+'">'+t('最低管温 ','Min ')+num(cold)+'°C</span>':''
 let urgent=s.net<0?Math.ceil(s.charge/(-s.net)):Infinity
 return '<div class=tele>'+lines+'<div><b class="'+(low?'warn':'')+'">'+n.p.toFixed(1)+' kPa</b>　'+temp+'</div></div><div class=track><i style="width:'+k*100+'%"></i></div><div class=diag>'+(bad||(s.work>=quota(s)?t('已装满','Full'):t('持续装载','Loading')))+'　'+Math.floor(s.work)+' / '+quota(s)+(urgent<140?'　<span class=warn>'+t('耗尽 ','Dry ')+urgent+'s</span>':'')+'</div>'
}
// People arriving from the opening build their first four units with one tap
// each, on a marked spot, before the full console appears. Costs are unchanged.
const order=[1,3,2,6]
const pairUp=()=>[1,2].map(k=>s.nodes.findIndex(n=>n.k===k))
const pairLinked=()=>{const [a,b]=pairUp();return s.pipes.some(e=>e.a===a&&e.b===b||e.a===b&&e.b===a)}
// 1,3,2,6 build · 8 spare pipe · 9 express · 10 shut · 11 reopen · 12 ease off · -1 nothing to tap
let litePipe=0
function lite(){
 if(!s.lite)return 0
 if(s.l||s.stage||s.end||s.t>=72||s.pipes.some(e=>e.broken&&e.closed)){s.lite=0;return 0}
 litePipe=s.pipes.findIndex(e=>(e.failAt||e.broken)&&!e.closed);if(litePipe>=0)return 10
 litePipe=s.pipes.findIndex(e=>e.closed&&!e.failAt);if(litePipe>=0)return 11
 const next=order.find(k=>!s.nodes.some(n=>n.k===k));if(next)return next
 if(!pairLinked())return 8
 if(s.fast&&s.water<13)return 12
 return !s.fast&&!s.sprang&&!sprintIssue(s)?9:-1
}
function liteText(k){
 if(k===10&&s.pipes[litePipe].broken)return t('漏气了!点一下关阀','It\u2019s leaking. Tap to shut the valve')
 if(k===-1)return s.pipes.some(e=>e.closed)?t('关住了,等冰化开','Shut in time. Let it thaw'):s.fast?t('货涨得快,水也掉得快','Loading fast, and burning through water'):t('货装满就发车','The ship leaves when it\u2019s full')
 return t(...liteLine[k])
}
function spotFor(k){
 if(k<0)return null
 if(k===10||k===11)return s.pipes[litePipe]
 if(k===8||k===9||k===12){const [a,b]=pairUp().map(i=>s.nodes[i]);return dist(a,b)<=35?{x:(a.x+b.x)/2,z:(a.z+b.z)/2}:null}
 if(k===1)return s.ice.filter(o=>!o.gone).sort((a,b)=>dist(a,s.nodes[0])-dist(b,s.nodes[0]))[0]
 const [r,f]={3:[13,-4],2:[-13,8],6:[0,-14]}[k]
 for(let i=0;i<40;i++){
 const a=Math.atan2(f,r)+(i%2?1:-1)*Math.ceil(i/2)*.17,l=Math.hypot(r,f)+(i>20?3:0),u=Math.cos(a)*l,v=Math.sin(a)*l,q={x:Math.round(u*.925+v*.38),z:Math.round(-u*.38+v*.925)}
 if(s.nodes.every(n=>dist(n,q)>9)&&s.ice.slice(0,4).every(n=>dist(n,q)>8))return q
 }
}
const spot=document.createElement('button');spot.className='pin hint';spot.id='spot';spot.dataset.do='spot';spot.hidden=true
spot.innerHTML='<span></span><i></i>'+co.hand;hud.append(spot)
// While the hold fills, drift down towards the station until the player takes the camera.
let liteCam=null,liteFast=false,spotKind=0
function glide(k){
 if(!k||opt.still){liteCam=null;return}
 if(!liteCam||liteCam.s!==s)liteCam={s,range:cam.range,at:now,free:false}
 if(liteCam.free||k>0&&k<9)return
 const f=.012;cam.pitch+=(.4-cam.pitch)*f;cam.range+=(liteCam.range*(innerWidth<innerHeight?.98:.74)-cam.range)*f;cam.yaw+=(.39+.3-cam.yaw)*f*.5
}
function placeSpot(){
 const k=page||mode=='car'?0:lite(),q=k&&(k>8||s.mat>=(cost[k]||3))?spotFor(k):null
 hud.classList.toggle('lite',!!k);glide(k)
 // Nothing to decide: run at the game's own double speed, back to normal for the next tap.
 if(k===-1&&rate===1){rate=2;liteFast=true}else if(liteFast&&k!==-1){if(rate===2)rate=1;liteFast=false}
 spot.hidden=!q;if(!q)return
 if(spotKind!==k){spotKind=k;spot.querySelector('i').innerHTML=k<10?'<svg viewBox="0 0 40 32" fill="none" stroke="currentColor" stroke-width="2.4"><path d="'+paths[k===9?10:k]+'"/></svg>':''}
 const [x,y,ok]=view.project(q,.6);spot.hidden=!ok;spot.setAttribute('aria-label',tr(namesK[k])||liteText(k));spot.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)'
}
function suggest(){
 if(!guide||tool||mode=='car')return
 let has=k=>s.nodes.some(n=>n.k==k&&n.on&&!n.dead)
 if(s.pipes.some(e=>e.broken&&!e.closed))return
 for(let i of [1,3,2,6,...(!s.l&&!s.stage&&!hasLoop(s)?[8]:[]),4,5])if(!has(i)&&s.mat>=(cost[i]||3))return i
 if(s.stage>(s.exports||0)&&!s.cool&&s.healthy&&s.charge>=146&&s.water>=17&&s.nodes[0].p>=78)return 10
}
function gridAlarm(){
 let f=forecast(s)
 if(s.tick&&!s.power)return t('断电！停表，停增压、直送或非必要设备，保伴热。','Blackout! Hold time. Cut boost, express or idle units to save heat.')
 if(s.net<0&&s.charge/(-s.net)<28)return t('电量告急，约','Grid fails in ')+Math.ceil(-s.charge/s.net)+t(' 秒耗尽。停泵或用应急。','s. Stop pumps or use reserve.')
 if(s.storm>0&&s.net<0&&s.charge<(-s.net*s.storm+140))return t('沙墙期间电池吃紧，先保伴热。','Dust draining cells. Protect heating.')
 if(f.kind===1&&f.next<=24)return t('沙墙将至，光伏仅剩7%。留电保温。','Dust ahead. Solar falls to 7%. Save charge for heat.')
 return ''
}
function contextHint(){
 let f=forecast(s),k=f.kind
 if(mission(s)&&s.healthy&&s.work<quota(s)){
 if(s.fast)return t('直送中，低于8水、60电或68压自动停。','Stops below 8 water, 60 charge or 68 kPa.')
 if(!crossFeed(s))return t('想提前交货？选旁路，直连冰井与电解器。','For express loading, link a well directly to O₂.')
 if(!sprintIssue(s))return t('直送每秒多装6，留电应对下一轮。','Cross-feed adds 6/s. Leave charge for the next shift.')
 }
 if(s.over&&s.water<9)return t('水快耗尽，停增压或再建冰井。','Stop boost or add a well before water runs dry.')
 if(s.charge<105&&s.net<0)return t('电量将尽。用应急瓶扛过低谷，或暂停电解。','Low charge. Use a reserve or pause electrolysis.')
 if(f.next<24)return [t('寒潮将至，确认热机已接通。','Frost ahead. Link an RTG.'),t('沙墙将至，检查电池，别急着抢装。','Dust coming. Save charge before rushing.'),t('震前留足抢修件，或把车停在主管旁。','Save parts or park near the junction.'),t('辐射预警，确认掩体有电。','Radiation coming. Check shield power.')][k]
 if(s.call)return t('左下角有求援。可出车接回或派救援机。','SOS at lower left. Send the rover or a drone.')
 if(s.cool>0)return t('补压中，注意管路温度。','Recovering pressure. Watch the pipe temperatures.')
 if(s.net>4&&s.nodes[0].p>80&&s.charge>300)return t('库存充裕，增压耗电水，压力越高装得越快。','Surplus available. Boost uses water and power. Higher air loads faster.')
 return t('点管束查流向、关阀或加固。拖动环视。','Select a joint to isolate or insulate. Drag to orbit.')
}
function stressHint(p){
 const cold=shutTemp(s,p)<1
 if(p.closed)return cold?t('保持隔离至冲击，若低于0°C用加固复通。','Hold till impact. Wrap to reopen below 0°C.'):t('等冲击过后立即开阀。','Reopen immediately after impact.')
 if(cold||forecast(s).next>6)return t('先搭旁路，临近冲击再关。久关失温，加固挡不住寒潮和地震。','Bypass first. Shut near impact to avoid freezing. Wrap cannot stop frost or quake hits.')
 return t('现在关受力阀，冲击后立即开。','Shut stressed line now. Reopen on impact.')
}
const liteLine={1:['先打一口井:点冰面上的圈','Water first. Tap the ring on the ice'],3:['井要电:点圈,架光伏','The well needs power. Tap to set up solar'],2:['把水变成氧气:点圈,放电解器','Now turn water into oxygen. Tap the ring'],6:['夜里会冻裂:点圈,放热机','Pipes freeze at night. Tap to add a heater'],8:['再接一根备用管:断了一路,还有一路','One spare pipe, so a single break can\u2019t cut you off'],9:['开始装货了!点这根管,开足马力','Cargo is loading! Tap this pipe to rush it'],10:['这根管要冻裂!点一下关阀','This pipe is about to freeze and burst. Tap to shut it'],11:['冰化了,点一下重新打开','Thawed out. Tap to open it again'],12:['水快抽干了!点一下停','Water is almost gone! Tap to ease off']}
function tutorial(){
 let has=k=>s.nodes.some(n=>n.k==k&&n.on&&!n.dead)
 if(gridAlarm())return gridAlarm()
 if(s.pod?.until)return t('气囊要74压。留瓶自救，或用它接应。','Airbag needs 74 kPa. Check reserves before committing.')
 if(s.shock)return t('主舱急泄压伤人！点断管，先关阀。','Decompression injury! Select leak and shut now.')
 const stressed=s.pipes.find(e=>e.strain&&!e.broken)
 if(stressed)return stressHint(stressed)
 if(s.pipes.some(e=>e.closed&&!e.failAt&&!e.broken))return t('有阀门关闭，注意失温。负温接头用加固复通。','Closed lines cool down. Wrap subzero lines to reopen.')
 if(risk(s))return t('点冰塞。关阀至倒计时结束，或耗电除霜。','Select ice plug. Shut until clear or de-ice.')
 if(s.pipes.some(e=>e.broken&&!e.closed))return t('白汽处泄漏。点右侧断管，关阀或抢修。','Leak! Select the broken line to patch or isolate.')
 if(!s.power&&s.tick)return t('电力不足，建光伏或热机，关掉闲置负载','Out of power. Build solar or RTG and shed loads.')
 if(!has(1))return t('选 1 冰井，再点蓝色冰脉。管束自动接入。','Pick Well, then tap blue ice. The pipe attaches automatically.')
 if(!has(3))return t('选 3 光伏翼，点舱旁空地，间隔至少8米。','Place Solar on open ground at least 8 m away.')
 if(!has(2))return t('选 2 电解器，耗水造氧。保持舱压 ≥62。','Place O₂ plant. Water becomes oxygen. Keep ≥62 kPa.')
 if(!has(6))return t('建热机给管束伴热，防止低于0°C冻裂。','Build RTG to prevent lines freezing at 0°C.')
 if(s.l==0&&s.stage==0&&!hasLoop(s))return t('选旁路，依次点两个没有直连的设备。','Pick Pipe, then two units with no direct connection.')
 if(s.drop)return t('点右边补给标派车取件，回到舱旁充电。','Select cargo on the right. Recharge near the pod.')
 if(!has(4))return t('电池储备能在沙墙遮光后继续供电。','Install a cell before dust blocks sunlight.')
 if(!has(5))return t('掩体有电即可抵御粒子事件。','Power a shield against particle events.')
 if(!s.l&&s.stage&&(!s.exports||s.exports<Math.min(2,s.stage)))return t('压力足够时点抢装。它会降低全网气压。','Rush load at high pressure. This drains the whole network.')
 return contextHint()
}
function linePanel(p,i){
 const deps=affected(s,p),away=dist(p,s.car),offline=p.broken||p.closed
 const names=deps.slice(0,3).map(j=>tr(namesK[s.nodes[j].k])).join(' · ')+(deps.length>3?' +'+(deps.length-3):'')
 const impact=deps.length?(offline?t('修通可恢复　','Restore　'):t('关阀将断开　','Shut cuts　'))+names:
  (p.closed?t('其他接头不受影响','Isolated without losing links'):t('关阀不影响其他接头','Shut without losing links'))
 const state=p.closed?t('已隔离','Isolated'):p.broken?t('泄漏','Leak'):p.flow.toFixed(2)+' kPa/s'
 const pair=[p.a,p.b].map(j=>tr(namesK[s.nodes[j].k])).join(' ⇄ ')
 const fee=away<8?0:p.broken?(s.bonus.includes(6)?9:18):5
 const predicted=p.strain?shutTemp(s,p):0
 const warning=p.strain?'<br><span class="'+(predicted<1?'warn':'')+'">'+t('关至冲击约 ','Shut till impact ≈ ')+predicted.toFixed(1)+'°C　'+stressHint(p)+'</span>':p.closed&&!p.failAt&&!p.broken&&p.temp<0?'<br><span class=warn>'+t('直接开阀会冻裂，用加固复通','Below freezing. Wrap to reopen safely.')+'</span>':''
 const repair=(p.broken?t('抢修','Fix'):t('加固','Wrap'))+(fee?' −'+fee:t(' 免费',' Free'))
 return '<strong>#'+(i+1)+'　'+pair+'</strong>　'+p.temp.toFixed(1)+'°C　'+state+warning+
 '<br><span class="'+(deps.length?'warn':'')+'">'+impact+'</span><br>'+
 btn('valve'+i,p.closed?t('开阀','Open'):t('关阀','Shut'))+
 (p.failAt?'':btn('fix'+i,repair,fee?'':'prime'))+btn('ride3',t('派车 ','Drive ')+Math.ceil(away)+' m')+(p.failAt?'<br>'+btn('thaw'+i,t('除霜 −270电','De-ice −270'))+t(' 或关阀至 ',' or shut for ')+Math.ceil(p.failAt-s.t)+'s':'')
}
function paint(){
 if(page)return
 let a=s.nodes[0],f=forecast(s),breach=s.pipes.findIndex(e=>e.broken&&!e.closed),repair=s.pipes.findIndex(e=>e.broken&&e.closed),ok=mission(s),narrow=small()
 const metric=(label,value,ratio,bad)=>'<div><span><i>'+label+'</i><strong class="'+(bad?'warn':'')+'">'+value+'</strong></span><u style="width:'+clamp(ratio*100,0,100)+'%;background:var(--'+(bad?'red':'a')+')"></u></div>'
 put('header','<span class=phoneHide>'+pad(s.l+1)+'　'+tr(names[s.l])+'</span>'+metric(t('舱压','Air'),num(a.p)+(narrow?'':' kPa'),a.p/100,a.p<62)+metric(t('水','Water'),num(s.water),s.water/120,s.water<10)+metric(t('余电','Grid'),(s.net>0?'+':'')+num(s.net)+(narrow?'':' kW'),s.gen/(s.load||1),s.net<0)+metric(t('电量','Cell'),num(s.charge),s.charge/(s.cap||500),s.charge<80)+metric(t('零件','Parts'),s.mat,s.mat/110,s.mat<8)+metric(s.shock?t('急泄压','Shock'):t('健康','Crew'),num(s.hp),s.hp/100,s.hp<60||s.shock)+btn('speed',rate?'×'+rate:t('▶ 继续','▶ Run'),'',t('1 / 2 / 6 / 半速。新警报自动退出加速','1 / 2 / 6 / half speed. Alerts cancel fast forward'))+btn('hold',rate?t('停表','Hold'):'▶',rate?'':'prime')+btn('pause','Ⅱ'))
 let progress=Math.min(100,Math.floor(s.work*100/quota(s)))
 let danger=risk(s),joint=s.pipes.findIndex(e=>e.strain)
 let reopen=s.pipes.findIndex(e=>e.closed&&!e.broken&&!e.strain&&!e.failAt)
 let ice=danger?btn('pick'+s.pipes.indexOf(danger),(danger.closed?t('保持关阀','Stay shut'):t('冰塞','Ice plug'))+' #'+(1+s.pipes.indexOf(danger))+' · '+Math.ceil(danger.failAt-s.t)+'s',danger.closed?'':'warn'):''
 if(joint>=0)ice+=btn('pick'+joint,(s.pipes[joint].closed?t('冲击已隔离','Shielded'):f.next<=6&&shutTemp(s,s.pipes[joint])>=1?t('现在关阀','Shut now'):t('受力管','Stress'))+' #'+(joint+1)+' · '+Math.ceil(f.next)+'s',s.pipes[joint].closed?'':'warn')
 if(reopen>=0&&!ice)ice=btn('pick'+reopen,t('阀已关','Closed')+' #'+(reopen+1))
 let pump=s.work<quota(s)&&s.tick>0&&s.nodes.some(n=>n.k==2)?'<br>'+btn('drivepump',s.over?t(s.pumping?'停增压':'取消待机',s.pumping?'Stop boost':'Disarm'):t('增压','Boost'),s.over?'active':'')+' <small>−10 kW · −1.05 '+t('水/s · 耗压','water/s · air')+'</small>':''
 if((ok||s.fast)&&s.work<quota(s)&&s.healthy){
 let issue=sprintIssue(s)
 pump+='<br>'+(issue===2?btn('tool8',t('旁路','Pipe'))+' '+t('井直连电解器解锁直送','Well → O₂ for express'):
 btn('sprint',s.fast?t('停直送','Stop'):t('直送 +6/s','Express +6/s'),s.fast?'active':issue?'':'prime')+' <small>'+(issue?t('需8水 60电 68压','8 water 60 cell 68 kPa'):t('−28 kW · −1.8水 −0.54压/s','−28 kW · −1.8 water −0.54 air/s'))+'</small>')
 }
 const powerAlert=gridAlarm(),boat=tug(s)
 if(powerAlert)pump='<br><strong class=warn>'+powerAlert+'</strong>'+pump
 if(boat.left>=0&&s.work<quota(s)&&s.tugShift!==s.stage&&!powerAlert){
 const sign=t('快船 ','Tug ')+Math.ceil(boat.left)+'s'
 pump+='<br>'+(boat.ready?btn('tug',sign+t(' · 满载 −200电 +8件',' · Full −200 cell +8 parts'),'prime'):'<small>'+sign+t('　达标 + ','　Task + ')+boat.minimum+t('货 −200电 +8件',' load −200 cell +8 parts')+'</small>')
 }
 if(!rate)pump='<br><b>'+t('停表中 · 可下指令，点 ▶ 继续','On hold · Issue orders, ▶ to run')+'</b>'+pump
 put('#order','<strong>'+t('第','Shift ')+(s.stage+1)+t(' 幕','')+'　'+timer(limit(s)-s.t+s.begin)+'</strong>　'+(s.healthy?'<b>':'<span class=warn>')+t('装载 ','Load ')+progress+'%'+(s.healthy?'</b>':' ∥</span>')+'　'+(s.rate||0).toFixed(1)+'/s<br>'+(ok?'◆ ':'◇ ')+task(s,t)+pump+(ice?'<br>'+ice:'')+(guide&&mode!='car'&&!powerAlert?'<p>'+(lite()?liteText(lite())+'</p>'+(pairLinked()?'<div class=loadbar><i style="width:'+progress+'%"></i><b>'+t('装货 ','Cargo ')+progress+'%</b></div><div class="loadbar water'+(s.water<18?' low':'')+'"><i style="width:'+clamp(s.water/42*100,0,100)+'%"></i><b>'+t('水 ','Water ')+num(s.water)+'</b></div>':''):tutorial()+'</p>'):'')+B('tips',guide?'收起':'提示',guide?'Hide':'Hint')+B('pause','手册','Guide').replace('pause','manual'))
 let event=[t('寒潮','Frost'),t('沙墙','Dust'),t('火星震','Quake'),t('辐射','Radiation')]
 let alarm=[s.cold,s.storm,s.shake,s.rad].findIndex(v=>v>0)
 put('#weather','<b>'+timer(s.t)+'</b>　'+(alarm>=0?'<span class=warn>'+event[alarm]+'</span>':event[f.kind]+' −'+Math.ceil(f.next)+'s')+'<br>'+t('日照 ','Sun ')+num((s.sun??1)*100)+'%　'+num(s.gen)+' / '+num(s.load)+' kW'+(breach>=0?'<br>'+btn('pick'+breach,'⚠ '+t('断管','Leak')+' '+(breach+1),'warn'):repair>=0?'<br>'+btn('pick'+repair,t('待修 ','Patch ')+(repair+1)):'')+(s.drop?'<br>'+btn('ride1',t('补给 ','Cargo ')+num(dist(s.car,s.drop))+' m　'+Math.ceil(100-s.t%120)+'s','prime'):'')+(mode=='car'?'<br>'+t('车电 ','Rover ')+num(s.car.b)+'%　'+num(Math.abs(s.car.speed)*3.6)+' km/h<br>'+B('ride0','回站','Home')+B('tow',s.car.b?'拖回 −4件':'免费拖回',s.car.b?'Tow −4':'Free tow'):''))
 put('#trace',ticker());document.querySelector('#trace').classList.toggle('danger',breach>=0||s.hp<55||s.nodes[0].p<48)
 put('#radio',radio(s,t,btn,radioOpen))
 put('#extra',special(s,t,btn))
 let box=''
 if(focus){
 let [type,i]=focus,n=s.nodes[i],p=s.pipes[i]
 if(type=='node'&&n)box='<strong>'+tr(namesK[n.k])+'　'+n.p.toFixed(1)+' kPa</strong>　'+(n.live?t('已接通','Linked'):t('隔离','Isolated'))+'<br>'+tr(explain[n.k])+'<br>'+(i&&!n.fixed?(n.dead?t('报废','Lost'):btn('power'+i,n.on?t('停机','Stop'):t('启动','Start')))+B('scrap'+i,'拆除','Scrap'):'')
 if(type=='pipe'&&p)box=linePanel(p,i)
 if(type=='cargo')box=t('下一趟投送　','Next cargo　')+(s.package?tr(['','零件|Parts','应急|Reserve','电量|Charge'][s.package]):B('drop0','零件','Parts')+B('drop1','应急','Reserve')+B('drop2','电量','Charge'))
 if(box)box+=btn('close','×')
 }
 put('#select',box)
 let log=s.log[0]
 if(log&&logs!=log){cue(log[3]);logs=log}
 put('#notice',log&&s.tick-log[2]<15?log[opt.en]:caption>now?'◆ '+tr(badges[selected]):tool==8&&first>=0?t('选另一座设备','Pick another unit'):tool?tr(explain[tool]):mode=='car'?TOUCH?t('点地驾驶　再点车返回','Tap ground to drive　Rover to exit'):t('点地驾驶　'+driveKeys()+'　再点车返回','Click to drive　'+driveKeys()+'　Rover to exit'):'')
 let highlight=suggest()
 put('footer',[1,2,3,4,5,6,8,9,10,11,12,13].map(i=>btn('tool'+i,(i<7?'<i>'+i+'</i>':'')+'<small>'+(cost[i]||({8:3,11:s.spare,10:s.cool>0?Math.ceil(s.cool):''})[i]||'')+'</small><svg viewBox="0 0 40 32" fill="none" stroke="currentColor" stroke-width="1.8"><path d="'+paths[i]+'"/></svg>'+(i==9&&mode=='car'?t('基地','Base'):tr(namesK[i])),tool==i||mode=='car'&&i==9?'active':i==highlight?'suggest':'',tr(explain[i]))).join(''))
}
function targetAt(x,y){
 let result=null,best=small()?25:37
 function test(o,h,k,i){let [u,v,d]=view.project(o,h),r=Math.hypot(u-x,v-y);if(d&&r<best){result=[k,i];best=r}}
 s.nodes.forEach((n,i)=>{test(n,1,'node',i);test(n,2.6,'node',i)})
 if(tool!=8)s.pipes.forEach((p,i)=>test(p,.77,'pipe',i))
 return result
}
function point(x,y){
 if(page)return
 let p=view.pick(x,y),hit=targetAt(x,y)
 if(mode=='car'){if(p)send('go',p.x,p.z)}
 else if(tool==8){if(hit?.[0]=='node'){if(first<0)first=hit[1];else if(send('link',first,hit[1])){tool=0;first=-1}else if(first===hit[1]||s.pipes.some(e=>e.a===first&&e.b===hit[1]||e.b===first&&e.a===hit[1]))note(s,'请选未直连的接头','Choose unlinked ports','bad')}}
 else if(tool){
 if(tool==1){let ice=s.ice.find(o=>{let [a,b]=view.project(o,.3);return Math.hypot(x-a,y-b)<33});if(ice)p=ice}
 if(p&&send('build',tool,Math.round(p.x),Math.round(p.z)))tool=0
 }else focus=hit
 paint()
}
function overlay(){
 let w=innerWidth,h=innerHeight,c=pen
 if(layer.width!=w||layer.height!=h){layer.width=w;layer.height=h}
 c.clearRect(0,0,w,h);if(page||!vis)return
 let aqua=opt.access?'#fff570':'#a3fff3',red=opt.access?'#c1ddff':'#ff9f87',size=clamp(w/110,12,18)*(opt.size?1.14:1)
 c.font='bold '+size+'px Arial,sans-serif';c.textAlign='center'
 const boxes=[]
 for(const id of ['order','trace','weather','extra','select','radio','notice']){
 const r=document.getElementById(id).getBoundingClientRect()
 if(r.width&&r.height)boxes.push([r.left,r.top,r.right,r.bottom])
 }
 const dom=boxes.slice()
 function tag(x,y,txt,color=aqua){
 let r=c.measureText(txt).width/2+7
 if(x<0||x>w||y<0||y>h)return
 let u=clamp(x,r+4,w-r-4)
 for(let offset of [0,-1,1,-2,2,-3,3]){
 let v=y+offset*(size+13),l=u-r,b=v+9
 if(v<size+48||v>h-(small()?100:82)||boxes.some(([x1,y1,x2,y2])=>x1<u+r+3&&x2>l-3&&y1<b+2&&y2>v-size-2))continue
 boxes.push([l,v-size,u+r,b])
 if(offset){c.strokeStyle=color;c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 c.fillStyle='#251714ec';c.fillRect(l,v-size,2*r,size+9);c.fillStyle=color;c.fillText(txt,u,v+1);return
 }}
 function diamond(o,y,label,color=aqua){
 let [x,z,d]=view.project(o,y);if(!d)return;c.lineWidth=2;c.strokeStyle=color;c.fillStyle='#34171399';c.beginPath();c.moveTo(x,z-10);c.lineTo(x+8,z);c.lineTo(x,z+10);c.lineTo(x-8,z);c.closePath();c.fill();c.stroke();if(label)tag(x,z-18,label,color)
 }
 const selected=focus?.[0]=='pipe'?s.pipes[focus[1]]:null
 const branch=selected?affected(s,selected):[]
 if(selected&&mode=='car')diamond(selected,1.75,'#'+(1+focus[1]),red)
 if(mode!='car'){
 if(selected){
 let a=view.project(s.nodes[selected.a],.86),b=view.project(s.nodes[selected.b],.86)
 if(a[2]&&b[2]){
 c.save();c.lineWidth=5;c.lineCap='round';c.strokeStyle=selected.broken||selected.closed?red:aqua
 c.setLineDash([10,7]);c.lineDashOffset=-now*18;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();c.restore()
 }
 }
 if(s.l==10&&!s.goal){c.fillStyle='#ff714c55';c.beginPath();for(let [u,v] of [[-6,-50],[6,-50],[6,50],[-6,50]]){let p=s.axis=='x'?{x:u+s.lane,z:v}:{x:v,z:u+s.lane},[x,y]=view.project(p,0);c.lineTo(x,y)}c.fill()
 s.nodes.forEach((n,i)=>{if(i&&Math.abs(n[s.axis]-s.lane)<6)diamond(n,4,'#'+i,red)})}
 if(!s.lite&&(tool==1||!s.nodes.some(n=>n.k==1)))for(let n of s.ice)if(!n.gone&&s.nodes.every(o=>dist(o,n)>=8)&&s.nodes.some(o=>!o.fixed&&dist(o,n)<=35))diamond(n,.5,dist(n,s.nodes[0])<18?t('冰脉','Ice'):'')
 for(let [i,n] of s.nodes.entries())if(tool==8||focus?.[0]=='node'&&focus[1]==i||showFlow||!n.live||branch.includes(i))diamond(n,4.4,(branch.includes(i)?'⚡ ':'')+tr(namesK[n.k])+(showFlow?' '+num(n.p):''),i==first?'white':n.live&&!branch.includes(i)?aqua:red)
 const feed=s.fast?crossFeed(s):null
 for(let [i,e] of s.pipes.entries()){
 if(feed===e){
 const [a,b]=[s.nodes[e.a],s.nodes[e.b]].sort((a,b)=>a.k-b.k).map(n=>view.project(n,.92))
 if(a[2]&&b[2]){
 c.save();c.strokeStyle='#ffd46e';c.lineWidth=5;c.setLineDash([11,9]);c.lineDashOffset=-now*58
 c.beginPath();c.moveTo(...a.slice(0,2));c.lineTo(...b.slice(0,2));c.stroke();c.restore()
 }
 }
 let [x,y,d]=view.project(e,.85);if(!d)continue
 if(e.strain)tag(x,y,'⚠ #'+(i+1),red)
 else if(e.failAt)tag(x,y,'❄ #'+(i+1)+' '+Math.ceil(e.failAt-s.t)+'s',red)
 else if(e===selected||e.broken||e.closed||showFlow||e.temp<2)tag(x,y,(e===selected||e.broken?'#'+(i+1)+' ':'')+(e.closed?'× ':e.broken?'! ':'')+num(e.temp)+'°',e.temp<4||e.broken?red:aqua)
 else{c.fillStyle='#1d1618';c.fillRect(x-4,y-4,8,8);c.strokeStyle=aqua;c.lineWidth=1.5;c.strokeRect(x-4,y-4,8,8)}
 if(!e.broken&&!e.closed&&Math.abs(e.flow)>.001){let f=now*.55%1,a=s.nodes[e.a],b=s.nodes[e.b];if(e.flow<0)f=1-f;let [u,v]=view.project({x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f},.87);c.fillStyle=aqua;c.fillRect(u-2,v-2,5,5)}
 }
 if(tool>0&&tool<7&&pointer.x!=null){let p=view.pick(pointer.x,pointer.y);if(p){let near=s.nodes.map(n=>[dist(n,p),n]).sort((a,b)=>a[0]-b[0])[0],a=view.project(near[1],.7);c.strokeStyle=near[0]>35||near[0]<8?red:aqua;c.lineWidth=2;c.setLineDash([6,5]);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(pointer.x,pointer.y);c.stroke();c.setLineDash([]);tag(pointer.x,pointer.y-22,num(near[0])+' m',c.strokeStyle)}}
 }
 if(s.call&&!s.call.back)diamond(s.call,4,'SOS',red)
 if(s.drop)diamond(s.drop,4,t('补给','Cargo'))
 if(s.target)diamond(s.target,4,s.fork?t('充电','Charge'):t('目标','Target'))
 if(s.fork)diamond(s.fork,4,t('货物','Freight'),'#ffcb72')
 if(s.coring)diamond(s.coring,1.5,t('岩芯','Core'))
 if(s.l==2&&!s.goal&&s.stage%3==2&&!s.synced)diamond(sensors[2],3,'C',red)
 if(s.car.to){c.beginPath();c.lineWidth=1.5;c.setLineDash([4,6]);c.strokeStyle=aqua
 for(let p of [s.car,s.car.to,...(s.car.path||[])]){let [x,y,d]=view.project(p,.26);if(d)c.lineTo(x,y)}c.stroke();c.setLineDash([]);diamond(s.car.to,.6,'')}
 if(!s.lite&&(mode=='car'||s.drop||s.target||s.call)){
 let r=Math.min(w*.093,h*.124,114),x=r+20,y=h-r-(small()?112:136)-(s.call?54:0)
 if(TOUCH){const hit=(X,Y)=>dom.some(([x1,y1,x2,y2])=>x1<X+r&&x2>X-r&&y1<Y+r&&y2>Y-r),q=dom[0]
  for(const [X,Y] of [[x,y],[w-r-12,h-r-62],[(q?q[2]:0)+r+8,h-r-100]])if(!hit(X,Y)){x=X;y=Y;break}} // 手机上小地图原来压在任务框底下
 c.save();c.translate(x,y);c.beginPath();c.arc(0,0,r,0,7);c.fillStyle='#241916cd';c.fill();c.strokeStyle='#fbe1cc77';c.stroke();c.rotate(mode=='car'?s.car.yaw+Math.PI+cam.orbit:cam.yaw)
 let point=(o,color,b=4)=>{c.fillStyle=color;c.fillRect(o.x*r/138-b,o.z*r/138-b,b*2,b*2)}
 s.nodes.forEach(o=>point(o,'#ffedd6',2));if(s.drop)point(s.drop,aqua);if(s.call&&!s.call.back)point(s.call,red,5);if(s.target)point(s.target,s.fork?aqua:'#ffe371',5);if(s.fork)point(s.fork,'#ffb941',5)
 c.translate(s.car.x*r/138,s.car.z*r/138);c.rotate(-s.car.yaw);c.beginPath();c.moveTo(0,10);c.lineTo(-6,-6);c.lineTo(6,-6);c.fillStyle='white';c.fill();c.restore()
 }
 if(padMode){c.strokeStyle='white';c.lineWidth=2;c.strokeRect(px-6,py-6,12,12)}
}
function pause(){
 if(page=='pause')menu('')
 else if(!page){save();menu('pause')}
 else if(!['perk','end','home','open'].includes(page))action('back')
}
const fingers=new Map()
let pinch=null
function pair(){
 let [a,b]=[...fingers.values()]
 return {x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,span:Math.max(10,Math.hypot(a.x-b.x,a.y-b.y))}
}
function shift(dx,dy){
 let scale=cam.range/innerHeight*.88
 cam.x=clamp(cam.x-scale*(dx*Math.cos(cam.yaw)+dy*Math.sin(cam.yaw)),-97,97)
 cam.z=clamp(cam.z-scale*(-dx*Math.sin(cam.yaw)+dy*Math.cos(cam.yaw)),-97,97)
}
document.addEventListener('pointerdown',e=>{
 if(page=='open')audio(muted?0:opt.volume)
 padMode=false;dragBtn=e.target.closest('button')
 if(page||e.target.id!='world')return
 if(e.pointerType=='touch'){fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(fingers.size>1){drag=null;pinch=pair();return}}
 audio(muted?0:opt.volume);drag={x:e.clientX,y:e.clientY,b:e.button,moved:false}
})
document.addEventListener('pointermove',e=>{
 pointer={x:e.clientX,y:e.clientY}
 let button=e.target.closest('button'),info=button?.dataset.tip
 tip.textContent=e.pointerType=='mouse'&&info?info:'';tip.style.left=clamp(e.clientX-105,5,innerWidth-tip.offsetWidth-8)+'px';tip.style.top=Math.max(5,innerHeight-$('footer').offsetHeight-tip.offsetHeight-6)+'px'
 if(fingers.has(e.pointerId)){
 fingers.set(e.pointerId,pointer)
 if(pinch&&fingers.size>=2&&mode=='base'){
 let p=pair();if(liteCam)liteCam.free=true;cam.range=clamp(cam.range*pinch.span/p.span,14,153);shift(p.x-pinch.x,p.y-pinch.y);pinch=p;return
 }
 }
 if(!drag)return
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(!drag.moved&&Math.hypot(dx,dy)<(e.pointerType=='touch'?12:5))return
 Object.assign(drag,{x:e.clientX,y:e.clientY,moved:true});if(liteCam)liteCam.free=true
 if(mode=='car')cam.orbit-=dx*.008
 else if(drag.b==2)shift(dx,dy)
 else{cam.yaw-=dx*.006;cam.pitch=clamp(cam.pitch+dy*.005,.12,1.47)}
})
document.addEventListener('pointerup',e=>{
 fingers.delete(e.pointerId);if(fingers.size<2)pinch=null
 if(drag&&!drag.moved){if(drag.b==2)choose(0);else point(e.clientX,e.clientY)}
 drag=null;dragBtn=null
})
document.addEventListener('pointercancel',()=>{drag=null;dragBtn=null;pinch=null;fingers.clear()})
document.oncontextmenu=e=>e.preventDefault()
document.onclick=e=>{let a=e.target.closest('button');if(a)action(a.dataset.do)}
document.oninput=e=>{opt.volume=+e.target.value;apply();audio(muted?0:opt.volume)}
document.onwheel=e=>{if(liteCam)liteCam.free=true;if(!page)cam.range=clamp(cam.range+e.deltaY*.03,12,146)}
document.onkeydown=e=>{
 if(e.repeat)return
 let k=e.key.toLowerCase()
 if(listen>=0){if(k==' '||k.length==1&&/^[a-z]$/.test(k)){let old=opt.keys.indexOf(k);if(old!=-1)opt.keys[old]=opt.keys[listen];opt.keys[listen]=k;apply()}menu('keys');return}
 if(k=='escape'||k==opt.keys[5]){e.preventDefault();pause();return}
 if(page=='open'){if(/^[1-3]$/.test(k)){audio(muted?0:opt.volume);co.key(+k-1)}return}
 if(page){if(k=='enter'&&page=='end')action('retry');return}
 keys[k]=1
 if(k==opt.keys[4])choose(9)
 if(/^[1-6]$/.test(k))choose(+k)
 if(k=='0')choose(0)
 if(k=='tab'){e.preventDefault();choose(13)}
}
document.onkeyup=e=>delete keys[e.key.toLowerCase()]
window.addEventListener('blur',()=>keys={})
window.addEventListener('pagehide',save)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!page)pause()})
let padMode=false,px=innerWidth/2,py=innerHeight/2,cursor=0,analog=[0,0],padLast=[]
function pollPad(){
 let p=navigator.getGamepads?.()[0];if(!p){analog=[0,0];return}
 let down=p.buttons.map(b=>b.pressed),hit=i=>down[i]&&!padLast[i],axes=p.axes.map(v=>Math.abs(v)>.19?v:0)
 if(down.some(Boolean)||axes.some(Boolean))padMode=true
 if(hit(9)||hit(1))page||hit(9)?pause():choose(0)
 else if(page){
 let list=[...(page=='open'?$('#cold'):main).querySelectorAll('button:not([hidden]),input')],idx=list.indexOf(document.activeElement)
 if(hit(13)||hit(15)||hit(12)||hit(14)||hit(0)&&idx<0)list[(idx+(hit(12)||hit(14)?-1:1)+list.length)%list.length]?.focus()
 else if(hit(0))document.activeElement?.click()
 }else{
 analog=mode=='car'&&!down[6]?[axes[0],-axes[1]]:[0,0]
 if(mode!='car'||down[6]){px=clamp(px+axes[0]*12,0,innerWidth-1);py=clamp(py+axes[1]*12,0,innerHeight-1)}
 cam[mode==='car'?'orbit':'yaw']+=axes[2]*.037;cam.range=clamp(cam.range+axes[3]*1.2,12,145)
 if(hit(3))choose(9)
 if(hit(4)||hit(5)){let tools=[1,2,3,4,5,6,8],n=tools.indexOf(tool);cursor=(n<0?(hit(5)?0:6):(n+(hit(5)?1:6))%7);choose(tools[cursor])}
 if(hit(0)){let b=document.elementFromPoint(px,py)?.closest('button');if(b)b.click();else point(px,py)}
 }
 padLast=down
}
function tick(){
 if(rate===0)return
 const key=(i,other)=>keys[opt.keys[i]]||keys[other]||0
 let gas=key(0,'arrowup')-key(1,'arrowdown'),steer=key(3,'arrowright')-key(2,'arrowleft')
 if(gas||steer){mode='car';earn(2)}
 let moving=!!s.car.to,loaded=s.work>=quota(s)
 step(s,{gas:gas||analog[1],steer:-(steer||analog[0])})
 if(rate>1&&(gridAlarm()||s.log.some(e=>e[2]===s.tick&&['alarm','break','bad'].includes(e[3]))||s.pipes.some(e=>e.strain&&!e.closed)&&forecast(s).next<=6||s.pipes.some(e=>e.closed&&!e.broken&&!e.strain&&!e.failAt)||s.shock||s.choice||s.end||moving&&!s.car.to||!loaded&&s.work>=quota(s)||s.charge<80||s.water<5||s.nodes[0].p<60)){
 rate=1;acc=.2
 }
 if(s.tick%5==0){s.history??=[];s.history.push([s.nodes[0].p,Math.min(30,...s.pipes.filter(p=>!p.closed).map(p=>p.temp))]);if(s.history.length>120)s.history.shift()}
 if(s.tick%50==0)save()
 if(s.pumped)earn(3);if(s.produced)earn(4);if(s.loot)earn(6)
 if(s.cap>500&&s.charge>=s.cap)earn(8);if(s.km>=1)earn(11);if(s.stage>=3)earn(16)
 if(s.choice){save();menu('perk')}
 if(s.end){
 if(s.end>0){meta.saved=meta.saved||{};meta.saved[s.l]=Math.max(s.saved||0,meta.saved[s.l]||0);let k=s.l+'-'+s.mode;meta.wins[k]=Math.min(meta.wins[k]||Infinity,s.t);earn(18+s.l);if(s.mode)earn(13+s.mode);if(names.every((_,i)=>meta.wins[i+'-0']))earn(17);write('meta',meta)}
 window.__saveStore.removeItem('rp-slot'+slot);menu('end')
 }
}
let stamp=0
function loop(ms){
 let delta=clamp((ms-then)/1000,0,.35);then=ms;now=ms/1000
 if(!busy){
 pollPad()
 if(page=='open'){co.step(delta);view.render(s,'base',now);co.draw();pen.clearRect(0,0,layer.width,layer.height);requestAnimationFrame(loop);return}
 if(!page){
 cam[mode==='car'?'orbit':'yaw']+=delta*((keys[opt.keys[7]]||0)-(keys[opt.keys[6]]||0))
 acc+=delta*rate
 while(acc>=.2&&!page){tick();acc-=.2}
 if(now-stamp>.14){paint();stamp=now}
 }
 view.render(s,mode,now);overlay();placeSpot()
 }
 requestAnimationFrame(loop)
}
if(param.has('qa'))window.game={co,get s(){return s},get mode(){return mode},get page(){return page},get opt(){return opt},view,begin,action,send,menu,tick,point,paint,overlay,save,set busy(v){busy=v},set mode(v){mode=v},draw(t,ui=true,discrete=true){now=t;view.render(s,mode,t,true,discrete);if(ui){paint();overlay()}}}
apply()
if(!meta.opened&&!meta.badges.length&&!Object.keys(meta.wins).length&&![1,2,3].some(i=>read('slot'+i)))openCold()
else menu('home')
view.render(s,mode=='open'?'base':mode,0,true);setInterval(()=>music(s,mode),415);requestAnimationFrame(loop)
