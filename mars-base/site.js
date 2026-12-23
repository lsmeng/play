export const names=['水手峡谷|Mariner Rift','埃律西昂|Elysium','刻耳柏洛斯|Cerberus','阿尔西亚|Arsia','乌托邦|Utopia','赫拉斯|Hellas','北极冠|North cap','奥林帕斯|Olympus','伊西地|Isidis','冥河谷|Styx Valley','诺亚高地|Noachis','盖尔|Gale']
export const stories=['运输船散架了。我们只剩一只带压舱，先把峡谷里的第一口井接回来。|The freighter broke up. One pressurised pod survived. Bring the first well online.']
export function task(s,t){if(s.l)return missions[s.l].task(s,t);return [t('主舱连三座设备，保持通气闭环','Connect 3 to pod and keep a loop open'),t('累计补给','Total cargo')+' '+Math.min(s.loot,2)+'/2   '+t('抢装','Rush')+' '+Math.min(s.exports||0,1)+'/1',t('修复或挡冲击','Fix or block')+' '+Math.min(s.repairs+(s.blocked||0),2)+'/2   '+t('抢装','Rush')+' '+Math.min(s.exports||0,2)+'/2   ≥75 kPa'][Math.min(2,s.stage)]}
export function special(s,t,b){return missions[s.l]?.ui?.(s,t,b)||''}
import {active,dist,clamp,note} from './sim.js'
export const missions=[]
// Two lifeboats fall out of formation over the rift. The same resources
// used to keep the station alive can be spent before they hit the ground.
missions[0]={
 init(s){s.pod=null},
 tick(s){
 if(!s.stage||s.pod==='done')return
 if(!s.pod&&age(s)>=44){
 let pos=Array.from({length:24},(_,i)=>trip(i*2.4,12+i%10)).find(p=>s.nodes.every(n=>dist(n,p)>7)&&s.pipes.every(e=>dist(e,p)>4))
 s.pod={until:s.t+36,...(pos||trip(1,33))};s.touchdown=null
 note(s,'逃生舱失速，36秒内接应！','Lifeboat tumbling. Intercept within 36 s!','alarm')
 }
 if(s.pod&&s.t>=s.pod.until){
 s.hp=Math.max(0,s.hp-22);s.work=Math.max(0,s.work-40)
 s.touchdown={...s.pod,at:s.t,hard:true};s.pod='done';no(s,'硬着陆　健康 −22　装载 −40','Hard landing. Crew −22　Load −40')
 }
 },
 action(s,k,i){
 if(k!='catch'||!s.pod?.until||!(i===0||i===(s.stage==1?1:2)))return false
 if(i==0){
 if(s.nodes[0].p<74)return no(s,'至少需要74 kPa','Need at least 74 kPa')
 for(let n of s.nodes)if(n.live)n.p=Math.max(0,n.p-23)
 }else if(i==1){
 if(!s.spare)return no(s,'没有应急瓶','No spare reserve')
 s.spare--
 }else{
 if(s.charge<440||s.mat<8)return no(s,'需440电与8件','Need 440 charge and 8 parts')
 s.charge-=440;s.mat-=8
 }
 s.touchdown={...s.pod,at:s.t,method:i};s.pod='done';s.catches=(s.catches||0)+1
 let value=[58,32,44][i]
 s.work+=value
 return ok(s,'对接成功　装载 +'+value,'Docked　Load +'+value)
 },
 ui(s,t,b){
 if(!s.pod?.until)return ''
 return '<strong class=warn>'+t('逃生舱失速　','Lifeboat　')+Math.ceil(s.pod.until-s.t)+'s</strong><br>'+
 t('撞击 −22健康 −40货','Impact −22 crew −40 load')+'<br>'+
 b('catch0',t('气囊 −23压　+58货','Airbag −23 kPa +58'))+'<br>'+
 (s.stage==1?b('catch1',t('反推 −1瓶　+32货','Brake −1 reserve +32')):
 b('catch2',t('拦网 −440电 −8件　+44货','Net −440 grid −8 parts +44')))
 }
}
const age=s=>s.t-s.begin,seg=s=>s.stage%3,round=Math.round
const trip=(a,r)=>({x:r*Math.sin(a),z:r*Math.cos(a)})
const at=(s,o,r=6)=>o&&dist(s.car,o)<r
const ok=(s,a,b)=>note(s,a,b,'loot'),no=(s,a,b)=>note(s,a,b,'bad')
const counter=(s,a,b)=>Math.min(s.goal,s.need)+' / '+s.need+'　'+(s.goal>=s.need?'✓':'')
const ride=(s,t,b)=>s.target?b('ride2',t('导航 ','Drive ')+round(dist(s.car,s.target))+' m'):''
function award(s){s.goal++;s.mat+=3;ok(s,'现场记录 +1　零件 +3','Field log +1　Parts +3')}
stories[1]='接管平原车库。蓝门有充电桩，穿黄门得加急货。第二趟要付过路电，最后一趟冷链箱怕热。|Take over the depot. Blue gates recharge, amber gates load freight. Later routes demand power and refrigerated transport.'
function race(s){
 let j=s.goal,turn=seg(s),a=.63+turn*1.87+j*(turn?1.75:1)
 s.target=s.fork=null
 if(j>=s.need)return
 let home=j==s.need-1
 s.target=home?{x:0,z:0}:trip(a,59+j*8)
 if(!home)s.fork=trip(a-.93,83+j*6)
 s.gate=s.t+42-turn*3
}
missions[1]={
 init(s){s.need=3+seg(s);s.gate=0;s.heat=0;s.fork=null},
 action(s,k){
 if(k=='chill'&&s.heat>0){
 if(s.water<12)return no(s,'冷却要12水','Need 12 water')
 s.water-=12;s.heat=Math.max(0,s.heat-65);return true}
 if(k=='jump'&&s.target&&s.car.b<80){
 if(s.charge<200)return no(s,'快充需200电','Need 200 charge')
 s.charge-=200;s.car.b=Math.min(100,s.car.b+45);return true}
 return false
 },
 tick(s){
 let turn=seg(s)
 if(s.goal>=s.need||age(s)<8)return
 if(!s.target)race(s)
 if(turn==2&&s.goal&&Math.abs(s.car.speed)>.3)s.heat+=.31
 if(s.heat>=100){s.heat=0;s.goal=Math.max(0,s.goal-1);race(s);no(s,'冷链失效，退一站','Spoiled. Back one gate');return}
 let gold=at(s,s.fork,7)
 if(at(s,s.target,7)||gold){
 if(gold&&turn==1&&s.charge<150){if(s.tick%10==0)no(s,'黄门要150电，换蓝门','Amber needs 150 charge. Take blue.');return}
 if(gold&&turn==1)s.charge-=150
 if(gold)s.work+=turn==1?44:33
 else if(s.fork)s.car.b=Math.min(100,s.car.b+24)
 else s.work+=40
 award(s);race(s)
 ok(s,gold?'加急货 +' + (turn==1?44:33):s.goal==s.need?'交货 +40':'车电 +24',gold?'Freight +'+(turn==1?44:33):s.goal==s.need?'Delivered +40':'Rover +24')
 }
 else if(s.t>s.gate){s.goal=Math.max(0,s.goal-1);race(s);no(s,'落标丢失，退一站','Missed gate, back one')}
 },
 task(s,t){return t('车队接力 ','Convoy ')+counter(s)},
 ui(s,t,b){
 if(s.goal>=s.need)return ''
 if(!s.target)return t('出发倒计时 ','Start in ')+Math.ceil(8-age(s))
 let a=Math.ceil(s.gate-s.t)+'s　'+(s.fork?t('选择落标','Pick a gate'):t('返库 +40','Home +40'))
 return a+'<br>'+(s.fork?b('ride2',t('蓝　车电 +24','Blue +24 cell'))+'<br>'+b('ride4',t('黄　货','Gold　Load')+(seg(s)==1?'+44 · −150 ⚡':'+33')):ride(s,t,b))+
 (seg(s)==2&&s.goal?'<br>'+t('箱温 ','Heat ')+Math.floor(s.heat)+'% '+b('chill',t('冷却 −12水','Chill −12 water'),s.heat>65?'warn':''):'')+
 (s.car.b<55?'<br>'+b('jump',t('车电 +45 · −200电','Cell +45 · −200 grid')):'')
 }
}
stories[2]='前哨记录到浅震。用已知发震时刻、均匀介质和浅表近似定位。震源不证明有冰，取芯才知道。|Locate a shallow event using a known origin time and uniform speed. Only a core can confirm ice.'
const sensors=[{x:-60,z:-40},{x:58,z:-43},{x:5,z:66}]
function times(p){return sensors.map(q=>Math.round(dist(p,q)/2))}
function shot(s){
 let j=seg(s)
 s.options=Array.from({length:3+j},(_,i)=>trip(i*6.28/(3+j)+.35+j*.82,64+i*5))
 s.wave=times(s.options[(s.seed+2*j+1)%s.options.length]);s.scan=null;s.target=null;s.coring=null;s.synced=false
 if(j==2){
 // Place a competing solution on the A–B time-difference hyperbola.
 let a=(s.seed+2*j+1)%s.options.length,d=relative(s.wave)
 for(let i=0;i<900;i++){
 let p=trip(i*2.399,45+i%54),r=relative(times(p))
 if(r[0]==d[0]&&Math.abs(r[1]-d[1])>=6&&dist(s.options[a],p)>19){s.options[(a+1)%s.options.length]=p;break}
 }
 }
}
export const relative=arr=>arr.slice(1).map(v=>v-arr[0])
missions[2]={
 init(s){shot(s);s.sample=null},
 action(s,k,i){
 if(k=='pack'&&s.sample&&!s.sample.sealed){
 if(s.water<8)return no(s,'冷封需要8水','Need 8 water for ice seal')
 s.water-=8;s.sample.until+=22;s.sample.sealed=true;return true
 }
 if(s.goal)return false
 if(k=='listen'){s.scan=s.t;return note(s,'初至回放，时间放慢100倍','First arrivals, 100× slower','seis')}
 if(k=='sync'&&seg(s)==2&&!s.synced&&s.scan!=null){
 if(s.charge<240)return no(s,'校时需要240电，或驾车到C台','Need 240 charge or visit C')
 s.charge-=240;s.synced=true;return true}
 if(k=='core'&&s.coring&&at(s,s.coring,7)){
 if(i==1&&s.car.b<30)return no(s,'冲击钻需要30车电','Hammer needs 30 rover charge')
 if(i==0&&s.water<16)return no(s,'水钻需要16水','Wet drill needs 16 water')
 if(i==0){s.water-=16;s.mat+=9}else{s.car.b-=30;s.work+=56}
 s.sample={until:s.t+18,sealed:false};s.coring=null;award(s);return ok(s,'含冰！送回样本可额外装货','Ice! Return the sample for bonus cargo')}
 if(k!='loc'||!s.options[i]||s.scan==null||s.coring)return false
 s.target=s.options[i];return true
 },
 tick(s){
 if(s.sample){
 if(s.t>s.sample.until){s.sample=null;no(s,'样本升温，保留勘探记录','Sample warmed. Survey kept')}
 else if(at(s,s.nodes[0],9)&&s.sample.sent){
 s.sample=null;s.work+=78;ok(s,'样本交接　装载 +78','Sample delivered　Load +78')
 }
 }
 if(seg(s)==2&&at(s,sensors[2],7))s.synced=true
 if(s.target&&at(s,s.target)){
 if(times(s.target).every((x,i)=>x==s.wave[i])){s.coring=s.target;ok(s,'抵达震源附近，选钻头','At source. Pick a drill')}
 else{s.car.b=Math.max(0,s.car.b-13);no(s,'走时不符，重选','Arrival mismatch. Try again')}
 s.target=null
 }
 },
 task(s,t){return s.goal?t('取芯完成','Core logged'):s.coring?t('原地取芯','Drill on site'):[t('已知震时 · 距离 = 毫秒数 × 2','Known origin · metres = ms × 2'),t('震时未知 · 比较相对到时','Unknown origin · compare delays'),t('C 台失步 · 修台或排除歧义','C offline · sync or infer')][seg(s)]},
 ui(s,t,b){
 if(s.sample)return t('送样 +78货　','Return +78　')+Math.ceil(s.sample.until-s.t)+'s<br>'+b('sample',t('送样返舱','Return sample'))+(s.sample.sealed?'':b('pack',t('冷封 −8水 +22s','Seal −8 H₂O +22s')))
 if(s.goal)return ''
 if(s.coring)return at(s,s.coring,7)?b('core0',t('水钻 −16水 +12件','Wet −16 water +12 parts'))+'<br>'+b('core1',t('冲击 −30车电 +56货','Hit −30 cell +56 load')):b('ride5',t('回钻点','Back to core'))
 let a=b('listen',t('听震','Listen'))+'　2 km/s'
 if(s.scan==null)return a
 let j=seg(s),lost=j==2&&!s.synced
 let traces=s.wave.map((d,j)=>'<path d="M0 '+(12+j*20)+' '+Array.from({length:160},(_,i)=>{let x=i-d*1.9;return 'L'+i+' '+(12+j*20+(x>=0&&(!lost||j!=2)?Math.sin(x*1.38)*Math.exp(-x*.065)*9:0)).toFixed(1)}).join('')+'"/>').join('')
 let rows=s.options.map((p,i)=>b('loc'+i,'ABCDE'[i]+'　'+(j?times(p):times(p).map(ms=>2*ms)).join(' · '),s.target&&dist(p,s.target)<.001?'active':'')).join('')
 return a+'<svg width="112" height="44" viewBox="0 0 160 64" stroke="currentColor" fill="none">'+traces+'</svg><br>'+
 (j?'B−A / C−A　'+relative(s.wave).map((x,i)=>lost&&i?'?':x).join(' / ')+' ms':t('初至 ms ','P ms ')+s.wave.join(' / '))+
 '<br>'+t('候选 A · B · C（折算）','Model A · B · C (derived)')+(j?' ms':' m')+'<div class=samples>'+rows+'</div>'+
 (lost?b('sync',t('校时 −240电','Sync −240'))+b('ride6',t('到C台','Visit C')):'')+ride(s,t,b)
 }
}
export {sensors}
stories[3]='火山坡投下的长影正在转移。接入电池，转接向阳翼组。太阳翼跟错方向只剩微光。|Long shadows sweep the mountain. Add a battery and switch to the lit array. Wrong sectors run dark.'
// Two failed drives have to be restarted on site. The last shift moves
// to timed battery exports instead of another rover circuit.
const arraySite=i=>trip([.2,2.29,4.39][i],36)
const sector=s=>Math.floor(age(s)/(seg(s)==0?32:seg(s)==1?36:23))
missions[3]={
 init(s){
 s.need=seg(s)==1?2:3;s.facing=-1;s.ray=0;s.collect=0;s.lastBank=-1
 if(seg(s)==1)s.target=arraySite(2)
 },
 tick(s){
 let block=sector(s),j=seg(s)
 if(j===1){s.need=2;if(!s.target&&s.goal<2)s.target=arraySite(s.goal?0:2)}
 s.ray=(block*(j==1?2:1)+j)%3
 for(let n of s.nodes)if(n.k==3)n.shade=s.ray!=s.facing
 if(j!==0||s.goal>=s.need)return
 if(block!==s.lastBank&&s.facing===s.ray&&active(s,4).length&&active(s,3).length&&s.net>0){
 s.collect=Math.round((s.collect+.2)*5)/5
 if(s.collect>=10){s.lastBank=block;s.collect=0;award(s)}
 }
 },
 action(s,k,i){
 let j=seg(s)
 if(k=='restart'&&j===1&&s.target){
 if(!at(s,s.target,8))return no(s,'先到翼组 8 米内','Park within 8 m')
 if(s.car.b<14)return no(s,'车电不足，回站充电','Recharge rover at pod')
 s.car.b-=14;s.work+=38;award(s);s.target=s.goal<2?arraySite(0):null;return true
 }
 if(k=='pulse'&&j===2&&s.goal<3){
 if(s.lastBank===sector(s)||s.facing!==s.ray||!active(s,4).length||!active(s,3).length)return no(s,'每区一次，对准光源并接电池和光伏','One per sector. Align and connect cell and solar')
 if(s.charge<135)return no(s,'至少135电','Need 135 charge')
 s.charge-=135;s.work+=33;s.lastBank=sector(s);award(s);return true
 }
 if(k!='face')return false
 if(s.charge<22)return no(s,'转向需22电','Need 22 charge')
 s.facing=i;s.charge-=22;return true
 },
 task(s,t){return [t('分区正充10秒 ','Bank 10s in each sector '),t('驾车重启翼组 ','Jump-start arrays '),t('分区放电 ','Discharge by sector ')][seg(s)]+counter(s)},
 ui(s,t,b){
 let j=seg(s),done=s.goal>=s.need
 const panel=t('转向 −22电 · 向阳 ','Turn −22 · Light ')+['A','B','C'][s.ray]+'　'+(!j&&s.lastBank!==sector(s)&&!done?Math.floor(s.collect)+'s':'')+'<br>'+[0,1,2].map(i=>b('face'+i,'ABC'[i],s.facing==i?'active':'')).join('')
 if(done)return panel
 if(j===1&&s.target)return panel+'<br>'+ride(s,t,b)+'<br>'+b('restart',t('重启 −14车电 +38货','Start −14 rover +38 load'),at(s,s.target,8)?'prime':'')
 if(j===2&&s.lastBank!==sector(s))return panel+'<br>'+b('pulse',t('放电 −135电 +33货','Pulse −135 cell +33 load'),s.facing===s.ray?'prime':'')
 return panel+'<br>'+t('换区 ','Shift ')+Math.ceil((sector(s)+1)*(j?23:32)-age(s))+'s'+(s.lastBank===sector(s)?' ✓':'')
 },
}
stories[4]='冰层下面是空的。深钻到警戒线就封井搬家，继续挖会塌。撤井前先看哪一路靠它供电。|Voids under the ice. Cap each deep bore before collapse. Check which lines depend on the well.'
missions[4]={
 init(s){s.drill=0;s.bore=false;s.need=1;s.grout=false
 if(seg(s)===2)s.target=s.ice.find(p=>p.gone)||s.ice[0]
 },
 tick(s){
 if(s.mode===3&&s.ice.every(p=>p.gone)){for(let p of s.ice)p.gone=false;s.rev++;ok(s,'新一层冰脉已露出','New ice layer exposed')}
 if(seg(s)===2&&!s.goal&&!s.target)s.target=s.ice.find(p=>p.gone)||s.ice[0]
 if(!s.bore||seg(s)===2)return
 let n=active(s,1)[0];if(!n||!s.power)return
 s.drill+=.2*(1+seg(s)*.24)
 if(s.drill>=82){s.hp-=28;s.drill=0;s.bore=false;s.grout=false;n.dead=true;n.on=false;s.shake=3;no(s,'塌陷！拆井重建','Collapse! Scrap the well')}
 },
 action(s,k){
 if(seg(s)===2){
 if(k!=='vent'||!s.target||s.goal)return false
 if(!at(s,s.target,8))return no(s,'把车开到封井点8米内','Park within 8 m of bore')
 if(s.nodes[0].p<76)return no(s,'稳压至76以上','Need at least 76 kPa')
 s.nodes[0].p-=15;s.work+=67;s.target=null;award(s);return true
 }
 if(k==='grout'&&seg(s)===1&&!s.goal&&!s.grout){
 if(s.drill<24||s.drill>=48)return no(s,'在24–47米注浆','Inject at 24–47 m')
 if(s.water<14)return no(s,'注浆需14水','Need 14 water')
 s.water-=14;s.grout=true;s.work+=45;return true
 }
 if(k=='bore'&&!s.goal){s.bore=!s.bore;return true}
 if(k!='cap'||s.drill<52||s.goal)return false
 if(seg(s)===1&&!s.grout){s.drill=0;s.bore=false;return no(s,'未注浆，提钻重来','Missed injection. Bit withdrawn')}
 let n=active(s,1)[0];if(!n)return false
 let p=s.ice.find(q=>dist(q,n)<1)
 if(p)p.gone=true
 if(s.mode===3&&s.ice.every(q=>q.gone)){for(let q of s.ice)if(q!==p)q.gone=false;ok(s,'新一层冰脉已露出','New ice layer exposed')}
 n.dead=true;n.on=false;s.bore=false;s.mat+=13;s.rev++;award(s);return true
 },
 task(s,t){return s.goal?t('维持抽水','Keep pumping'):seg(s)===2?t('前往封井点吹扫 · 需76压','Purge capped well · 76 kPa'):seg(s)===1&&!s.grout?t('24–47米注浆，52–81米封井','Inject 24–47 m, cap 52–81 m'):t('深钻至52–81米封井','Cap at depth 52–81 m')},
 win(s){return s.goal>0&&active(s,1).length>0},
 ui(s,t,b){
 if(s.goal)return ''
 if(seg(s)===2)return ride(s,t,b)+'<br>'+b('vent',t('吹扫 −15压 +67货','Purge −15 kPa +67 load'),at(s,s.target,8)?'prime':'')
 return (seg(s)===1&&!s.grout?b('grout',t('注浆 −14水 +45货','Inject −14 water +45 load'),s.drill>=24&&s.drill<48?'prime':'')+'<br>':'')+Math.floor(s.drill)+' / 82 m<br>'+b('bore',s.bore?t('停钻','Hold'):t('深钻','Bore'))+b('cap',t('封井','Cap'),s.drill>=52?'prime':'')},
}
stories[5]='运送组失联。黑匣信标被沙埋了，只能读到距离。比较四面回波，开车靠近，12米内才能看清。|The convoy went silent. Compare ranges in four directions to hunt its buried recorder. Visual lock within 12 m.'
const compass=[[0,-1],[1,0],[0,1],[-1,0]]
function sonar(s,d=12){return compass.map(([x,z])=>({x:s.car.x+x*d,z:s.car.z+z*d}))}
const echoes=s=>sonar(s).map(p=>round(dist(p,s.black)))
missions[5]={
 init(s){s.black=trip(s.stage*2.95+s.seed,62+seg(s)*18);s.lock=0},
 tick(s){
 if(s.goal)return
 if(age(s)>32&&age(s)<100)s.storm=6
 if(at(s,s.black,12)){s.target=s.black;s.lock+=.2;if(s.lock>3){award(s);s.target=s.black=null;s.storm=0}}
 else{s.target=null;s.lock=0}
 },
 action(s,k,i){if(k!='ping'||s.goal)return false;s.car.to=sonar(s,Math.min(29,dist(s.car,s.black)))[i];return true},
 task(s,t){return s.goal?t('黑匣已取回','Recorder safe'):t('向短距离移动，12米内留3秒','Follow short echoes. Hold 3s within 12 m')},
 ui(s,t,b){return s.goal?'':t('四向测距 m','Echoes m')+'<br>'+echoes(s).map((x,i)=>b('ping'+i,t('北东南西','NESW')[i]+x)+(i==1?'<br>':'')).join('')},
}
stories[6]='极冠长夜来临前给升空舱加水。两只热罐交替冷却，抽太狠会让制氧先停下来。|Fill the ascent pod before polar night. Alternate two hot tanks. Drain the water and oxygen stops first.'
missions[6]={
 init(s){s.need=3+seg(s);s.tanks=[0,0];s.blackout=false},
 tick(s){s.blackout=age(s)>=88&&age(s)<148+seg(s)*18;s.tanks=s.tanks.map(x=>Math.max(0,x-.2))},
 action(s,k,i){
 if(k!='melt'||s.goal>=s.need||s.tanks[i]>0)return false
 if(s.water<17||s.charge<80)return no(s,'需17水和80电','17 water and 80 charge required')
 s.water-=16;s.charge-=80;s.tanks[i]=60;award(s);return true
 },
 task(s,t){return t('交替加注 ','Refuel ')+counter(s)},
 ui(s,t,b){return (s.blackout?t('长夜','Dark'):age(s)<88?t('入夜 ','Dark in ')+Math.ceil(88-age(s))+'s':t('复明','Dawn'))+'<br>'+s.tanks.map((v,i)=>b('melt'+i,(i?'B ':'A ')+(v>0?Math.ceil(v)+'s':t('加注','Fill')))).join('')},
}
stories[7]='太阳粒子预警。开车接回坡上的巡检员，送进已接电的掩体。车上有人的时候别在外面耽搁。|Solar particle alert. Collect technicians and drive them to a powered shield. Keep exposure short.'
function rescue(s){s.target=s.goal>=s.need?null:trip(.75+s.stage*1.9+s.goal*2,68+seg(s)*11);s.rider=false;s.dose=0}
missions[7]={
 init(s){s.need=seg(s)+1;rescue(s)},
 tick(s){
 if(s.goal>=s.need)return
 if(age(s)>60&&age(s)%90<55)s.rad=5
 let bunker=active(s,5).sort((a,b)=>dist(a,s.car)-dist(b,s.car))[0]
 if(!s.rider&&at(s,s.target)){s.rider=true;ok(s,'已上车，送至掩体','Passenger aboard. Reach shelter')}
 if(!s.rider)return
 s.target=bunker?{x:bunker.x,z:bunker.z}:null
 if(at(s,bunker,8)&&s.power){award(s);rescue(s);return}
 s.dose+=s.rad?.72:.22
 if(s.dose>100){s.hp-=20;rescue(s);no(s,'超时，重新接人','Exposure too high. Retry rescue')}
 },
 task(s,t){return t('转运巡检员 ','Rescued ')+counter(s)},
 ui(s,t,b){return s.goal>=s.need?'':(s.rider?t('送进掩体 ','To shield ')+round(s.dose)+'%':t('到集合点','Pick up'))+'<br>'+ride(s,t,b)},
}
stories[8]='轨道台收到了船员的信号。三个旋钮有耦合，按下一个会带动右邻。调到目标代码，趁过顶时上传。|A crew signal! Each dial also turns its right neighbour. Match the code and transmit during a pass.'
export function tune(d,i){return d.map((x,j)=>(x+Number(j==i||j==(i+1)%3))%5)}
const windowTime=s=>age(s)%86
missions[8]={
 init(s){s.dials=[0,0,0];s.code=[[1,2,1],[2,1,3],[3,4,0]][seg(s)];s.uplink=0},
 tick(s){if(s.uplink>0){if(!s.power){s.uplink=0;s.extra=0;return}
 s.uplink=Math.round((s.uplink-.2)*5)/5;if(s.uplink<=0){award(s);s.extra=0}}},
 action(s,k,i){
 if(s.goal||s.uplink>0)return false
 if(k=='dial'){s.dials=tune(s.dials,i);return true}
 if(k=='transmit'){
 if(s.code.join()!=s.dials.join())return no(s,'代码不符','Code mismatch')
 if(windowTime(s)<40||windowTime(s)>74)return no(s,'等待卫星过顶','Wait for pass')
 s.extra=12;s.uplink=11;return true}
 return false
 },
 task(s,t){return s.goal?t('上行成功','Link confirmed'):t('联动旋钮　对准 ','Coupled dials　Match ')+s.code.join(' ')},
 ui(s,t,b){let q=windowTime(s);return s.goal?'':s.uplink>0?t('上传中 ','Sending ')+Math.ceil(s.uplink)+'s':s.dials.map((n,i)=>b('dial'+i,n,s.code[i]==n?'active':'')).join('')+'<br>'+b('transmit',q>=40&&q<=74?t('上传','Transmit'):t('过顶 ','Pass in ')+Math.ceil((126-q)%86)+'s')},
}
stories[9]='两只旧舱的缓冲瓶接近耗尽。切换分气阀给低压侧补气，两端都留在安全带。额外的电解器会很有用。|Two refuge buffers are almost empty. Route gas to the lower side and keep both in band. Consider a second electrolyser.'
function twins(s){return s.nodes.filter(n=>n.fixed)}
missions[9]={
 init(s){
 if(!s.stage)for(let x of [-23,23]){
 s.nodes.push({x,z:-3,k:7,on:true,p:67,live:true,fixed:true})
 s.pipes.push({a:0,b:s.nodes.length-1,x:x/2,z:-1.5,temp:15,flow:0,closed:false,reg:true});s.rev++}
 s.side=seg(s)%2;s.need=68+seg(s)*19;s.balance=0
 },
 tick(s){
 let pods=twins(s),d=Math.floor(age(s)/35)%2
 pods.forEach((n,i)=>{
 let line=s.pipes.find(e=>e.reg&&s.nodes[e.b]===n)
 let flow=line&&!line.closed&&!line.broken&&i==s.side&&s.power&&s.nodes[0].p>55?.72:0
 n.inflow=flow
 n.p=clamp(n.p+.2*(flow-(i==d?.39:.16)),0,100)
 s.nodes[0].p-=flow*.055
 })
 if(pods.every(n=>n.p>=54&&n.p<=82)){s.balance+=.2;s.goal=Math.floor(s.balance)}
 s.hazard=pods.some(n=>n.p<31)?.76:0
 },
 action(s,k,i){if(k=='val'){s.side=i;return true}return false},
 task(s,t){return t('两舱 54–82 kPa ','Both 54–82 kPa ')+counter(s)+' s'},
 ui(s,t,b){return t('分气阀','Manifold')+'<br>'+twins(s).map((n,i)=>b('val'+i,'AB'[i]+' '+(n.p<54?Math.floor(n.p):n.p>82?Math.ceil(n.p):round(n.p)),s.side==i?'active':'')).join('')+b('val2',t('停','Hold'),s.side==2?'active':'')},
}
stories[10]='高地坡壁开始滑塌。预报条带内的设备会被埋，逐个点迁移挪到安全侧，或等滑坡后重建。|The ridge is giving way. Evacuate equipment from the marked corridor or rebuild after the slide.'
export function threatened(s){
 if(s.l!=10||s.goal)return []
 return s.nodes.filter(n=>n.k&&Math.abs(n[s.axis]-s.lane)<6&&!n.dead)
}
export function relocate(s,n){
 let v={...n}
 for(let r=10;r<=50;r+=8)for(let a=0;a<12;a++){
 let z={x:Math.round(r*Math.cos(a*.524)),z:Math.round(r*Math.sin(a*.524))}
 if(Math.abs(z[s.axis]-s.lane)<7||s.nodes.some(o=>dist(o,z)<8))continue
 if(s.pipes.every(e=>s.nodes[e.a]==n?dist(z,s.nodes[e.b])<=35:s.nodes[e.b]!=n||dist(z,s.nodes[e.a])<=35))return z
 }
}
missions[10]={
 init(s){s.axis=seg(s)==1?'z':'x';s.lane=[11,-13,-8][seg(s)];s.fall=s.t+102-seg(s)*14},
 tick(s){
 if(s.goal||s.t<s.fall)return
 s.shake=5;s.storm=18
 for(let n of threatened(s)){n.dead=true;n.on=false;s.hp-=13;for(let p of s.pipes)if(s.nodes[p.a]==n||s.nodes[p.b]==n)p.broken=true}
 s.rev++;award(s)
 },
 action(s,k,i){let n=s.nodes[i];if(k!='move'||!threatened(s).includes(n))return false
 if(s.mat<4)return no(s,'迁移需4件','Move needs 4 parts')
 let p=relocate(s,n);if(!p)return no(s,'先拆除邻近设备','Clear adjacent space')
 if(n.k==1){p=s.ice.find(q=>!q.gone&&Math.abs(q[s.axis]-s.lane)>=7&&s.nodes.every(o=>dist(o,q)>=8)&&s.pipes.every(e=>s.nodes[e.a]==n?dist(q,s.nodes[e.b])<=35:s.nodes[e.b]!=n||dist(q,s.nodes[e.a])<=35));if(!p)return no(s,'需先拆井，换冰脉','Dismantle well and switch seam')}
 Object.assign(n,p)
 for(let e of s.pipes){let a=s.nodes[e.a],b=s.nodes[e.b];e.x=(a.x+b.x)*.5;e.z=(a.z+b.z)*.5}
 s.mat-=4;s.rev++;return true},
 task(s,t){return s.goal?t('滑坡已过','Slide passed'):t('撤出滑坡带 ','Evacuate strip ')+Math.ceil(s.fall-s.t)+'s'},
 ui(s,t,b){return threatened(s).map(n=>b('move'+s.nodes.indexOf(n),t('迁移 ','Move ')+'#'+s.nodes.indexOf(n)+' −4')).join('')},
}
stories[11]='只剩三次发射。第一级带走电池，第二级要光伏，最后一级得带上制氧设备。留一台给地面，或拆完立刻重建。|Three launches left. The first takes a battery, the second solar and the last an oxygen plant. Leave a spare or rebuild fast.'
const part=s=>[4,3,2][seg(s)]
missions[11]={
 init(s){s.fire=null},
 tick(s){if(s.fire!=null&&s.t-s.fire>14&&!s.goal){award(s);s.spare++}},
 action(s,k,i){
 if(k!='fire'||s.fire!=null)return false
 if(s.work<90||s.charge<360||s.nodes[0].p<75)return no(s,'需装载90、360电和75 kPa','Need 90 load, 360 charge and 75 kPa')
 let idx=s.nodes.findLastIndex(n=>n.k==part(s)&&n.live&&n.on)
 if(idx<1)return no(s,'缺少升空设备','Payload missing')
 s.fire=s.t;s.charge-=360;s.nodes[0].p-=24;s.shake=2
 s.nodes.splice(idx,1);s.pipes=s.pipes.filter(e=>e.a!=idx&&e.b!=idx)
 for(let p of s.pipes){if(p.a>idx)p.a--;if(p.b>idx)p.b--}s.rev++
 return ok(s,'发射！等待分离','Launched! Await separation')
 },
 task(s,t){return s.goal?t('分离完成','Separation confirmed'):t('装载90后发射 ','Launch at 90 load ')+t(['电池','光伏','电解器'][seg(s)],['Cell','Solar','O₂ plant'][seg(s)])},
 ui(s,t,b){return s.fire==null?Math.min(90,Math.floor(s.work))+' / 90　≥75 kPa<br>360 '+t('电 · −24压','charge · −24 kPa')+' '+b('fire',t('发射','Launch')):s.goal?'':'T + '+Math.floor(s.t-s.fire)},
}

export {times,echoes,windowTime,twins}
