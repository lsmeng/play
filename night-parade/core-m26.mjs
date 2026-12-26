import {ritual} from './oaths-m26.mjs'
import {ROUTES,road,glass,wall,thaw,bare,K as TUNE} from './quest-m26.mjs'
export const HZ=30,dt=1/HZ,PI=Math.PI,{sin,cos,hypot,atan2,min,max,abs,floor}=Math
export const clamp=(x,a,b)=>min(b,max(a,x)),dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),point=(x,z)=>({x,z})
export const items=[
['灯焰','Wick','每击加伤，灯火更快','Hotter, faster embers'],
['油纸','Oil','落纸变宽，击中油妖爆燃','Wider oil trail, volatile hits'],
['长风','Gale','扇得更远，缩短回气','Longer reach, less recovery'],
['甘雨','Rain','周期布雨，湿身缓行','Rain slows and conducts'],
['引雷','Arc','击中湿妖连锁放电','Lightning leaps through rain'],
['梵钟','Bell','每隔数秒震地定身','Periodic stunning toll'],
['回燕','Swift','穿阵更频繁，沿途伤敌','Quicker dash, cut through foes'],
['归心','Heart','提高命限，灯芯补血更多','More life and healing']]
// One plain line per card. Six English words at most.
export const brief=[['火球更强更频繁','Harder, more frequent hits'],['冲刺铺油 遇火炸','Dash leaves explosive oil'],['扇得更远更勤','Fan farther, more often'],['常下雨 妖变慢','Rain slows nearby foes'],['雷在湿妖间跳','Lightning jumps between wet foes'],['钟响定住近妖','Bell stuns nearby foes'],['冲得更勤 撞伤妖','Dash more often, wound foes'],['加命 马上回血','More life, heal now']]
export const fuse=[['扇风就着火','your fan sets fires'],['下雨就打雷','rain brings lightning'],['冲刺重击定身妖','dash hits stunned foes harder'],['连斩回命','kill chains heal you']]
// Foes of the first two nights that ask for something other than walking away.
export const odds={bomb:['胖灯笼','Bloat Lantern'],door:['门板鬼','Door Ghoul'],thief:['偷灯鬼','Lamp Thief'],gong:['敲锣妖','Gong Fiend'],drake:['纸龙','Paper Dragon']}
export const foes=[['团子鬼','Ember Imp'],['白狐','Pale Fox'],['青叶怪','Leaf Sprite'],['蛮鬼','Tusk Brute'],['伞妖','Umbrella Witch'],['夜蝠','Night Bat']]
export const fusions=[[1,2,'火龙卷','Firestorm','扇风直接点油','Fan ignites oil'],[3,4,'九霄','Tempest','雨落即传雷','Electric rain'],[5,6,'碎玉','Shatter','冲刺重击定身妖','Dash hits stunned foes harder'],[0,7,'长明','Beacon','每十二连击回一命','Heal 1 every 12 kills in a chain']]
// Only the first fusion sets the lantern's signature move.
export const arts=[
 ['焚舟','Fire raft','长风卷出游火，向前焚烧','Gale launches a traveling flame'],
 ['惊蛰','Cloudburst','踏纸落雷，附近群妖沾雨','Dash calls a local thunderstorm'],
 ['回响','Resonance','扇风再震钟，近敌定身','Gale rings a close stunning bell'],
 ['引灯','Wisp','每三十连击，引四盏灯穿敌','Every 30 in a chain fires four piercing lights']
]
export function firstArt(g){
 return fusions.findIndex(([a,b])=>g.bag[a]>=2&&g.bag[b]>=2)
}
// One table drives a whole night. Everything that used to hard-code 300 / 900 seconds reads it.
// SHORT is the first night (6 min). LONG is every other night, and any old checkpoint of night one.
const S=(at,k,note)=>({at,k,note})
export const SHORT={
 brisk:true,end:360,phases:[0,120,240],kings:[90,210,320],surge:1.5,ferry:[35,70],
 drafts:n=>n<2?18:n<5?24:28,
 // Something new every 15-45 s: runner, new foe, rite, king, new ground, brute.
 events:[S(33,'gold'),S(50,'foe',3),S(64,'rite'),S(90,'king'),S(120,'ground',1),S(148,'foe',5),S(180,'gold'),
 S(210,'king'),S(240,'ground',2),S(262,'foe',4),S(284,'brute'),S(320,'king')]
}
export const LONG={end:900,phases:[0,300,600],kings:[211,511,811],surge:2.4,ferry:[210,210],drafts:n=>n<3?32:72,events:[]}
const RIDE={...LONG,phases:[0,195,536],kings:[124,410,755]}
// Version 3: the first two nights bring something that changes how you fight every 15-60 s.
// Night one has two running orders, so the second try does not open like the first.
const first=(rites,...events)=>({...SHORT,fresh:true,rites,pool:[[24,2],[76,3],[160,5],[262,4]],events})
export const FIRST=[
first(0,S(33,'gold'),S(50,'odd','bomb'),S(68,'rite'),S(90,'king'),S(120,'ground',1),S(146,'odd','door'),S(176,'drake'),S(210,'king'),S(240,'ground',2),S(262,'foe',4),S(284,'brute'),S(320,'king')),
first(2,S(20,'rite'),S(48,'odd','gong'),S(76,'gold'),S(90,'king'),S(120,'ground',1),S(128,'odd','thief'),S(150,'odd','door'),S(172,'dark'),S(210,'king'),S(240,'ground',2),S(262,'foe',4),S(282,'drake'),S(320,'king'))]
export const ROAD={...RIDE,fresh:true,drafts:n=>n<9?26:54,events:[S(21,'raid'),S(48,'odd','thief'),S(82,'lane'),S(124,'king'),S(165,'odd','gong'),S(195,'ground',1),S(232,'dark'),S(285,'odd','bomb'),S(330,'drake'),S(372,'gold'),
S(410,'king'),S(450,'lane'),S(478,'odd','door'),S(536,'ground',2),S(582,'dark'),S(640,'brute'),S(690,'drake'),S(727,'gold'),S(755,'king'),S(800,'lane'),S(845,'last')]}
export const plan=g=>g.v===4?ROUTES[g.n]:g.v===3?g.n?ROAD:FIRST[g.alt||0]:g.v===2&&g.n===0?SHORT:g.n===1?RIDE:LONG
const NEW=g=>g.v>=3
// Seconds since the current ground began.
export const local=g=>g.t-(g.v===4?g.since||0:plan(g).phases[g.phase])
export function random(g){return (g.seed=(Math.imul(g.seed,1664525)+1013904223)>>>0)/4294967296}
export function start(n=0,mode=0,seed=123,kit=0,up=[0,0,0],alt=0){
 let g={v:n<1?3:n<5?4:2,n,mode,seed,initial:seed,kit,t:0,f:0,x:0,z:0,hp:100,cap:100,inv:0,dash:0,fan:0,dx:1,dz:0,run:0,en:[],fx:[],traps:[],targets:[],oil:[],pick:[],bag:[1,1,1,0,0,0,0,0],kills:0,peak:0,combo:0,chain:0,best:0,score:0,lv:0,seals:0,bosses:0,serial:0,shot:0,wave:0,phase:0,m:100,goal:0,flag:0,special:0,trail:[],next:14,stats:[0,0,0,0],reason:'',end:0}
 if(kit===1){g.bag[3]=g.bag[4]=1;g.bag[1]=0}
 if(kit===2){g.bag[5]=g.bag[6]=1;g.bag[2]=0}
 // Lamp-oil upgrades bought between runs: life, fire, pace.
 if(n<5){g.alt=n?0:alt%2;g.sync=0;g.last=-1;g.met={};g.beat=[0]}
 if(g.v===4){g.done=0;g.tally={hp:{}}}
 g.cap=g.hp=100+8*up[0];g.might=1+.07*up[1];g.pace=1+.03*up[2]
 return g
}
export function fx(g,k,p,r=1,d=.4,x=p.x,z=p.z,v=0){
 if(g.fx.length<540)g.fx.push({k,x:p.x,z:p.z,r,d,life:d,X:x,Z:z,v})
}
// The card that suits the way this run is going: finish the closest pair, then start the next one, then max them out.
// What the player leans on (fan or dash) and a per-run taste break the ties.
export const fits=g=>{
 const b=g.bag,lean=(g.dashes||0)*1.6>(g.fans||0)?2:0
 let best=null,top=-1
 fusions.forEach(([i,j],k)=>{
 if(b[i]>=4&&b[j]>=4)return
 const whole=b[i]>=2&&b[j]>=2,recent=g.last===i||g.last===j
 const s=(whole?.3:min(2,b[i])+min(2,b[j]))+(recent?.7:0)+(k===lean?.5:0)+(g.initial>>>k*4&7)*.2
 if(s>top){top=s;best=b[i]>=4?j:b[j]>=4?i:b[i]<=b[j]?i:j}
 })
 return best
}
// What a well suited card does at once: a blast in its own colour, then ten seconds of showing off.
function flourish(g,id){
 g.sync++;g.show={id,t:10,from:g.kills,before:g.recent?.length===301?g.kills-g.recent[0]:null,frame:g.f}
 g.inv=max(g.inv,.8);flare(g,id,7.5,20)
}
function flare(g,id,r,h){
 fx(g,'nova',g,r,.7,0,0,id)
 for(let e of g.en)if(!e.boss&&dist(e,g)<r){
 let d=dist(e,g)||1;if(!e.odd){e.vx=(e.x-g.x)/d*4;e.vz=(e.z-g.z)/d*4}e.st=max(e.st,.4)
 if(id===3||id===4)e.wet=5
 if(id<3)e.oil=2
 ignite(g,e,h*(1+g.t/260))
 }
}
function showing(g){
 const a=g.show,on=(...k)=>k.includes(a.id)
 if((a.t-=dt)<=0){if(a.frame==null)g.proof=null;g.show=null;return}
 g.fury=max(g.fury||0,.2)
 if(g.f%60===0&&a.t<9)flare(g,a.id,7.5,20)
 if(on(1,2))g.fan=max(0,g.fan-dt*1.6)
 if(on(1,5,6))g.dash=max(0,g.dash-dt*1.6)
 if(on(3,4)&&g.f%45===0){fx(g,'rain',g,8,1);for(let e of g.en)if(dist(e,g)<8)e.wet=5;arc(g,g,16)}
 if(on(5)&&g.f%60===0){fx(g,'bell',g,6.5,.8);for(let e of g.en)if(dist(e,g)<6.5){e.st=e.boss?.4:1.6;hit(g,e,12)}}
}
export function choose(g,i){
 if(!g.options||!g.options[i])return
 let id=g.options[i]-1;g.bag[id]++;g.lv++
 if(NEW(g)){g.last=id;if(i===g.fit)flourish(g,id);g.fit=-1}
 if(id===7)g.cap+=18
 if(!(g.art>=0)){
 g.art=firstArt(g)
 if(g.art>=0)g.awaken=2.8
 }
 heal(g,id===7?20:2);g.options=null
}
function heal(g,h){if(g.hp<g.cap)fx(g,'heal',g,1,.8,0,0,min(h,g.cap-g.hp));g.hp=min(g.cap,g.hp+h)}
function hurt(g,h,why,by=null){
 if(g.inv>0||g.run>0)return
 g.from=by?{x:by.x-g.x,z:by.z-g.z}:null;g.fromT=g.t
 g.hp-=h;if(g.tally){const k=by?.boss?'king':why;g.tally.hp[k]=(g.tally.hp[k]||0)+h}g.inv=1.35;g.hit=.36;g.lastHurt=g.f;fx(g,'hurt',g,2,.42,0,0,h)
 if(g.hp<=0){
 g.end=-1;g.reason=why
 // Kept for the result page: the killer, and how tight the ring was.
 g.killer=by&&{type:by.type??-1,odd:by.odd||'',boss:by.boss||0,mini:by.mini||0,x:by.x,z:by.z,ring:g.en.filter(e=>e.hp>0&&dist(e,g)<2.6).length}
 }
}
// Foes toughen faster than on the old first nights: a build that hangs together is what keeps up.
const KINGS=[0,380,1600,4200],HARD={from:75,0:.0085,1:.0006}
export function spawn(g,type,x,z,boss=0){
 if(g.lane&&!boss&&abs(z)>g.lane-.4){x=x<0?-17:17;z=clamp(z*.4,.5-g.lane,g.lane-.5)}
 let id=++g.serial,h=boss? g.v>1&&!g.n?(NEW(g)?KINGS:[0,300,620,1000])[boss]:(boss===3?1050:480)+g.t*.64 : (type===3?19:type===4?12:type===1?4:6)*(1+g.t/520)*(NEW(g)?1+max(0,g.t-HARD.from)*(HARD[g.n]??.0006):1)
 let e={x,z,id,type,boss,hp:h,cap:h,st:0,fire:0,wet:0,oil:0,flash:0,cd:boss?2:3+random(g)*4,spd:(boss?1.22:type===1?2.24:type===3?.77:1.13)*(.82+random(g)*.4+g.t*.00032),vx:0,vz:0,a:0}
 g.en.push(e);return e
}
// A door breaks once. Splinters stagger whoever was sheltering behind it.
function bash(g,e){
 e.door=0;g.bashed=(g.bashed||0)+1;fx(g,'crack',e,3,.6);if(g.v===4&&g.n===3)heal(g,TUNE[3].bash)
 for(let o of g.en)if(o!==e&&!o.boss&&dist(o,e)<3){o.st=1.3;o.oil=2}
}
// A bloated lantern goes off: ruin for the crowd, a bad burn for anyone standing on it.
function boom(g,e){
 e.hp=0;g.booms=(g.booms||0)+1;fx(g,'boom',e,3.7,.75)
 let n=g.kills
 if(g.v===4&&g.n===4&&g.stage?.ice)g.stage.ice.push({x:e.x,z:e.z,kind:'hole',r:2.2,label:'',born:g.t-1})
 for(let o of g.en)if(o!==e&&o.hp>0&&dist(o,e)<3.7){if(o.odd==='bomb'){o.fuse=min(o.fuse??.18,.18);continue}if(o.door)bash(g,o);o.oil=2;ignite(g,o,42)}
 g.kills++;g.score+=5;n=g.kills-n
 if(n>=6)fx(g,'tally',e,1,1.3,0,0,n)
 if(dist(g,e)<2.35)hurt(g,14,'boom',e)
}
// Reactions chip the final king's shell. With an art they expose the
// core to all damage for eight seconds, including ordinary wick shots.
function hit(g,e,h,k='hit',reaction=false){
 if(e.hp<=0||e.guard||e.bare>0)return
 if(e.odd==='bomb'){e.fuse??=1.25;e.flash=.11;return}
 if(e.door){
 if((h<24||e.armor)&&k!=='break'){e.flash=.07;if(g.f%12===0)fx(g,'clink',e,1,.25);return}
 bash(g,e)
 }
 if(g.might>1)h*=g.might
 if(g.sync)h*=1+(g.v===4?TUNE[g.n].sync:.11)*g.sync
 if(e.elite===2&&e.st<=0&&!e.oil)h*=.62
 if(e.boss){
 if(e.boss===3&&reaction&&g.art>=0){
 if(!e.open)fx(g,'bell',e,3.6,.7)
 e.open=8
 }
 if(e.boss===3&&!e.open){if(!reaction){if(!plan(g).brisk&&g.v!==4)return;h*=.4}else h*=plan(g).brisk||g.v===4?.6:.15}
 // Keep rapid strikes valuable. Only the individual hit is scaled, never DPS.
 if(k!=='break')h*=min(2.1,g.power||1)*(g.n<2?(e.boss===1?.36:.235):.43)*(reaction?1.55:1)
 if(!e.rage&&e.hp-h<=e.cap*.52){e.rage=1;e.cd=.25;e.spd*=1.32;fx(g,'bell',e,4)}
 }
 if(e.boss&&g.v===4&&g.n===4&&e.hp-h<=0){bare(g,e,fx);return}
 e.hp-=h;e.flash=.11
 if(h>.92&&(e.boss||e.id%9===0))fx(g,k,e,1,.46,0,0,Math.ceil(h))
 if(e.hp>0)return
 g.kills++
 if(e.gold){g.found=(g.found||0)+12;heal(g,8);fx(g,'coin',e,3,1.1,0,0,12)}
 if(e.mini){g.found=(g.found||0)+10;g.fuel=(g.fuel||0)+12;heal(g,15);fx(g,'bell',e,8,1);fx(g,'coin',e,3,1.1,0,0,10)}
 // Time guarantees a floor. Slaying spirits after the first draft adds fuel.
 if(g.lv>0)g.fuel=(g.fuel||0)+(e.boss?4:e.elite?.048:.0065)
 g.combo=g.chain>0?g.combo+1:1;g.chain=.32;g.best=max(g.best,g.combo)
 if(g.art===3&&g.combo%30===0)g.wisps=Number(g.wisps||0)+1
 if(g.hp<g.cap&&g.combo%12===0&&g.bag[0]>=2&&g.bag[7]>=2)heal(g,1)
 g.score+=g.combo>10?3:1
 if(e.odd)spoils(g,e)
 if(e.siege){g.m=min(100,g.m+2);g.goal++;heal(g,3)}
 if(e.boss){if(!g.n)for(let p of g.targets)p.link=false;g.bosses++;heal(g,20);if(g.v===4&&g.n===3)g.m=min(100,g.m+TUNE[3].mend);fx(g,'bell',e,11,1)}
 fx(g,'death',e,e.boss?3:1,.37,0,0,e.type)
}
function spoils(g,e){
 if(e.odd==='thief'){if(e.lamp)relight(g,true)}
 if(e.odd==='gong'){g.fuel=(g.fuel||0)+3;heal(g,6);fx(g,'bell',e,8,.9);for(let o of g.en)if(!o.boss&&dist(o,e)<8){o.st=2;o.rush=0}}
 if(e.odd==='drake'){
 fx(g,'boom',e,2.4,.6);for(let o of g.en)if(!o.odd&&!o.boss&&dist(o,e)<2.8)ignite(g,o,24)
 if(e.seg==null){g.found=(g.found||0)+14;g.fuel=(g.fuel||0)+12;heal(g,15);fx(g,'bell',e,9,1);fx(g,'coin',e,3,1.1,0,0,14)}
 else heal(g,1)
 }
}
function relight(g,won){
 g.dark=0;if(won){g.fury=8;fx(g,'bell',g,5,.7);heal(g,4);g.regained=(g.regained||0)+1}
}
function ignite(g,e,h){
 if(e.hp<=0||e.guard)return
 if(e.door&&h<24||e.odd==='bomb'){hit(g,e,h);return}
 let fuel=e.oil>0;e.oil=0
 if(e.elite===1&&!fuel){hit(g,e,h);return}
 if(!e.fire||fuel){e.fire=2.4;g.stats[0]++}
 if(fuel){fx(g,'burst',e,2.5,.45);g.stats[1]++}
 hit(g,e,h+(fuel?8+g.bag[1]*3:0),'hit',fuel)
}
function arc(g,p,h){
 let at=p,a=6+g.bag[4]*4
 while(a--){
 let t=null,r=32
 for(let e of g.en){if(e.hp<=0||!e.wet||e===at)continue
 let d=(at.x-e.x)**2+(at.z-e.z)**2;if(d<r){t=e;r=d}}
 if(!t)break
 fx(g,'arc',at,1,.32,t.x,t.z);g.stats[2]++;t.wet=0;t.st=.55;hit(g,t,h,'hit',true);at=t
 }
}
function fan(g,x,z){
 let b=g.bag,r=8+b[2]*1.4,l=hypot(x,z)||1;x/=l;z/=l
 g.fans=(g.fans||0)+1
 g.fan=3.7-.44*b[2];fx(g,'fan',g,r,.55,x,z)
 let burn=b[1]>=2&&b[2]>=2
 for(let e of g.en)if(e.fire&&dist(e,g)<r)burn=true
 for(let e of g.en){
 let d=dist(e,g)
 if(d>r||d>2.3&&(e.x-g.x)*x+(e.z-g.z)*z<d*.30)continue
 if(!e.boss){let k=e.odd==='bomb'?17:e.door||e.odd==='drake'?3:10;e.vx=x*k;e.vz=z*k}
 if(e.boss&&g.v===4&&g.n===3){e.vx=x*13;e.vz=z*13;e.st=max(e.st,.45)}
 if(e.odd==='bomb')e.fuse=min(e.fuse??.85,.85)
 if(e.lamp)e.hp=min(e.hp,1)
 if(burn){if(b[1]>=2&&b[2]>=2)e.oil=max(e.oil,.8);ignite(g,e,6+b[2]*3)}
 else hit(g,e,6+b[2]*2)
 }
 if(burn)fx(g,'flare',g,r,.62,x,z)
 // Standing water carries a spark: fanning a crowd in the flood sends lightning through it.
 if(g.flood){let n=0;for(let e of g.en)if(e.wet&&e.hp>0&&n<2&&dist(e,g)<r&&(e.x-g.x)*x+(e.z-g.z)*z>0){n++;arc(g,e,12);g.sparks=(g.sparks||0)+1}}
 if(g.art===0)g.raft={x:g.x,z:g.z,dx:x,dz:z,time:0}
 if(g.art===2){
 fx(g,'bell',g,5.5,.55)
 for(let e of g.en)if(dist(g,e)<5.5){g.stats[3]++;e.st=e.boss?.28:1.4;hit(g,e,5,'hit',true)}
 }
}
function signature(g){
 if(g.raft){
 let a=g.raft
 a.time++;a.x+=a.dx*.31;a.z+=a.dz*.31
 if(a.time%4===1)for(let e of g.en)if(dist(e,a)<2.4)ignite(g,e,7)
 if(a.time>=45)g.raft=null
 }
 if(g.wisps){
 const groups=Number(g.wisps);g.wisps=0
 for(let e of g.en)if(e.boss&&dist(g,e)<7)hit(g,e,12*groups,'hit',true)
 for(let i=0;i<4*groups;i++){
 let a=i*PI/2+g.t+floor(i/4)*PI/(2*groups),x=cos(a),z=sin(a)
 fx(g,'wisp',g,1,.68,g.x+x*13,g.z+z*13)
 for(let e of g.en){
 let dx=e.x-g.x,dz=e.z-g.z,d=dx*x+dz*z
 if(d>0&&d<13&&abs(dz*x-dx*z)<1.22)hit(g,e,16,'hit',true)
 }
 }
 }

}
function lamp(g,p){
 let l=hypot(p.x,p.z)||1,x=-p.x/l,z=-p.z/l
 if(g.phase===1&&p.z){x=0;z=-Math.sign(p.z)}
 if(p.link){
 let king=g.en.find(e=>e.boss&&e.hp>0)
 if(king){
 shatter(g,king,.115)
 g.traps=g.traps.filter(t=>!t.link)
 }
 p.link=false
 }
 g.goal++;g.seals++;if(g.hp<.7*g.cap)heal(g,1);p.cd=g.phase===1?20:plan(g).brisk?10:13
 let end=point(p.x+x*34,p.z+z*34)
 fx(g,'road',p,2,1.3,end.x,end.z)
 for(let e of g.en)if(abs((e.x-p.x)*z-(e.z-p.z)*x)<2.3){e.oil=2;ignite(g,e,44)}
}
function reward(g,p,value=2){
 g.goal++;heal(g,value);g.score+=55
 fx(g,'bell',p,5,.55)
 for(let e of g.en)if(dist(e,p)<5){e.st=1.25;hit(g,e,19)}
}
function shatter(g,king,ratio){
 king.st=1.85
 hit(g,king,king.cap*ratio,'break',true)
 fx(g,'bell',king,6,1)
}
function ride(g){
 // Five tracks. Slalom, staggered pairs and then head-on carts.
 let length=[221,193,169][g.phase],frame=g.f-[0,195*30,536*30][g.phase],s=(frame%length)/length,j=floor(frame/length)
 if(!g.cart||g.change||frame%length===0){
 let lane=((j*3+floor(j/3)+1)%5-2)*3.1
 g.cart={x:-7,z:lane,old:g.cart?.z||0,pass:false,gate:lane}
 if(g.phase===1)g.cart.gate=clamp(lane+3.1*(lane>0?-1:1),-6.2,6.2)
 }
 let a=g.cart
 if(g.lane)a.gate=clamp(a.gate,-2.4,2.4)
 a.z=a.old+(a.gate-a.old)*clamp(s*2,0,1)
 a.wall=17-s*34
 if(g.phase===1&&s>.58)a.z=a.gate+(a.z-a.gate)*(1-s)+(clamp(a.gate+3.1,-6.2,6.2)-a.gate)*clamp((s-.58)*4,0,1)
 g.x=clamp(g.x,-12,12)
 let dx=g.x-a.x,dz=g.z-a.z
 if(abs(dx)<1.98&&abs(dz)<1.52){
 if(1.98-abs(dx)<1.52-abs(dz))g.x=a.x+(dx<0?-1.98:1.98)
 else g.z=clamp(a.z+(dz<0?-1.52:1.52),-(g.lane||8.4),g.lane||8.4)
 }
 if(abs(g.x-a.wall)<.75&&!a.pass){
 a.pass=true
 if(abs(g.z-a.gate)<1.86){
 reward(g,g,4);g.m=min(100,g.m+(NEW(g)?9:5))
 let king=g.en.find(e=>e.boss===2&&e.hp>0)
 if(king)shatter(g,king,.09)
 }
 else if(!g.run){hurt(g,NEW(g)?8:11,'wall');g.m-=NEW(g)?4:7}
 }
 if(g.f%90===0&&dist(a,g)<4.5){fx(g,"bell",a,4);for(let e of g.en)if(dist(e,a)<4){e.st=1.4;hit(g,e,13)}}
 if(g.f%60===0){
 let pressure=g.en.filter(e=>dist(e,a)<3&&e.hp>0).length
 g.m=max(0,g.m-(NEW(g)?.8:1.1)-min(NEW(g)?4:6,pressure*(NEW(g)?.34:.48)))
 if(pressure>2)fx(g,'burst',a,2)
 }
 if(dist(a,g)<4.5)g.m=min(100,g.m+dt*.97)
 else g.m-=dt*(NEW(g)?.42:.58)
 if(g.phase===2){
 a.rival=point(17-34*((s+.43)%1),-a.gate)
 if(dist(g,a.rival)<1.44)hurt(g,12,'cart')
 }
 if(g.lane)a.z=clamp(a.z,.9-g.lane,g.lane-.9)
 if(g.m<=0){g.end=-1;g.reason='cart'}
 g.targets=[{x:-5,z:a.z,kind:'gap',r:2.8}]
}
function crossing(g,u){
 let T=plan(g),frame=Math.round(local(g)*HZ)
 g.focus=null;g.urgent=false
 if(!g.phase||frame>=T.ferry[g.phase-1]*HZ||g.t>=T.end){g.ferry=null;return}
 let i=floor(frame/1050),j=frame%1050
 let a=g.ferry
 if(!a||a.i!==i||a.phase!==g.phase){
 a=g.ferry={i,phase:g.phase,step:0,side:i%2?-1:1}
 }
 if(a.done)return
 const tide=g.phase===1
 a.left=(tide?750-j:900-j)*dt
 if(a.left<=0){
 a.done=-1;g.missed=(g.missed||0)+1
 for(let k=-1;k<=1;k++)trap(g,point(-16,g.z+k*3),1,1.65,point(16,g.z+k*3))
 return
 }
 if(tide){
 let sign=a.step?-a.side:a.side
 a.x=sign*(i>=2?8*cos(j*.004):8)
 a.z=sign*(i>=2?5*sin(j*.004):i%2?-4:4)
 if(dist(a,g)<1.8){
 if(a.step===0){
 a.step=1;fx(g,'bell',a,3);a.x=-a.x;a.z=-a.z
 }else a.done=1
 }
 }else{
 // The last four skiffs weave, then reverse once under the eclipse.
 let f=j/900
 a.x=a.side*(14-28*f+(i>=4?4*sin(f*PI*4):0))
 a.z=i<2?(i?4:-4):sin(j*.007+i*2)*5
 if(u.fan&&!g.fan&&dist(a,g)<4.5)a.done=1
 }
 if(a.done){
 g.crossings=(g.crossings||0)+1;g.fury=12;reward(g,a,6)
 fx(g,tide?'arc':'road',a,3,1,-a.x,-a.z)
 for(let e of g.en)if(!e.boss){
 if(tide){e.wet=5;e.st=2;hit(g,e,23)}
 else {e.oil=2;ignite(g,e,22)}
 }
 }else {g.focus=a;g.urgent=true}
}
function terrain(g,u){
 if(g.n===1)return g.v===4?road(g,api):ride(g)
 if(g.n>1)return special(g,u)
 crossing(g,u)
 if(!g.targets.length||g.change)g.targets=[{x:-7,z:0,cd:0},{x:7,z:0,cd:0},...(g.phase===1?[{x:0,z:-6,cd:0},{x:0,z:6,cd:0}]:[])]
 for(let [i,p] of g.targets.entries()){
 let a=g.phase===2?g.t*.26:0
 if(i<2){p.x=(i?7:-7)*cos(a);p.z=(i?5:-5)*sin(a)}
 p.cd=max(0,p.cd-dt)
 if(!p.cd&&dist(p,g)<1.45)lamp(g,p)
 }
}
// Spirits per second on the short night. A few to learn on, then a steady climb.
const ramp=[[0,4],[6,7],[14,10],[30,11],[60,12],[90,12],[120,13],[240,17],[360,19]]
function crowd(s){
 let i=ramp.findLastIndex(p=>s>=p[0]),[a,x]=ramp[i],[b,y]=ramp[i+1]||[a+1,x]
 return x+(y-x)*min(1,(s-a)/(b-a))
}
// Newcomers are common right after they are announced, then settle in.
function kind(g,s){
 const r=random(g),pool=[0,1]
 if(NEW(g)){for(let [at,k] of FIRST[0].pool)if(s>at)pool.push(k);return pool[floor(r*pool.length)]}
 if(s>24)pool.push(2)
 for(let e of SHORT.events)if(e.k==='foe'&&s>=e.at){if(s<e.at+12&&r<.45)return e.note;pool.push(e.note)}
 return pool[floor(r*pool.length)]
}
function wave(g){
 let s=g.t,b=floor(s/30),r=random(g)*6.28
 let T=plan(g),short=!!T.brisk,surge=s%30>22&&(!short||s>30),count0=0
 if(short){
 // Packs, not a closed ring: something to fan, and a gap to run through.
 g.side=(g.side??r)+(surge?1.1:2.4)
 // Whoever stands there doing nothing draws the whole street.
 if(g.still>3&&s>5)count0=20
 }
 let count=min(535-g.en.length,count0+Math.ceil((short?crowd(s):s<9?3:(g.n===0&&s<180?8:6)+s/55)*(surge?short&&s>60?2:T.surge:1)*(g.mode?1.22:1)*(g.show?1.6:1)*(g.v===4?TUNE[g.n].crowd:1)))
 for(let i=0;i<count;i++){
 let a=short?(count0&&i<20?i/20*6.28:g.side+(random(g)-.5)*(surge?1.5:.9)):b%4===0?random(g)*6.28:b%4===1?r+i*.07:b%4===2?i%2*PI+r+random(g)*.46:i/count*6.28
 let x=17*cos(a),z=10*sin(a),type=short?kind(g,s):random(g)<.26?0:(1+floor(random(g)*min(5,2+floor(s/44))))
 let e=spawn(g,type,x,z)
 if((g.n<2||g.v===4)&&g.t>(short?125:88)&&i%(short?12:7)===0){
 e.elite=1+floor(g.t/100)%3;e.hp=e.cap=e.hp*2.5
 }
 }
 g.peak=max(g.peak,g.en.length)
}
function trap(g,p,r,life=1.4,end=null){
 g.traps.push({x:p.x,z:p.z,r,life,d:life,X:end?.x,Z:end?.z,by:g.cast??null})
}
// First night: a fireball bursts and sets fire to the few standing next to its target.
function splash(g,p,h){
 let left=1+g.bag[0]
 for(let e of g.en)if(left&&e!==p&&e.hp>0&&!e.boss&&(e.x-p.x)**2+(e.z-p.z)**2<3){left--;ignite(g,e,h)}
}
export function nearLine(g,a){
 if(a.X==null)return dist(g,a)
 let x=a.X-a.x,z=a.Z-a.z,t=clamp(((g.x-a.x)*x+(g.z-a.z)*z)/(x*x+z*z||1),0,1)
 return hypot(g.x-a.x-x*t,g.z-a.z-z*t)
}
function curse(g,e){g.cast={type:e.type,boss:e.boss};cast(g,e);g.cast=null}
function cast(g,e){
 let k=e.boss?g.n:0
 if(k===6){
 for(let i=0;i<3;i++)trap(g,point(g.x+g.dx*i*2.4,g.z+g.dz*i*2.4),2.15,1.3+i*.51)
 }
 if(k===7){
 for(let i=-2;i<=2;i++)if(i!==floor(g.t/4)%5-2)trap(g,point(-16,i*3.6),1.4,1.85,point(16,i*3.6))
 }
 if(k===8)for(let p of g.targets)trap(g,p,1.3,1.46,point(g.x*1.6,g.z*1.6))
 if(k===9){
 for(let j=0;j<5;j++)spawn(g,5,e.x+sin(j*1.25)*2,e.z+cos(j*1.25)*2)
 trap(g,g.stage.door,2.4,1.5)
 }
 if(k===10){
 let a=g.t
 for(let j=0;j<4;j++){let b=a+j*PI/2;trap(g,e,1,1.65,point(e.x+20*cos(b),e.z+20*sin(b)))}
 }
 if(k===11){
 let p=g.stage.body
 for(let i=0;i<6;i++)trap(g,point(p.x+5*cos(i*1.047+g.t),p.z+5*sin(i*1.047+g.t)),1.95,1.5)
 trap(g,g,1.6,1.1)
 }
 if(k===0&&e.boss===2){
 // One lantern feeds a scythe. Break the tether to stop the entire cast.
 let p=g.targets.find(p=>p.link)
 if(!p){p=g.targets[floor(g.t/7)%g.targets.length];p.link=true;p.cd=0}
 const a=atan2(g.z-p.z,g.x-p.x)
 for(let i of (e.rage?[-1,0,1]:[-1,0])){
 let b=a+.48*i
 trap(g,p,.94,2,point(p.x+cos(b)*29,p.z+sin(b)*29))
 g.traps.at(-1).link=true
 }
 return
 }
 if(k===0&&e.boss===3){
 // Lantern satellites orbit the king. A dash through either turns it against him.
 for(let p of e.moons||[])if(!p.cd)trap(g,p,1,1.66,point(g.x,g.z))
 if(e.rage)trap(g,g,2,1.35)
 return
 }
 if(k===0&&e.boss&&e.hp<e.cap*.52){
 let a=g.t
 for(let i=0;i<6;i++){a+=1.047;trap(g,point(g.x+cos(a)*3,g.z+sin(a)*3),1.48,1.65)}
 }else if(k===0){trap(g,g,e.boss?3:1.55);if(e.boss>1)trap(g,point(g.x+g.dx*4,g.z+g.dz*4),2)}
 if(k===1){
 if(e.boss===2){
 // Mounted archers bracket the wagon. Clean gate crossings stagger the rider.
 for(let j=-1;j<=1;j++)if(j||e.rage)trap(g,point(g.cart.x+3*j,-10),.87,1.18+.32*(1+j),point(g.cart.x+3*j,10))
 for(let i of [-1,1])spawn(g,1,12,g.cart.gate+i*1.4).raider=true
 }else{
 e.charge=g.z;e.windup=1.55;e.sign=g.x>e.x?1:-1
 if(e.boss===3){
 let gap=g.cart.gate
 for(let i=-2;i<=2;i++)if(abs(i*3.1-gap)>1)trap(g,point(-16,i*3.1),1.18,2.1,point(16,i*3.1))
 }else if(e.rage)trap(g,point(g.x,-10),1,1.7,point(g.x,10))
 }
 }
 if(k===2)for(let i=0;i<7;i++)trap(g,point(i*4-12,sin(g.t+i)*5),2)
 if(k===3)for(let i=0;i<5;i++)trap(g,e,1,1.5,point(-15+i*7,9))
 if(k===4)for(let i=0;i<9;i++)trap(g,point(g.x+cos(i*.7)*4,g.z+sin(i*.7)*4),1.6)
 if(k===5){trap(g,point(-16,g.z),1.4,1.6,point(16,g.z));trap(g,point(g.x,-9),1.4,1.6,point(g.x,9))}
}
function pulse(g){
 let b=g.bag
 if(b[3]&&g.f%((7-b[3])*30)===0){
 fx(g,'rain',g,9,1.45)
 for(let e of g.en)if(dist(e,g)<9)e.wet=5
 if(b[4]>=2&&b[3]>=2)arc(g,g,22)
 }
 if(b[5]&&g.f%((10-b[5])*30)===0){
 fx(g,'bell',g,6+b[5],.85)
 for(let e of g.en)if(dist(e,g)<6+b[5]){g.stats[3]++;e.st=e.boss?.55:2.5;hit(g,e,6*b[5])}
 }
 // Snapshot before spreading so propagation takes time
 let burning=g.en.filter(e=>e.fire>0&&e.hp>0)
 for(let e of burning){
 hit(g,e,1+b[0]*.55)
 for(let v of g.en)if(!v.fire&&v.hp>0&&(v.x-e.x)**2+(v.z-e.z)**2<(v.oil?10:2.15)){ignite(g,v,2);break}
 }
}
// Each odd foe has one habit. Returns true when it has taken its own step.
function habit(g,e){
 const d=dist(e,g),k=e.odd
 if(k==='drake')return true
 if(k==='bomb'){
 if(e.fuse==null&&d<2.7)e.fuse=1.25
 if(e.fuse!=null&&(e.fuse-=dt)<=0){boom(g,e);return true}
 }
 if(k==='gong'){
 e.beat=(e.beat??1.6)-dt
 if(e.beat<=0){e.beat=4.6;fx(g,'gong',e,9,.8);for(let o of g.en)if(!o.boss&&o!==e&&dist(o,e)<9.5)o.rush=2.3}
 let a=atan2(e.z-g.z,e.x-g.x),v=d<7?-1:d>9?1:0
 e.a=a+PI/2;e.a=atan2(g.x-e.x,g.z-e.z)
 if(!e.st){e.x+=(-cos(a)*v*2-sin(a)*.5)*dt;e.z+=(-sin(a)*v*2+cos(a)*.5)*dt}
 }
 if(k==='thief'){
 if(!e.lamp){
 if(d<.95&&!g.run&&!g.dark){e.lamp=12;g.dark=1;fx(g,'dash',g,2,.5);g.from={x:e.x-g.x,z:e.z-g.z};g.stolen=g.t}
 else if(!e.st){e.a=atan2(g.x-e.x,g.z-e.z);e.x+=(g.x-e.x)/(d||1)*3.7*dt;e.z+=(g.z-e.z)/(d||1)*3.7*dt}
 }else{
 if((e.lamp-=dt)<=0){relight(g,false);e.hp=0;fx(g,'dash',e,2);return true}
 if(d<1.35){hit(g,e,1e4);return true}
 let a=atan2(e.z-g.z,e.x-g.x)+.7*sin(g.t*.9+e.id),lim=(g.lane||8.6)-1
 if(abs(e.x)>12||abs(e.z)>lim)a=atan2(-e.z*1.6,-e.x)+(e.id%2?.8:-.8)
 if(!e.st){e.a=PI/2-a;e.x+=cos(a)*3.5*dt;e.z+=sin(a)*3.5*dt}
 }
 }
 if(k!=='thief'&&k!=='gong')return false
 e.x=clamp(e.x+e.vx*dt,-14.5,14.5);e.z=clamp(e.z+e.vz*dt,-9.5,9.5);e.vx*=.9;e.vz*=.9
 for(let q of ['st','fire','wet','oil','flash'])e[q]=max(0,e[q]-dt)
 return true
}
// The paper dragon: a head that circles in, a body that follows its track. Only the last joint can be burned.
function coil(g){
 const w=g.wyrm,body=g.en.filter(e=>e.odd==='drake'&&e.hp>0),head=body.find(e=>e.seg==null)
 if(!head){for(let e of body)e.hp=0;g.wyrm=null;return}
 const age=g.t-w.t;let last=null
 for(let e of body)if(e.seg!=null&&(!last||e.seg>last.seg))last=e
 const p=g.cart&&!g.lane?g.cart:g,r=w.leave?26:max(3.7,8-age*.16)
 if(age>45)w.leave=true
 w.a+=w.s*dt*(age<2?.4:.92)
 let lim=(g.lane||8.8)-.5,X=clamp(p.x+cos(w.a)*r*1.25,-30,30),Z=clamp(p.z+sin(w.a)*r*.9,-lim,lim)
 if(w.leave){X=26*Math.sign(head.x||1);Z=head.z;if(abs(head.x)>19){for(let e of body)e.hp=0;g.wyrm=null;return}}
 let dx=X-head.x,dz=Z-head.z,l=hypot(dx,dz)||1,v=min(l,(head.st?2.6:6.4)*dt)
 head.x+=dx/l*v;head.z+=dz/l*v;head.a=atan2(dx,dz)
 w.path.unshift(head.x,head.z);w.path.length=min(w.path.length,260)
 for(let e of body){
 for(let q of ['st','fire','oil','flash','wet'])e[q]=max(0,e[q]-dt)
 e.vx=e.vz=0;e.guard=last?e!==last:false
 if(e.guard)e.fire=0
 if(e.seg==null)continue
 // Keep joints a fixed distance apart along the track, whatever the head's pace.
 let need=1.02*(e.seg+1),i=0
 while(i+3<w.path.length&&need>0){need-=hypot(w.path[i]-w.path[i+2],w.path[i+1]-w.path[i+3]);i+=2}
 e.a=atan2(w.path[max(0,i-2)]-w.path[i],w.path[max(1,i-1)]-w.path[i+1]);e.x=w.path[i];e.z=w.path[i+1]
 }
 for(let e of body)if(dist(e,g)<(e.seg==null?1.25:.85)&&age>1)hurt(g,9,'claw',e)
}
function loose(g,n){
 const side=random(g)<.5?-1:1,z=(random(g)-.5)*6,hp=(g.n?46:34)*(1+g.t/900)
 g.wyrm={t:g.t,a:side>0?0:PI,s:side*(random(g)<.5?-1:1)>0?1:-1,path:[]}
 for(let i=0;i<60;i++)g.wyrm.path.push((16+i*.2)*side,z)
 for(let i=-1;i<n;i++){let e=spawn(g,0,(16+i)*side,z);e.odd='drake';e.hp=e.cap=i<0?hp*2.2:hp;if(i>=0)e.seg=i}
}
function move(g,e){
 if(g.lane&&!e.boss&&e.odd!=='drake'&&abs(e.z)>g.lane+.5){fx(g,'splash',e,1,.6);e.door=0;if(e.odd==='bomb')e.hp=0;else hit(g,e,1e5);g.fell=(g.fell||0)+1;return}
 if(e.odd&&habit(g,e))return
 if(e.boss===3&&g.n===0){
 e.moons??=[{cd:0},{cd:0},{cd:0}]
 for(let [i,p] of e.moons.entries()){
 let a=g.t*.85+i*2*PI/3
 p.x=e.x+cos(a)*4.8;p.z=e.z+sin(a)*4.8;p.cd=max(0,p.cd-dt)
 if(!p.cd&&dist(p,g)<1.64){
 if(g.run){p.cd=8;shatter(g,e,.115);fx(g,'arc',p,1,.4,e.x,e.z)}
 else hurt(g,9,'claw',{x:p.x,z:p.z,type:0,boss:3})
 }
 }
 }
 const march=e.siege||e.boss&&g.v===4&&g.n===3&&e.gate!=null
 if(e.swing>0)e.swing-=dt
 let x=(march?e.gate:g.x)-e.x,z=(march?7.6:g.z)-e.z,d=hypot(x,z)||.01
 if(e.raider){
 x=g.cart.x-e.x;z=g.cart.z-e.z;d=hypot(x,z)||.01
 if(d<1.35){g.m-=1.5;if(g.tally)g.tally.raid=(g.tally.raid||0)+1.5;e.hp=0;fx(g,'burst',e,2);return}
 }
 if(e.boss===3)e.open=max(0,(e.open||0)-dt)
 if(e.gold){
 // The runner keeps its distance, slides along the rail, and slips away after 14 s.
 e.gold-=dt;if(e.gold<=0){e.hp=0;fx(g,'dash',e,2);return}
 let a=atan2(e.z-g.z,e.x-g.x)+(d<4?0:1.2*sin(g.t*.9+e.id)),near=d<7?1:.35
 if(abs(e.x)>12.5||abs(e.z)>7)a=atan2(-e.z-g.z*.6,-e.x-g.x*.6)
 x=cos(a)*near;z=sin(a)*near;d=1
 }
 e.cd-=dt;e.flash=max(0,e.flash-dt);if(e.rush>0)e.rush-=dt
 e.st=max(0,e.st-dt);e.fire=max(0,e.fire-dt);e.wet=max(0,e.wet-dt);e.oil=max(0,e.oil-dt)
 if(!e.st){
 let k=e.spd*(e.rush>0?2:1)*(e.fuse!=null?.62:1)*(e.wet?.6:1)*(g.stealth&&!e.boss?(d<5?-.25:.47):1),j=(!e.boss&&e.type===2?.72: .16)*sin(g.t*2+e.id)
 if(e.elite===3&&d>3&&g.t%5<1.4)k*=2.6
 if(e.type===4&&!e.boss&&d<6)k*=.13
 if(e.type===5&&!e.boss&&e.cd<.65)k*=3
 if(e.boss&&g.n===1){
 if(e.windup>0){e.windup-=dt;k=0;e.z+=(e.charge-e.z)*.07;if(e.windup<=0)e.gallop=1}
 else if(e.gallop){k=0;e.x+=e.sign*.48;if(abs(e.x)>12){e.gallop=0;e.x=clamp(e.x,-12,12)}}
 else k*=.74
 }
 if(march&&e.boss&&d<1.9)k=0
 e.a=e.gallop?e.sign*PI/2:atan2(x,z)
 e.x+=((x-z*j)*k/d+e.vx)*dt;e.z+=((z+x*j)*k/d+e.vz)*dt
 if(e.cd<=0){
 if(e.boss||!g.stealth&&e.type===4&&d<10&&g.traps.length<3)curse(g,e)
 e.cd=e.boss?3.6-e.boss*.5:6
 }
 if(!e.siege&&!e.gold&&e.odd!=='bomb'&&(e.raider||march?dist(e,g):d)<(e.boss?(g.cart?2.14:1.6):e.mini?1.5:e.type===3?.94:.72))hurt(g,e.boss?13:e.mini?11:!plan(g).brisk?7:g.still>8?10:8,'claw',e)
 }
 e.vx*=.9;e.vz*=.9
 if(g.f%4===0&&g.bag[1])for(let p of g.oil)if((e.x-p.x)**2+(e.z-p.z)**2<(1+g.bag[1]*.3)**2){e.oil=3;break}
}
// ev counts what already happened, so a checkpoint never repeats or skips one.
const band=(g,side)=>{const z=g.lane?g.lane-.6:7;return [side*15.5,(random(g)-.5)*2*z]}
function arrive(g,k,n){
 const side=random(g)<.5?-1:1,[x,z]=band(g,side);g.met[k]??=g.t
 for(let i=0;i<n;i++){
 let e
 if(k==='bomb'){e=spawn(g,0,x+i*1.4*side,clamp(z+(i%2?2.6:-2.6)*(g.lane?.4:1),-8,8));e.hp=e.cap=30;e.spd=2.05}
 if(k==='door'){let w=g.lane?1.35:1.55;e=spawn(g,3,x,clamp(z*.5+(i-(n-1)/2)*w,-8.4,8.4));e.door=1;e.hp=e.cap=16*(1+g.t/520);e.spd=1.5;if(g.v===4&&g.n===3){e.siege=true;e.gate=0;e.toll=4;e.z=-8.5+i%2;e.x=(i-(n-1)/2)*2.2}}
 if(k==='thief'){e=spawn(g,1,x,z);e.hp=e.cap=40+g.t*.12}
 if(k==='gong'){e=spawn(g,4,x*.95,z+(i?3:0));e.hp=e.cap=70+g.t*.35}
 e.odd=k
 }
}
// Once met, they keep turning up in ones and twos and mix with each other.
function squads(g){
 const known=Object.keys(g.met).filter(k=>odds[k]&&k!=='drake'&&g.t-g.met[k]>14);if(!known.length||g.dawn)return
 const king=g.en.some(e=>e.boss),k=known[floor(random(g)*known.length)],n=g.en.filter(e=>e.odd===k&&!e.armor).length
 if(k==='bomb'&&n<4)arrive(g,k,king?1:2+(g.t>280?1:0))
 if(k==='door'&&n<5)arrive(g,k,king?2:4)
 if(k==='thief'&&!n&&!king&&g.f%720===240)arrive(g,k,1)
 if(k==='gong'&&!n)arrive(g,k,1)
}
const LANE=4.5
// Bridge, tunnel and flood: the ground itself changes for a while.
function weather(g){
 if(g.laneOn){
 const age=g.t-g.laneOn,left=g.laneOff-g.t
 g.lane=left<=0?0:age<2.2?8.6-(8.6-LANE)*age/2.2:left<1.2?LANE+(8.6-LANE)*(1-left/1.2):LANE
 if(left<=0)g.laneOn=0
 }
 if(g.duskOff){g.dusk=clamp(min(g.t-g.duskOn,g.duskOff-g.t)/1.6,0,1);if(g.t>=g.duskOff)g.duskOff=g.dusk=0}
 g.flood=g.n===0&&g.phase===1?min(1,local(g)/3):0
 if(g.flood)for(let e of g.en)if(!e.boss&&abs(e.z)>4)e.wet=max(e.wet,.7)
}
function happen(g,e){
 const side=random(g)<.5?-1:1
 if(e.k==='lane'){g.laneOn=g.t;g.laneOff=g.t+32}
 if(e.k==='dark'){g.duskOn=g.t;g.duskOff=g.t+34;if(g.t>500)arrive(g,'thief',1)}
 if(e.k==='odd')arrive(g,e.note,{bomb:3,door:5,thief:1,gong:1}[e.note])
 if(e.k==='drake')loose(g,g.n?9:7)
 if(e.k==='last')for(let k of ['bomb','door','gong','thief'])arrive(g,k,{bomb:3,door:5}[k]||1)
 return side
}
function programme(g){
 const list=plan(g).events
 if(NEW(g)){
 const king=g.en.some(e=>e.boss),soon=plan(g).kings.some(k=>k>g.t&&k-g.t<16)
 if(g.held&&!king&&!g.dawn){if(g.t-g.heldAt>75||soon)g.held=null;else if(g.t-(g.news?.t??-9)>6){g.news={k:g.held.k,note:g.held.note??0,t:g.t};happen(g,g.held);g.held=null}}
 const e=list[g.ev??0]
 // Big set pieces wait until the king is down instead of piling on top of him.
 if(e&&g.t>=e.at&&king&&['lane','dark','drake'].includes(e.k)){g.held=e;g.heldAt=g.t;g.ev=(g.ev||0)+1;return}
 }
 if(g.dawn)return
 g.ev??=0
 while(g.ev<list.length&&g.t>=list[g.ev].at){
 let e=list[g.ev++];g.news={k:e.k,note:e.note??0,t:g.t}
 if(NEW(g))happen(g,e)
 let side=random(g)<.5?-1:1
 if(e.k==='gold'){let a=spawn(g,0,g.x>0?-11:11,g.z>0?-5:5);a.gold=14;a.hp=a.cap=42;a.spd=3.1}
 if(e.k==='brute')for(let i of [-1,1]){let a=spawn(g,3,14*i,4*side*i);a.mini=1;a.hp=a.cap=330;a.spd=1.5}
 if(e.k==='foe')for(let i=0;i<7;i++){let b=i*.9+(side>0?0:PI);spawn(g,e.note,16*cos(b),9*sin(b))}
 }
}
export function tick(g,u={}){
 if(g.end||g.options)return
 let b=g.bag;g.t=++g.f/HZ
 let T=plan(g),phase=T.phases.findLastIndex(s=>(g.v===4?g.done:g.t)>=s)
 g.change=g.phase!==phase;g.phase=phase
 if(g.v===4&&g.change){g.since=g.t;if(phase)g.news={k:'ground',note:phase,t:g.t}}
 for(let k of ['inv','dash','fan','hit','chain','run','counter','awaken'])g[k]=max(0,(g[k]||0)-dt)
 for(let a of [g.fx,g.oil,g.traps])for(let i=a.length-1;i>=0;i--){
 let p=a[i];if((p.life-=dt)>0)continue
 if(a===g.traps){if(nearLine(g,p)<p.r)hurt(g,10,'curse',{type:-1,...p.by,x:p.x,z:p.z});fx(g,'burst',p,p.r,.4)}
 a[i]=a[a.length-1];a.pop()
 }
 if(NEW(g)){weather(g);if(g.show)showing(g);if(g.f%30===0){g.beat.push(g.kills);if(g.beat.length>12)g.beat.shift()}}
 let l=hypot(u.x||0,u.z||0)
 g.still=l||u.fan||u.dash?0:(g.still||0)+dt
 if(l&&!g.run){g.dx=u.x/l;g.dz=u.z/l}
 if(l)g.moved=(g.moved||0)+dt
 if(u.dash&&!g.dash){
 g.dashes=(g.dashes||0)+1
 g.run=.21
 if(g.art===1){
 fx(g,'rain',g,5.5,.72)
 for(let e of g.en)if(dist(e,g)<5.5)e.wet=3
 arc(g,g,13)
 }
 for(let i=g.traps.length-1;i>=0;i--){
 let p=g.traps[i]
 if(p.life<.78&&nearLine(g,p)<p.r+.64){
 g.traps.splice(i,1);g.parries=(g.parries||0)+1;g.counter=1.3
 g.fan=0;heal(g,4);fx(g,'bell',g,7,.63)
 for(let e of g.en)if(dist(g,e)<7){e.st=1.1;hit(g,e,16)}
 }
 }
 g.inv=.39;g.dash=2.9-.38*b[6];fx(g,'dash',g,1,.38,g.dx,g.dz)
 }
 if(l||g.run){
 let step=g.run?.66:.154*(g.speed||1)*(g.pace||1)*(g.flood&&abs(g.z)>4.2?.8:1)
 g.x=clamp(g.x+g.dx*step,-14.6,14.6);g.z=clamp(g.z+g.dz*step,-(g.lane||8.4),g.lane||8.4)
 if(g.run){
 if(b[1]&&g.f%2===0)g.oil.push({x:g.x,z:g.z,life:5,a:atan2(g.dz,g.dx)})
 for(let e of g.en)if(dist(e,g)<1.75){if(e.door)bash(g,e);if(e.lamp)hit(g,e,1e4);e.oil=b[1]?4:0;if(b[6]){let crush=b[6]>=2&&b[5]>=2&&e.st;hit(g,e,crush?26:b[6]*1.7,'hit',crush)}}
 }
 }
 terrain(g,u)
 ritual(g,{dt,hurt,hit,heal,fx,dist,clamp})
 if(g.rite?.k===3&&!g.rite.done&&g.f%210===0)trap(g,g,2.2,1.6)
 if(T.brisk&&g.bosses>=3||g.won){
 // Sunrise: a ring of light walks out from the lantern and burns the parade away.
 g.dawn=(g.dawn||0)+dt;g.inv=9;g.traps=[];g.pick=[]
 for(let e of g.en)if(dist(e,g)<g.dawn*9)hit(g,e,1e4)
 }
 else if(g.f%30===1&&(!g.en.some(e=>e.boss)||g.f%90!==1)&&(g.n!==5||g.f%90===1||g.stage.alarm>50))wave(g)
 if(T.kings.includes(g.f/HZ)&&!g.dawn)spawn(g,g.n%6,0,-8,g.phase+1)
 if(g.lane)g.z=clamp(g.z,-g.lane,g.lane)
 programme(g)
 if(NEW(g)){if(g.f%240===0)squads(g);if(g.wyrm)coil(g)}
 if(g.f%10===0)pulse(g)
 if(g.n===0)procession(g)
 if(g.n===1)ambush(g)
 let near=null,r=g.dusk>.5?7:11,boss
 for(let e of g.en){
 if(e.hp<=0)continue
 move(g,e)
 let d=dist(g,e)
 if(e.boss)boss=e
 if(d<r&&!e.guard){near=e;r=d}
 if(e.siege&&d<6){near=e;r=0}
 }
 let guard=near
 if(boss&&dist(boss,g)<7)near=boss
 if(near&&!g.dark&&(g.n!==11||g.stage?.held)&&--g.shot<=0){
 g.shot=g.fury?4:14-b[0]*2
 fx(g,'shot',g,1,.23,near.x,near.z)
 if(near.wet&&b[4]){if(near.boss)hit(g,near,b[4]*3,'hit',true);arc(g,near,5+b[4]*5)}
 ignite(g,near,5+3*b[0])
 if(T.brisk&&g.still<2)splash(g,near,3+b[0]+(g.show?6:0))
 if(near.boss&&guard&&guard!==near){
 fx(g,'shot',near,1,.21,guard.x,guard.z)
 ignite(g,guard,8+b[0]*2)
 }
 }
 if(u.fan&&!g.fan)fan(g,u.ax??(near?near.x-g.x:g.dx),u.az??(near?near.z-g.z:g.dz))
 signature(g)
 separate(g)
 if(g.cart)for(let e of g.en)if(e.boss){
 let d=dist(e,g)
 if(d<2.22){
 let angle=d?atan2(e.z-g.z,e.x-g.x):0
 e.x=g.x+2.22*cos(angle);e.z=g.z+2.22*sin(angle)
 }
 }
 let j=0
 for(let e of g.en)if(e.hp>0)g.en[j++]=e
 g.en.length=j
 if(g.t+(g.fuel||0)>=g.next&&g.lv<17&&!g.dawn){
 let a=[]
 if(NEW(g)){
 // One card always carries on what this run is already doing. Its place in the row is random.
 const want=fits(g),mate=fusions.find(p=>p.includes(want))
 while(a.length<2){let i=floor(random(g)*8);if(b[i]<4&&!a.includes(i+1)&&(!mate.includes(i)||g.lv>10)&&i!==want)a.push(i+1)}
 g.fit=floor(random(g)*3);a.splice(g.fit,0,want+1)
 }
 else while(a.length<3){let i=floor(random(g)*8);if(b[i]<4&&!a.includes(i+1)&&!(T.brisk&&i===4&&!b[3]&&g.lv<9))a.push(i+1)}
 // From the fifth choice on, always offer progress on a close pair.
 if(!NEW(g)&&g.lv>=(T.brisk?3:4)&&!(g.art>=0)){
 let score=([i,j])=>min(2,b[i])+min(2,b[j])
 let [i,j]=[...fusions].sort((a,b)=>score(b)-score(a))[0]
 let next=(b[i]<2?i:j)+1
 if(!a.includes(next))a[2]=next
 }
 g.options=a;g.lastDraft=g.next;g.next+=T.drafts(g.lv)
 }
 if(g.f%900===60){
 let p=point(random(g)*22-11,random(g)*12-6)
 g.pick=[p,{x:-p.x,z:-p.z,risk:true}]
 }
 g.fury=max(0,(g.fury||0)-dt)
 if(g.pick[1]&&dist(g.pick[1],g)<1.5){
 g.pick=[];g.fury=12;g.score+=300;fx(g,'burst',g,3);g.seals++
 for(let i=0;i<18;i++)spawn(g,i%4,g.x+9*cos(i*.35),g.z+9*sin(i*.35))
 }
 if(g.pick.length&&dist(g.pick[0],g)<1.6){g.pick=[];heal(g,9+4*b[7]);g.score+=120;g.seals++;fx(g,'bell',g,4)}
 if(g.mode===1&&g.t%30>26&&abs(g.z)<1.6&&g.f%15===0)hurt(g,7,'rift')
 g.peak=max(g.peak,g.en.length)
 if(NEW(g)){
 const r=g.recent??=[];r.push(g.kills);if(r.length>301)r.shift()
 const a=g.show
 if(a?.frame!=null&&g.f-a.frame===300&&a.before!=null)g.proof={n:g.kills-a.from,was:a.before,t:g.t}
 }
 if(g.end)g.options=null
 if(g.end)return
 // First night: dawn follows the last king. While he stands, the sun waits.
 if(T.brisk||g.won){if(g.dawn>=4){g.end=1;g.reason='dawn'}}
 else if(g.t>=T.end){g.end=g.bosses>=3?1:-1;g.reason=g.end===1?'dawn':'boss'}
}
// One linked list per spatial cell. Separate before the next strike.
const head=new Int32Array(4096),next=new Int32Array(1024)
function separate(g){
 head.fill(-1)
 for(let i=0;i<g.en.length;i++){
 let a=g.en[i],k=floor(a.x)+32+(floor(a.z)+32)*64
 if(k<65||k>=4031)continue
 for(let y=k-64;y<=k+64;y+=64)for(let x=y-1;x<=y+1;x++){
 for(let j=head[x];j>=0;j=next[j]){
 let b=g.en[j],u=a.x-b.x,v=a.z-b.z,d=u*u+v*v,s=a.boss||b.boss?1:.76
 if(d<s*s&&d>0){let f=.27*(s/Math.sqrt(d)-1)
 a.x+=u*f;a.z+=v*f;b.x-=u*f;b.z-=v*f}
 }}
 next[i]=head[k];head[k]=i
 }
}
// Chapters share the combat rules; each controller owns its terrain state.
const stages=[],api={get spawn(){return spawn},hit,hurt,heal,fx,reward,shatter,trap,random,mark,roll,station}
export const legacy=stages
function special(g,u){
 if(!g.stage||g.change){if(g.v===4&&g.stage?.ice){g.floe=g.stage.ice}const {back,spot}=g.stage||{};g.stage={};if(back)g.stage.back=back;if(spot)g.stage.spot=spot;g.targets=[];g.trail=[];g.deadline=0}
 let a=g.stage
 g.power=1;g.speed=1;g.focus=null;g.urgent=false
 if(g.v===4)[,,glass,wall,thaw][g.n](g,a,g.phase,api)
 else stages[g.n](g,a,g.phase,u)
 if(g.deadline&&g.t>=g.deadline){
 g.deadline=0;hurt(g,12,'late')
 if(g.n===9){a.line=0;a.soul=roll(g)}
 if(g.n===11)a.held=false
 }
}
function mark(x,z,kind,r=1.42,label=''){return {x,z,kind,r,label}}
function station(g,p,label=''){
 let a=mark(p.x,p.z,'post',1.45,label)
 g.targets.push(a);g.focus=a;return dist(g,a)<1.45
}
function roll(g){return point(22*random(g)-11,12*random(g)-6)}
function mirror(g,a,h){
 if(!a.real||g.t>=a.next){
 let p=roll(g);if(abs(p.x)<4)p.x=6
 a.real=p;a.next=g.t+14-h*2;a.used=false
 }
 let p=a.real
 g.targets=[mark(-p.x,-p.z,'hole',2)]
 if(h)g.targets.push(mark(-p.x,p.z,'hole',1.7))
 if(h===2){
 if(g.f%6===0)g.trail.unshift(point(g.x,g.z))
 if(g.trail.length>12)g.targets.push(mark(-g.trail[12].x,-g.trail[12].z,'hole',1.37))
 g.trail.length=min(g.trail.length,14)
 }
 for(let e of g.targets)if(dist(e,g)<e.r)hurt(g,9,'mirror')
 if(!a.used&&station(g,p,'◆')){
 a.used=true;reward(g,p,6);a.next=g.t+4
 for(let e of g.en){let x=e.x;e.x=-x;e.z=-e.z;e.st=1;hit(g,e,6)}
 }
 if(!a.used&&g.t+dt>=a.next)hurt(g,12,'mirror')
 g.power=a.used?2.3:.83
}
stages[2]=mirror
stages[3]=(g,a,h)=>{
 let split=h===1,z=split?(floor(g.t/10)%2?5:-5):0
 g.targets=[mark(0,7.6,'gap',2.8)]
 if(split)g.targets=[mark(-9,7.6,'gap',2.7),mark(9,7.6,'gap',2.7)]
 if(!a.clock||--a.clock===0){
 a.clock=(10-h*2)*HZ
 for(let j=0;j<(h===2?2:1);j++){
 let e=spawn(g,3,(random(g)-.5)*25,-9);e.siege=true;e.hp=e.cap=45+h*15;e.spd=1.46
 e.gate=split?(z<0?-9:9):0
 }
 }
 let first=99
 for(let e of g.en)if(e.siege&&e.hp>0){
 let target=point(e.gate,7.6),d=dist(e,target)
 if(d<1.3){e.hp=0;g.m-=14;fx(g,'burst',e,4)}
 else if(d<first){first=d;g.focus=point(e.x,e.z+1);g.urgent=d<6}
 }
 if(g.m<=0){g.end=-1;g.reason='gate'}
}
stages[4]=(g,a,h)=>{
 if(!a.ice){a.ice=[];a.vx=a.vz=0}
 g.speed=.7
 a.vx=.94*a.vx+g.dx*.0032;a.vz=.94*a.vz+g.dz*.0032
 g.x=clamp(g.x+a.vx,-14.6,14.6);g.z=clamp(g.z+a.vz,-8.4,8.4)
 if(g.f%(47-6*h)===0){
 a.ice.push({...mark(g.x,g.z,'hole',1.49),born:g.t})
 if(h===2&&a.ice.length%3===0)a.ice.push({...mark(-g.x,g.z,'hole',2),born:g.t})
 }
 if(h&&g.f%570===0)for(let i=-2;i<=2;i++)if(i!==floor(g.t/19)%5-2)trap(g,point(i*6,-9),2.75,2.5,point(i*6,9))
 g.targets=a.ice=a.ice.filter(p=>g.t-p.born<11+h*3)
 for(let p of a.ice)if(g.t-p.born>1.42){
 if(dist(g,p)<p.r&&!g.run)hurt(g,6,'ice')
 for(let e of g.en)if(!e.boss&&dist(e,p)<p.r){e.st=.6;hit(g,e,1.6);if(e.hp<=0)g.goal++}
 }
 if(g.f%330===0&&g.goal>10)heal(g,7)
}
stages[5]=(g,a,h)=>{
 if(!a.hidden){a.hidden=point(0,0);a.alarm=0}
 let p=a.hidden
 p.x=8*sin(g.t*.27);p.z=5*cos(g.t*.37)
 g.targets=[mark(p.x,p.z,'gap',3)]
 let seen=false
 for(let i=0;i<2+h;i++){
 let x=11*sin(g.t*.51+i*1.93),z=6*cos(g.t*.57+i*4)
 let eye=mark(x,z,'hole',3.1);g.targets.push(eye)
 if(dist(g,eye)<eye.r)seen=true
 }
 g.stealth=dist(g,p)<3
 a.alarm=clamp(a.alarm+(g.stealth?-32:seen?19:-1.4)*dt+(g.run>.19?7:0)+(g.fan>3.7-.44*g.bag[2]-.023?4:0),0,100)
 if(a.alarm>=100){
 a.alarm=40;hurt(g,14,'alert')
 for(let i=0;i<16&&g.en.length<535;i++)spawn(g,5,g.x+6*sin(i*PI/8),g.z+6*cos(i*PI/8))
 }
 if(g.stealth){g.power=2.7;if(g.f%100===0){heal(g,4);g.goal++}}
 else g.power=a.alarm>60?.5:1
 g.focus=p
 g.urgent=a.alarm>55
}
stages[6]=(g,a,h)=>{
 if(!a.plants){
 a.plants=[roll(g),roll(g)];a.oven=point(0,0);a.step=0;a.reverse=false
 }
 if(h){a.oven.x=5*cos(g.t*.33);a.oven.z=4*sin(g.t*.33)}
 g.m=max(0,g.m-dt*(1.2+h*.43))
 g.targets=[]
 let order=a.reverse?[1,0]:[0,1]
 for(let i=a.step;i<2;i++){
 let k=order[i],p=a.plants[k]
 g.targets.push(mark(p.x,p.z,'post',1.5,k?'Ⅱ':'Ⅰ'))
 if(i!==a.step&&dist(p,g)<1.25)g.m-=.12
 }
 g.targets.push(mark(a.oven.x,a.oven.z,'gap',2))
 let target=a.step===2?a.oven:a.plants[order[a.step]]
 g.focus=target;g.urgent=g.m<40
 if(dist(target,g)<1.68){
 a.step++;fx(g,'heal',g,1,.4,0,0,1)
 if(a.step===3){
 g.m=min(100,g.m+31);reward(g,g,7)
 a.step=0;a.plants=[roll(g),roll(g)];a.reverse=h>0&&!a.reverse
 if(h===2)for(let e of g.en){e.wet=4;hit(g,e,15)}
 }
 }
 if(g.m<=0&&g.f%60===0)hurt(g,10,'poison')
}
stages[7]=(g,a,h)=>{
 let span=[26,19,15][h],s=g.t%span
 if(!a.rocks||s<dt){
 let k=floor(g.t/span)
 a.rocks=[-1,1].map(i=>mark(i*(6+3*sin(k)),5*cos(k+i*2),'gap',3.7-h*.38))
 if(h===2&&k%2)a.rocks.pop()
 }
 g.targets=a.rocks
 a.high=s>span-6;a.until=span-s
 let p=g.targets.reduce((p,b)=>dist(g,p)<dist(g,b)?p:b)
 g.urgent=s>span-10
 if(g.urgent)g.focus=p
 if(a.high){
 if(dist(g,p)>p.r){if(g.f%20===0)hurt(g,12,'water');g.x=clamp(g.x+.066,-14.6,14.6)}
 else if(g.f%60===0){heal(g,3);g.goal++}
 for(let e of g.en){e.wet=4;if(!e.boss)e.vx=1.65*sin(g.t)}
 }else if(s<3)for(let e of g.en)if(e.wet&&!e.boss){e.st=1;hit(g,e,1)}
}
function gravity(g,a,h){
 g.targets=[]
 for(let j=0;j<=Math.min(h,1);j++){
 let angle=.27*g.t+j*PI,p=mark(8*cos(angle),5*sin(angle),'hole',1.4)
 let polarity=sin(g.t*(h===2?.95:.61)+PI*j)>0?1:-1
 p.polarity=polarity;g.targets.push(p)
 function force(o,k){
 let x=p.x-o.x,z=p.z-o.z,f=k*polarity/(4+x*x+z*z)
 o.x+=x*f;o.z+=z*f
 }
 if(!g.run)force(g,.44)
 g.x=clamp(g.x,-14.6,14.6);g.z=clamp(g.z,-8.4,8.4)
 if(dist(g,p)<1.4)hurt(g,11,'star')
 for(let e of g.en){
 force(e,e.boss?.11:.46)
 e.x=clamp(e.x,-18,18);e.z=clamp(e.z,-10,10)
 if(dist(p,e)<1.42){hit(g,e,3);if(e.hp<=0)g.goal++}
 }
 }
 if(g.f%300===0&&g.goal)heal(g,7)
}
stages[8]=gravity
stages[9]=(g,a,h)=>{
 if(!a.soul){a.soul=roll(g);a.line=0;a.door=point(-10,6)}
 if(g.f%3===0)g.trail.unshift(point(g.x,g.z))
 if(g.trail.length>42)g.trail.pop()
 g.targets=[mark(a.door.x,a.door.z,'gap',2.6)]
 if(!a.line){
 if(station(g,a.soul,'✦')){
 a.line=3+h*2
 g.deadline=g.t+26
 }
 }else{
 let tail=g.trail[min(g.trail.length-1,a.line*4)]||g
 g.focus=a.door;g.urgent=g.deadline-g.t<12
 if(dist(tail,a.door)<2.62){
 reward(g,tail,9);g.deadline=0;a.door=point(-a.door.x,h?random(g)*12-6:-a.door.z);a.line=0;a.soul=roll(g)
 }else if(!g.deadline){a.line=0;a.soul=roll(g)}
 }
 g.speed=1-a.line*.038
}
stages[10]=(g,a,h)=>{
 if(!a.init){a.init=true;g.m=32}
 let j=floor(g.t/(h?13:24)),x=8*cos(j*2.56),z=5*sin(j*2.56)
 g.targets=[mark(x,z,'gap',3.2)]
 let hot=dist(g,g.targets[0])<3.2
 g.m=clamp(g.m+dt*(hot?19+h*5:-4.4),0,100)
 g.power=.21+g.m*.022
 if(g.m<=38||hot&&g.m<78){g.focus=g.targets[0];g.urgent=g.m<28}
 else g.focus=point(-x,-z)
 if(g.m>=100){hurt(g,16,'heat');g.m=39;fx(g,'burst',g,5)}
 if(g.m>45&&g.m<86&&g.f%135===0){heal(g,6);g.goal++}
 if(h===2&&g.f%210===0)for(let i=0;i<4;i++)trap(g,roll(g),2.7,1.5)
}
stages[11]=(g,a,h)=>{
 if(!a.body){a.body=point(0,0);a.soul=roll(g);a.held=false}
 if(h)gravity(g,a,h-1)
 else g.targets=[]
 g.speed=a.held?1.32:1.06
 let p=a.body
 g.targets.push(mark(p.x,p.z,'gap',1.95))
 if(a.held){
 g.focus=p;g.urgent=true
 if(dist(g,p)<1.95){
 reward(g,p,6);a.held=false;a.soul=roll(g);g.deadline=0
 if(h)a.body=point(4*cos(g.t),3*sin(g.t))
 fx(g,'bell',p,15,1.2)
 for(let e of g.en){e.wet=3;e.st=1.8;hit(g,e,25)}
 }else if(!g.deadline)a.held=false
 }else if(station(g,a.soul,'✦')){a.held=true;g.deadline=g.t+10-h}
 if(h===2&&g.f%300===0)trap(g,point(-15,g.z),1.4,2,point(15,g.z))
}
// Extra formations and directional hazards during the opening half hour.
function ambush(g){
 const phase=g.phase
 // No ferry winds or scissors. Raiders rush the cart, then jump both verges.
 if(g.f%([24,17,13][phase]*HZ)===0&&g.en.length<470){
 for(let j=0;j<5+phase*2;j++){
 let e=spawn(g,phase===0?1:5,phase===1?-14:14,2*j-5-phase*2)
 e.spd=2.55;e.raider=true
 }
 }
 if(phase===1&&g.f%600===0){
 for(let j=0;j<10;j++)spawn(g,2,-13+j*2.8,j%2?9:-9)
 }
}
function procession(g){
 if(plan(g).brisk)return parade(g)
 let t=g.t%300,a=g.phase
 if(t<210&&g.f%30===3&&g.en.length<68&&g.t>85){
 for(let j=0;j<32;j++){
 let b=j*PI/16+g.t*.1
 spawn(g,(a+j)%6,14*cos(b),8.7*sin(b))
 }
 }
 if(a===0&&t>85&&t<208&&g.f%420===0){
 let side=g.f%840===0?1:-1
 for(let i=0;i<14;i++){
 let e=spawn(g,3,14*side,i*1.2-8);e.elite=2;e.hp=30
 }
 }
 if(a===1&&t<100){
 let f=sin(g.t*.67)
 for(let e of g.en)if(!e.boss)e.vx+=f*.13
 if(!g.run)g.x=clamp(g.x+.026*f,-14.6,14.6)
 }
 if(a===1&&t>=100&&t<210&&g.f%270===0){
 let side=g.f%540===0?1:-1
 for(let i=0;i<17;i++){
 let e=spawn(g,5,(i*1.62-13),8*side);e.spd=2.15;e.elite=3
 }
 }
 if(a===2&&t>90&&t<210&&g.f%210===0){
 let b=g.t*.54
 trap(g,point(-16*cos(b),-10*sin(b)),1.15,2.2,point(16*cos(b),10*sin(b)))
 trap(g,point(-16*sin(b),10*cos(b)),1.15,2.2,point(16*sin(b),-10*cos(b)))
 }
}

