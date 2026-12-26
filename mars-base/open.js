// The first minute. A scripted emergency on a station that is already failing:
// one leak and one valve, then two valves of which one feeds the crew, then a
// falling escape pod. It has its own small rules and never touches a save.
import {start} from './sim.js'
import {hiss,cue,thump} from './audio.js'
const {min,max,exp,abs,sin,cos}=Math,clamp=(a,b,c)=>min(c,max(a,b)),ease=u=>u*u*(3-2*u)
// Screen-aligned layout: r to the right, f towards the camera (yaw .39).
export const at=(r,f)=>({x:r*.925+f*.38,z:-r*.38+f*.925})
const units=[[4,-18,5],[1,20,11],[2,17,-11],[17,8,-25],[6,1,18],[3,-19,-14]]
const label=[['电','Power'],['水','Water'],['氧气','Oxygen'],['气囊','Airbag'],['供热','Heat'],['光伏','Solar']]
// pipe index = unit index. Leak position is a fraction of the span.
const leaks={0:{u:.72,dir:[-.3,.93,-.35]},1:{u:.68,dir:[.42,.86,-.2]},4:{u:.7,dir:[.5,.83,.05]},5:{u:.66,dir:[-.2,.95,-.25]}}
const shots=[{r:-7.5,f:1,pitch:.36,range:25,lift:3,w:19},{r:7.5,f:.5,pitch:.62,range:33,lift:1,w:27},{r:0,f:-1,pitch:.23,range:45,lift:4.4,w:27},{r:5,f:-15,pitch:.17,range:33,lift:5.6,w:22}]
const FALL=26,hand='<svg class=hand viewBox="0 0 48 60" aria-hidden="true"><path d="M17 4c3 0 5 2 5 5v17l2-1c3-1 5 0 6 2 3-1 5 0 6 2 4-1 7 1 7 5v10c0 9-6 15-15 15-7 0-11-3-14-9L5 34c-1-3 0-5 2-6s4 0 5 2V9c0-3 2-5 5-5Z" fill="#fff6ea" stroke="#271512" stroke-width="2.6" stroke-linejoin="round"/></svg>'
export function cold({view,t,still,done,skip}){
 const cam=view.cam,box=document.createElement('div');box.id='cold';box.hidden=true;document.body.append(box)
 let s,o,cells={},live=false,said=''
 function scene(){
 s=start();s.nodes.length=1;s.pipes=[];s.ice=[]
 for(const [k,r,f] of units){const p=at(r,f),i=s.nodes.length
 s.nodes.push({...p,k,p:80,on:true,live:true,born:-9});s.pipes.push({a:0,b:i,x:p.x/2,z:p.z/2,temp:18,flow:0})}
 Object.assign(s.car,at(9,13),{yaw:2.2});s.power=true;s.rev=1000+Math.random();s.ice=[]
 o=s.open={beat:0,age:0,air:82,best:82,ok:0,wrong:0,miss:0,shake:0,lit:0,dark:0,bag:0,fall:FALL,land:null,valves:[],leaks:[],say:'',won:0,lost:null,clock:0}
 units.forEach(([,r,f],i)=>{const l=Math.hypot(r,f),u=[8.6,11,11,15,8.6,9.5][i]/l;o.valves.push({...at(r*u,f*u),shut:i==3,turn:0,on:false,i})})
 return s
 }
 const burst=i=>{const [,r,f]=units[i],q=leaks[i];s.pipes[i].broken=true;o.leaks.push({...at(r*q.u,f*q.u),i,dir:q.dir,from:s.t,shut:null});o.shake=1;cue('burst')}
 const flowing=()=>o.leaks.filter(l=>l.shut==null)
 function beat(b,air){
 o.beat=b;o.age=0;o.ok=0;o.idle=0;o.lost=null;o.dark=0;o.air=air??o.air
 for(const v of o.valves)v.on=false
 const use=[[0],[1,2],[4,5]][b];use.forEach(i=>o.valves[i].on=true)
 if(b==0)burst(0);if(b==1)burst(1);if(b==2){burst(4);burst(5);o.fall=FALL;o.land=null;o.bag=0}
 }
 function run(b=0){
 scene();cells={}
 // A retry returns to the same emergency with earlier leaks already isolated.
 for(let i=0;i<b;i++){const [,r,f]=units[i],q=leaks[i];s.pipes[i].broken=s.pipes[i].closed=true;s.nodes[i+1].live=false;o.valves[i].shut=true;o.valves[i].turn=1;o.leaks.push({...at(r*q.u,f*q.u),i,dir:q.dir,from:-60,shut:-30})}
 s.t=100;beat(b,b?74:82);live=true;box.hidden=false;frame(1,true)
 box.innerHTML='<div class=dark></div><div class=air><small>'+t('舱压','CABIN AIR')+'</small><b>82</b><i>kPa</i><u><s></s></u></div><p class=line></p><strong class=shout></strong><div class=marks></div><nav class=corner><button data-do="cen">'+t('EN','中文')+'</button><button data-do="cskip">'+t('跳过','Skip')+'</button></nav><section class=card hidden></section>'
 cells={air:box.querySelector('.air'),num:box.querySelector('.air b'),bar:box.querySelector('.air s'),line:box.querySelector('.line'),shout:box.querySelector('.shout'),marks:box.querySelector('.marks'),dark:box.querySelector('.dark'),card:box.querySelector('.card')}
 cells.pins=o.valves.map((v,i)=>{const b=document.createElement('button');b.className='pin';b.dataset.do='cv'+i;b.setAttribute('aria-label',t('阀 ','Valve ')+t(...label[i]));b.innerHTML='<span></span><em>'+t(...label[i])+'</em>'+hand;b.hidden=true;cells.marks.append(b);return b})
 said=''
 return s
 }
 function turn(i){
 const v=o?.valves[i];if(!v?.on||o.lost||o.won)return false
 v.shut=!v.shut;o.idle=0;s.pipes[i].closed=v.shut;s.nodes[i+1].live=!v.shut;cue('wheel')
 const l=o.leaks.find(l=>l.i==i)
 if(l){if(v.shut){l.shut=s.t;o.shake=.35;if(!flowing().length&&o.beat<2)shout(t('堵住了','Sealed'))}else{l.from=s.t;l.shut=null}}
 if(i==2){if(v.shut){o.wrong++;cue('alarm')}else shout(t('氧气通了','Air is back'))}
 if(i==3){o.filling=s.t;v.on=false;cue('fill')}
 return true
 }
 let shoutUntil=0
 function shout(x,top){cells.shout.textContent=x;cells.shout.classList.toggle('under',!top);cells.shout.classList.remove('go');void cells.shout.offsetWidth;cells.shout.classList.add('go');shoutUntil=o.clock+1.5}
 function fail(why){
 o.lost=why;for(const v of o.valves)v.on=false;o.shake=1;cue('alarm')
 card(t(...(why=='crash'?['晚了一步','Too late']:['舱里没气了','Out of air'])),why=='crash'?(o.fillingAt!=null?t('气囊只充了 '+Math.round(o.bag*100)+'%。','The airbag was only '+Math.round(o.bag*100)+'% full.'):t('气囊还没充气。先堵两处漏点,再开气囊阀。','The airbag was empty. Seal both leaks, then open its valve.')):o.wrong&&o.valves[2].shut?t('氧气阀还关着。再点一下就能打开。','The oxygen valve was still shut. Tap it again to open it.'):t('还有 '+flowing().length+' 处在漏。顺着白气找它那根管上的阀。',flowing().length>1?'Still leaking in '+flowing().length+' places. Find the valve on each leaking pipe.':'One leak was still open. Follow the leaking pipe to its valve.'),'cagain',t('再试一次','Try again'))
 }
 function card(title,text,id,go,extra=''){
 cells.card.innerHTML='<h2>'+title+'</h2><p>'+text+'</p><button class=prime data-do="'+id+'">'+go+'</button>'+extra;cells.card.hidden=false;cells.line.textContent=''
 }
 function rules(dt){
 s.t+=dt;s.tick++;o.clock+=dt;o.age+=dt;o.idle=(o.idle||0)+dt;o.shake*=exp(-dt*3.4)
 for(const v of o.valves)v.turn+=((v.shut?1:0)-v.turn)*(1-exp(-dt*8))
 const n=flowing().length,choke=o.valves[2].shut
 if(o.won){o.air+=(88-o.air)*(1-exp(-dt*1.4))}
 else if(!o.lost){
 const soft=o.air<48?.55:1
 o.air+=dt*(n||choke?-(n*(o.beat==2?1.25:2.5)*soft+(choke?6*soft:0)):o.filling!=null?-3:7);o.air=min(o.air,84)
 if(o.air<=26){o.air=26;fail('air');return}
 }
 o.dark+=((choke&&!o.lost?1:0)-o.dark)*(1-exp(-dt*(choke?.55:3)))
 s.nodes[0].p=o.air
 if(o.lost)return
 if(o.beat<2){if(!n&&!choke){o.ok+=dt;for(const v of o.valves)if(o.ok>.25)v.on=false;if(o.ok>(o.beat?2.1:1.9))beat(o.beat+1)}else o.ok=0;return}
 if(!n&&!choke&&o.filling==null&&o.ok<9){o.ok+=dt;if(o.ok>.3)[4,5].forEach(i=>o.valves[i].on=false);if(o.ok>.7){o.valves[3].on=true;o.ok=9}}
 if(o.filling!=null)o.bag=min(1,o.bag+dt/1.35)
 if(o.land==null){
 o.fall-=dt*(o.bag>=1?o.fall>3.4?9:1.25:1)
 if(o.fall<=0){o.fall=0;o.land=s.t;o.shake=1.3;thump()
 if(o.bag<.8){fail('crash');return}
 o.won=s.t;shout(t('接住了!','Got them!'),1)}
 }
 if(o.won&&!o.carded&&s.t-o.won>3.8){o.carded=1;card(t('两个人,都活着','Two aboard. Both alive.'),t('这座站守不住了。换个地方重来,先打一口井。','This station is finished. Start a new one, and find water first.'),'cnext',t('去新落点','Set up a new base'),'<button data-do="cskip">'+t('主菜单','Main menu')+'</button>')}
 if(o.won)o.lit=min(1,(s.t-o.won)/2)
 }
 function frame(dt,snap){
 const asp=innerWidth/innerHeight,q=shots[o.beat==2&&(o.filling!=null||o.lost=='crash')?3:o.beat],tall=asp<.8,b=shots.indexOf(q),p=at(tall?[-7.5,9.5,.5,7][b]:q.r,q.f)
 const goal={x:p.x,z:p.z,yaw:.39+(still()?0:.018*sin(o.clock*.6)),pitch:q.pitch,range:max(q.range,(tall?[21,29,32,26][b]:q.w)/(.788*asp)),lift:q.lift+(tall?q.range*.05:0)},f=snap?1:1-exp(-dt*2.7)
 for(const k in goal){const now=Number.isFinite(cam[k])?cam[k]:goal[k];cam[k]=now+(goal[k]-now)*f}
 cam.orbit=0
 }
 function prompt(){
 if(o.won||o.lost)return ''
 if(o.beat==0)return flowing().length?t('漏气了!关掉那个阀','We\u2019re losing air. Shut that valve!'):''
 if(o.valves[2].shut&&o.valves[2].on)return t('关错了,那是氧气管!再点一下打开','Wrong one, that\u2019s their oxygen! Open it again')
 if(o.beat==1)return flowing().length?t('又漏了!顺着冒气的管子,找它的阀','Another leak! Follow that pipe to its valve'):''
 if(flowing().length)return t('逃生舱要砸下来了!先堵住两处漏气','Escape pod coming down! Seal both leaks')
 return o.filling==null?t('开阀,给气囊充气!','Now open the airbag valve!'):''
 }
 function hint(){
 if(o.beat==0)return 0
 if(o.valves[2].shut&&o.valves[2].on)return 2
 if(o.beat==1)return o.idle>5?1:-1
 if(o.valves[3].on)return 3
 return o.idle>4?flowing()[0]?.i??-1:-1
 }
 function draw(){
 if(!cells.num)return
 const v=Math.round(o.air),h=hint(),line=prompt()
 if(cells.num.textContent!=v)cells.num.textContent=v
 cells.bar.style.width=clamp((o.air-20)/65*100,0,100)+'%'
 cells.air.classList.toggle('bad',!o.won&&(flowing().length>0||o.valves[2].shut));cells.air.classList.toggle('low',o.air<50)
 if(said!==line){said=line;cells.line.textContent=line;cells.line.classList.remove('go');void cells.line.offsetWidth;cells.line.classList.add('go')}
 cells.line.classList.toggle('warn',o.valves[2].shut)
 if(o.clock>shoutUntil&&cells.shout.classList.contains('go')){cells.shout.classList.remove('go');cells.shout.textContent=''}
 cells.dark.style.opacity=clamp(o.dark*1.05+(o.dark>.1?.1*sin(o.clock*7):0),0,1)
 cells.pins.forEach((b,i)=>{const w=o.valves[i];b.hidden=!w.on||w.hide;if(b.hidden)return
 const [x,y,ok]=view.project(w,2.55);b.hidden=!ok;b.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)'
 b.classList.toggle('hint',h==i);b.classList.toggle('shut',w.shut);b.classList.toggle('air2',i==2);b.classList.toggle('plain',o.beat==0||o.beat==2&&i!=3)})
 }
 document.addEventListener('pointerdown',e=>{
 // A tap that lands near a wheel counts; small screens need the slack.
 if(!live||e.target.id!='world')return
 let best=74,k=-1;o.valves.forEach((v,i)=>{if(!v.on)return;const [x,y]=view.project(v,2.1),d=Math.hypot(x-e.clientX,y-e.clientY);if(d<best){best=d;k=i}})
 if(k>=0)turn(k)
 })
 return {run,hand,get s(){return s},get live(){return live},get o(){return o},
 step(dt){if(!live)return;rules(min(dt,.1));frame(dt);hiss(o.lost?.15:flowing().length*.5+(o.filling!=null&&o.bag<1?.5:0))},
 draw(){if(live)draw()},
 key(k){const list=o.valves.filter(v=>v.on);const v=list[k];if(v)turn(v.i)},
 act(id){
 if(/^cv\d/.test(id))turn(+id.slice(2))
 else if(id=='cagain'){const b=o.beat;run(b);return s}
 else if(id=='cnext'||id=='cskip'){live=false;box.hidden=true;hiss(0);id=='cnext'?done():skip()}
 }}
}