// Formations of the short night. Same tricks as the long one, one per ground.
function parade(g){
 const s=local(g),a=g.phase,king=g.en.some(e=>e.boss)
 if(king||g.dawn)return
 if(a===0&&s>=52&&g.f%360===0){
 let side=g.f%720===0?1:-1
 for(let i=0;i<6;i++){let e=spawn(g,3,14*side,i*2.6-6.5);e.elite=s>70?2:0}
 }
 if(a===1&&s<24){
 let f=sin(g.t*.67)
 for(let e of g.en)if(!e.boss)e.vx+=f*.13
 if(!g.run)g.x=clamp(g.x+.026*f,-14.6,14.6)
 }
 if(a===1&&s>=28&&g.f%240===0){
 let side=g.f%480===0?1:-1
 for(let i=0;i<13;i++){let e=spawn(g,5,(i*2-12),8*side);e.spd=2.1;e.elite=3}
 }
 if(a===2&&s>22&&g.f%210===0){
 let b=g.t*.54
 trap(g,point(-16*cos(b),-10*sin(b)),1.15,2.2,point(16*cos(b),10*sin(b)))
 if(s>40)trap(g,point(-16*sin(b),10*cos(b)),1.15,2.2,point(16*sin(b),-10*cos(b)))
 }
}
