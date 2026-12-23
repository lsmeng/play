import {advance,thaw} from './front.js'
import {dispatch,beam} from './rescue.js'
export const cost=[0,12,16,18,14,16,13],dt=.2
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),clamp=(a,b,c)=>Math.min(c,Math.max(a,b))
const pos=(x,z)=>({x,z}),mid=(a,b)=>pos((a.x+b.x)/2,(a.z+b.z)/2)
export function note(s,cn,en,type='ok'){
 s.log.unshift([cn,en,s.tick,type]);s.log.length=Math.min(s.log.length,6);return type!='bad'
}
export function start(l=0,mode=0,seed=17){
 let s={l,mode,seed,tick:0,t:0,nodes:[{...pos(0,0),k:0,p:83,on:true,live:true}],pipes:[],mat:mode==2?76:110,water:32,charge:470,net:0,hp:100,gen:0,load:0,stage:0,begin:0,work:0,bonus:[],log:[],car:{x:5,z:6,yaw:0,speed:0,b:100},ice:[],drop:null,repairs:0,km:0,loot:0,storm:0,cold:0,rad:0,shake:0,hits:0,goal:0,alarm:0,spare:1,rev:0}
 for(let i=0;i<7;i++){let a=l*1.31+i*2.45+(seed-17)*.22,r=14+6*i;s.ice.push(pos(Math.round(-Math.cos(a)*r),Math.round(Math.sin(a)*r-4)))}
  // Later shifts inherit equipment in different configurations. They can be
 // taken apart, moved or bypassed using the same public commands as new work.
 const yards=[
 [],[[3,-14,-8],[4,14,4],[6,6,-16],[2,-12,12]],[[6,15,6],[3,4,14],[5,-16,0]],[[4,-15,0],[3,15,0]],[[6,-7,-16]],[[3,12,6],[2,-6,13]],
 [[6,-9,14],[4,8,-14]],[[5,-15,-8]],[[3,11,-7],[4,2,17]],
 [[2,0,-14]],[[3,13,7],[4,-7,16]],[[6,0,-17],[5,-16,10],[4,13,-10]]]
 if(l==1||l==2){
 let p=s.ice[0];build(s,1,p.x,p.z);s.mat+=5;s.nodes[1].inherited=true
 }
 const inherited=yards[l]
 for(let [k,x,z] of inherited){
 for(let i=0;i<10;i++){let a=i*.82,q=pos(Math.round(x*Math.cos(a)-z*Math.sin(a)),Math.round(z*Math.cos(a)+x*Math.sin(a)))
 if([...s.nodes,...s.ice.slice(0,3)].every(n=>dist(q,n)>8)){
 if(build(s,k,q.x,q.z)){s.mat+=l==1||l==2?6:2;let n=s.nodes.at(-1);n.born=-3;n.inherited=true}break
 }}
 }
 s.log=[];s.rev++
 siteInit(s);return s
}
export const active=(s,k)=>s.nodes.filter(n=>n.k==k&&n.live&&n.on&&!n.dead)
export function reachable(s,skip,restore){
 const set=new Set([0]);let more=true
 while(more){more=false;for(const e of s.pipes)if((e===restore||!e.closed&&!e.broken)&&e!==skip&&set.has(e.a)!=set.has(e.b)){set.add(e.a);set.add(e.b);more=true}}
 return set
}
// Compare the same two networks with just this coupling removed or restored.
// An unrelated fault should never be attributed to the valve under inspection.
export function affected(s,e){
 const cut=reachable(s,e),restored=reachable(s,null,e)
 return s.nodes.map((_,i)=>i).filter(i=>restored.has(i)&&!cut.has(i))
}
export function hasLoop(s){
 const live=reachable(s)
 // The component containing the pod has a cycle iff |E| >= |V|.
 return s.pipes.filter(e=>!e.closed&&!e.broken&&live.has(e.a)&&live.has(e.b)).length>=live.size
}
export function link(s,a,b,free=false){
 let x=s.nodes[a],y=s.nodes[b];if(x?.fixed||y?.fixed)return note(s,"分气舱不接外线","Dedicated manifold only","bad")
 if(!x||!y||a===b||s.pipes.some(e=>e.a==a&&e.b==b||e.b==a&&e.a==b))return false
 if(dist(x,y)>35)return note(s,'跨度超过35米','Span exceeds 35 m','bad')
 if(!free&&s.mat<3)return note(s,'旁路需要3件','Bypass needs 3 parts','bad')
 if(!free)s.mat-=3
 s.pipes.push({...mid(x,y),a,b,temp:15,flow:0});s.rev++
 return note(s,'管束接通','Umbilical connected','build')
}
export function build(s,k,x,z,a){
 let p=pos(x,z)
 if(k==1){let ice=s.ice.find(o=>dist(o,p)<5&&!o.gone);if(!ice)return note(s,'对准冰脉菱标','Target a diamond on the ice','bad');p=pos(ice.x,ice.z)}
 if(!cost[k]||s.mat<cost[k])return note(s,'零件不足，开车取补给','Collect parts by rover','bad')
 if(Math.hypot(p.x,p.z)>61)return note(s,'超出站区，距主舱须在61米内','Outside station. Stay within 61 m of pod','bad')
 if(s.nodes.some(n=>dist(p,n)<8))return note(s,'太近了，与设备间隔至少8米','Too close. Leave 8 m clearance','bad')
 if(a==null)a=s.nodes.map((n,i)=>[n.fixed?Infinity:dist(n,p),i]).sort((a,b)=>a[0]-b[0])[0][1]
 if(!s.nodes[a]||dist(s.nodes[a],p)>35)return note(s,'距接头需在35米内','Move within 35 m of a port','bad')
 s.mat-=cost[k];s.nodes.push({...p,k,born:s.t,p:74,on:true,live:false,age:0});link(s,a,s.nodes.length-1,true)
 return true
}
// A dedicated cross-feed bypasses the pod. Both machines must still have
// power and a path home. Closing the cross-feed trips its pump immediately.
export function crossFeed(s){
 const live=reachable(s)
 return s.pipes.find(e=>{
 if(e.closed||e.broken||!live.has(e.a)||!live.has(e.b))return false
 let a=s.nodes[e.a],b=s.nodes[e.b]
 return a.on&&b.on&&!a.dead&&!b.dead&&a.k+b.k===3&&a.k*b.k===2
 })
}
export function sprintIssue(s){
 if(!s.fast&&!mission(s))return 1
 if(!crossFeed(s))return 2
 if(!s.healthy||s.work>=quota(s))return 3
 if(s.water<8||s.charge<60||s.nodes[0].p<68)return 4
 return 0
}
// Optional high-priority rendezvous. An orbital tug takes over the rest
// of this shipment; its ground launcher must draw from the station.
export function tug(s){
 const left=[118,145,164][Math.min(s.stage,2)]-(s.t-s.begin)
 const minimum=Math.ceil(.70*quota(s))
 return {left,minimum,ready:left>=0&&s.work>=minimum&&s.work<quota(s)&&!!mission(s)&&s.healthy&&s.charge>=200&&s.tugShift!==s.stage}
}
export function act(s,key,i,j,a){
 let e=s.pipes[i],n=s.nodes[i],v=s.car
 if(s.end)return false
 if(key=='perk'&&s.choice&&[0,1].includes(i)){s.bonus.push(s.choice[i]);s.choice=null;s.mat+=7;if(s.bonus.at(-1)==8)s.spare+=2;return true}
 if(s.choice)return false
 switch(key){
 case 'tug':{
 if(!tug(s).ready)return note(s,'快船需达标、七成货、200电和稳定生产','Tug needs objective, 70% cargo, 200 charge and production','bad')
 s.tugShift=s.stage;s.tugCount=(s.tugCount||0)+1
 s.mat+=8;s.charge-=200;s.work=quota(s);s.fast=s.over=false
 return note(s,'快船接驳 · 尾货转交　零件 +8','Tug collected balance　Parts +8','loot')
 }
 case 'sprint':{
 if(s.fast){s.fast=false;return note(s,'直送已停','Cross-feed off','valve')}
 const issue=sprintIssue(s)
 if(issue)return note(s,...[null,['先完成现场任务','Finish field task first'],['用旁路直连工作中的井与电解器','Link an active well directly to O₂'],['需要稳定生产和货位','Need production and cargo space'],['至少8水、60电、68压','Need 8 water, 60 charge, 68 kPa']][issue],'bad')
 s.over=false;s.fast=true;return note(s,'井口直送 · 高负载','Cross-feed online · High draw','valve')
 }
 case 'thaw':return thaw(s,e,note)
 case 'drivepump':
 s.fast=false;s.over=!s.over
 return note(s,s.over?'增压泵启动　消耗电和水':'增压泵停止',s.over?'Boost online. Uses power and water.':'Boost offline.','valve')
 case 'beam':return beam(s,note)
 case 'evac':if(s.call){let q=s.call.back?s.nodes[0]:s.call;route(s,q.x,q.z);return true}return false
 case 'build':return build(s,i,j,a)
 case 'link':return link(s,i,j)
 case 'valve':if(e){e.closed=!e.closed;s.rev++;return note(s,e.closed?'隔离完成':'阀门开启',e.closed?'Line isolated':'Valve open','valve')}break
 case 'fix':if(e){let price=dist(e,v)<8?0:e.broken?(has(s,6)?9:18):5
 if(s.mat<price)return note(s,'驶到8米内可免费修','Drive within 8 m to patch free','bad')
 s.mat-=price;if(e.broken)s.repairs++;if(e.broken)delete e.failAt;e.temp=28;e.broken=e.closed=false;e.sleeve=true;s.rev++;return note(s,'接头加固，恢复伴热','Coupling insulated and open','build')}break
 case 'power':if(n&&i&&!n.dead){n.on=!n.on;return note(s,n.on?'启动':'停机',n.on?'Online':'Standby','valve')}break
 case 'scrap':if(n&&i&&!n.fixed){s.mat+=Math.floor(cost[n.k]*.72);s.nodes.splice(i,1);s.pipes=s.pipes.filter(e=>e.a!=i&&e.b!=i)
 for(let e of s.pipes){if(e.a>i)e.a--;if(e.b>i)e.b--}s.rev++;return note(s,'已拆回零件','Salvaged parts','valve')}break
 case 'ship':if(s.healthy&&s.nodes[0].p>=78&&s.charge>=146&&s.water>=17&&!(s.cool>0)){
 for(let n of s.nodes)if(n.live)n.p=Math.max(0,n.p-14)
 s.charge-=145;s.water-=16;s.work+=27;s.cool=56;s.exports=(s.exports||0)+1
 return note(s,'快速装载 +27，管压下降','Rush load +27, pressure down','loot')
 }return note(s,'需要78 kPa、146电量、17水和稳定生产','Need 78 kPa, 146 charge, 17 water and production','bad')
 case 'sample':if(s.sample){s.sample.sent=true;route(s,0,0);return true}return false
 case 'go':route(s,i,j);return true
 case 'tow':if(v.b>0&&s.mat<4)return note(s,'拖车需要4件','Tow needs 4 parts','bad');if(v.b>0)s.mat-=4;Object.assign(v,{x:5,z:6,speed:0,b:40,to:null});return note(s,'拖车返回','Towed home')
 case 'reserve':if(s.spare){s.spare--;s.charge+=340;s.nodes[0].p=Math.min(100,s.nodes[0].p+35);return note(s,'应急瓶已释放','Emergency reserve vented','valve')}break
 case 'drop':if(!s.package){s.package=i+1;return true}break
 default:return siteAct(s,key,i,j)
 }return false
}
export const has=(s,i)=>s.bonus.includes(i)
// Visibility graph around pressurised equipment. Rovers stop beside occupied targets.
const obstacle=n=>n.k==3?2.65:n.k==0?4.7:n.k==5||n.k==7?4:3.52
function route(s,x,z){
 let v=s.car,goal=pos(clamp(x,-122,122),clamp(z,-122,122))
 let blocks=s.nodes.filter(o=>dist(o,v)>=obstacle(o)-.25&&dist(o,goal)>1)
 function clear(a,b){
 let dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz||1
 return blocks.every(o=>{
 let t=clamp(((o.x-a.x)*dx+(o.z-a.z)*dz)/l,0,1)
 return Math.hypot(o.x-a.x-t*dx,o.z-a.z-t*dz)>=obstacle(o)-.24
 })
 }
 for(let n of s.nodes)if(dist(n,goal)<obstacle(n)){
 let a=dist(n,goal)<.5?Math.atan2(v.x-n.x,v.z-n.z):Math.atan2(goal.x-n.x,goal.z-n.z)
 goal=pos(n.x+Math.sin(a)*(obstacle(n)+.27),n.z+Math.cos(a)*(obstacle(n)+.27))
 }
 let list=[v,goal]
 if(!clear(v,goal)){
 for(let o of blocks)if(dist(o,v)+dist(o,goal)<dist(v,goal)+32){
 for(let i=0;i<8;i++)list.push(pos(o.x+Math.sin(i*Math.PI/4)*(obstacle(o)+1),o.z+Math.cos(i*Math.PI/4)*(obstacle(o)+1)))
 }
 let costs=list.map(()=>Infinity),prev=[],seen=new Set()
 costs[0]=0
 for(let j=0;j<list.length;j++){
 let best=-1
 for(let i=0;i<list.length;i++)if(!seen.has(i)&&costs[i]<(costs[best]??Infinity))best=i
 if(best<0||best==1)break
 seen.add(best)
 for(let i=1;i<list.length;i++)if(!seen.has(i)){
 let value=costs[best]+dist(list[best],list[i])
 if(value<costs[i]&&clear(list[best],list[i])){costs[i]=value;prev[i]=best}
 }
 }
 let path=[goal],p=prev[1]
 while(p){path.unshift(list[p]);p=prev[p]}
 v.path=path
 }else v.path=[goal]
 v.to=v.path.shift()
}
export function drive(s,input){
 let v=s.car,gas=input?.gas||0,steer=input?.steer||0
 if(gas||steer){v.to=null;v.path=[]}
 if(v.to){
 let delta=Math.atan2(v.to.x-v.x,v.to.z-v.z)-v.yaw,d=dist(v,v.to)
 delta=Math.atan2(Math.sin(delta),Math.cos(delta))
 steer=clamp(delta*4,-1,1);gas=Math.abs(delta)<.85?Math.min(1,d*.25):0
 if(d<1.18){v.to=v.path?.shift()||null;gas=0}
 }
 v.yaw+=steer*.46;v.speed+=((v.b>0?gas*(has(s,4)?11:8):0)-v.speed)*.45
 let ox=v.x,oz=v.z,r=v.speed*dt;v.x=clamp(v.x+Math.sin(v.yaw)*r,-125,125);v.z=clamp(v.z+Math.cos(v.yaw)*r,-125,125)
 for(let n of s.nodes){
 let d=dist(n,v),radius=obstacle(n)-.37
 if(d<radius&&d>0){v.x=n.x+(v.x-n.x)*radius/d;v.z=n.z+(v.z-n.z)*radius/d;v.speed*=.42}
 }
 s.km+=Math.hypot(v.x-ox,v.z-oz)/1000
 let trail=s.track??=[]
 if(!trail.length||dist(trail.at(-1),v)>.38){
 trail.push({x:v.x,z:v.z,yaw:v.yaw})
 if(trail.length>360)trail.shift()
 }
 v.b=clamp(v.b+(dist(v,s.nodes[0])<10?3:-Math.abs(r)*(s.l==1?.18:.106)),0,100)
 if(s.drop&&dist(v,s.drop)<5){s.loot++;let type=s.drop.type;s.drop=null;s.mat+=s.mode==2?(type==1?11:3):type==1?12:6;if(type==2)s.spare++;if(type==3)s.charge+=400;note(s,'补给回收','Cargo recovered','loot')}
}
// Lock one stressed joint twenty seconds out. Closing that exact valve
// protects it; the rupture must not silently jump to another branch.
function vulnerable(s){
 let list=s.pipes.filter(e=>!e.closed&&!e.broken).sort((a,b)=>Number(!!a.sleeve)-Number(!!b.sleeve))
 return list[(s.hits*7+s.l)%Math.max(1,list.length)]
}
export function damage(s,hard=false){
 let e=s.pipes.find(q=>q.strain) || vulnerable(s)
 s.hits++
 if(e?.strain){
 delete e.strain
 if(e.closed||e.broken){
 if(e.closed&&!e.broken)s.blocked=(s.blocked||0)+1
 return note(s,'阀门已截断冲击','Surge contained at the valve','valve')
 }
 }
 if(e){e.temp=-4;if(hard||!e.sleeve){e.broken=true;s.rev++;note(s,'管束断裂！关阀或抢修','Breach! Isolate or patch','break')}else e.sleeve=false}
}
export function forecast(s){
 let period=fPeriod(s),next=period-s.t%period
 let id=Math.floor(s.t/period)
 return {next,id,kind:([0,1,2,3,1,0,3,2][(id+(s.l?3*s.l:0)+s.seed-17)%8]+4)%4}
}
// Forecast an isolated line with the remaining RTG network and the incoming
// front. This is a projection, since the player may rewire or lose that supply.
function thermal(hot,cold,heat,liner,wrapped){
 return (hot?16:-44)-(cold?27:0)+(heat?15:0)+(liner?15:0)+(wrapped?16:0)
}
export function shutTemp(s,e){
 const f=forecast(s),net=reachable(s,e)
 const heat=s.nodes.some((n,i)=>n.k===6&&net.has(i)&&n.on&&!n.dead)
 let temp=e.temp,N=Math.round(f.next/dt)
 for(let i=1;i<=N;i++){
 const cold=s.cold>dt*i||i===N&&f.kind===0
 temp+=(thermal(false,cold,heat,has(s,2),e.sleeve)-temp)*dt/15
 }
 return temp
}
function weather(s){
 let f=forecast(s)
 for(let k of ['storm','cold','rad','shake'])s[k]=Math.max(0,s[k]-dt)
 if(f.next==20){
 let hits=f.kind==2||f.kind==1&&s.stage>0||f.kind==0&&(!s.l||s.mode==1)
 let target=hits&&vulnerable(s)
 if(target)target.strain=true
 note(s,target?'接头受力！查管温，久关会冻裂':'注意下一轮预报',target?'Stress! Check heat before isolating':'Check the incoming front','alarm')
 }
 if(f.next==fPeriod(s)&&s.tick>0){
 let k=forecast({...s,t:s.t-1}).kind
 if(s.mode==3&&s.stage>=3){let n=Math.floor(s.stage/3);s.storm=16+Math.min(40,n*5);if(n>1)s.rad=19;if(n>2)damage(s,true)}
 if(k==0){s.cold=s.l||s.mode==1||s.stage?39:12;if(!s.l||s.mode==1)damage(s,true)}
 if(k==1){s.storm=44+s.stage*3;if(s.stage>0)damage(s)}
 if(k==2){s.shake=4;damage(s,true);if(s.stage>1)damage(s)}
 if(k==3)s.rad=35
 note(s,['寒潮','沙墙压近','地裂','粒子事件'][k],['Cold snap','Dust wall','Ground rupture','Solar particles'][k],'alarm')
 }
 let q=Math.floor(s.t/120)
 if(s.t%120==55){let a=q*2.4+s.l+.65,r=47+(q%4)*13;s.drop={...pos(Math.cos(a)*r,Math.sin(a)*r),type:s.package||1};s.package=0;note(s,'投送到达，窗口45秒','Cargo landed for 45 s','loot')}
 if(s.t%120==100)s.drop=null
}
const fPeriod=s=>s.mode==1?74:s.mode==3?81:92
export function step(s,input){
 if(s.end||s.choice)return
 s.cool=Math.max(0,Math.round(((s.cool||0)-dt)*5)/5);s.t=++s.tick/5;drive(s,input);weather(s);advance(s,note);siteTick(s);dispatch(s,note)
 let live=reachable(s),ns=s.nodes,h=ns[0],hard=s.mode==1
 ns.forEach((n,i)=>n.live=live.has(i))
 const count=k=>active(s,k).length
 let sun=(.65+.35*Math.cos(s.t/70))*(s.storm>0?.07:1)
 s.sun=s.blackout?0:sun
 let gen=6+active(s,3).reduce((p,n)=>p+22*s.sun*(n.shade?.07:1),0)+count(6)*7
 if(s.fast&&sprintIssue(s)){s.fast=false;note(s,'直送联锁停机，查管线和储量','Cross-feed tripped. Check pipe and reserves','alarm')}
 let pump=!!(s.over&&s.water>3&&count(2)&&count(1)&&h.p>=62&&s.work<quota(s))
 let demand=(s.fast?28:pump?10:0)+4+count(1)*4+count(2)*5+count(5)*3+s.pipes.filter(e=>!e.closed&&live.has(e.a)&&!e.broken).length*(s.cold?.96:.48)+(s.extra||0)
 let cap=500+count(4)*730+(has(s,0)?460:0)
 s.pumping=pump;s.gen=gen;s.load=demand;s.net=gen-demand;s.cap=cap
 s.power=gen+s.charge/dt>=demand
 s.charge=clamp(s.charge+s.net*dt,0,cap)
 let consumption=(.42+.07*Math.min(4,s.stage)+(hard?.12:0))*(has(s,3)?.78:1)
 h.p=Math.max(0,h.p-consumption*dt)
 s.pumped=!!(s.power&&count(1)&&s.water<120);s.produced=false
 s.water=clamp(s.water+(s.power?count(1)*(has(s,7)?1.45:.92):0)*dt,0,120)
 for(let n of active(s,2))if(s.power&&s.water>.17&&n.p<101){s.produced=true;n.p+=dt*(has(s,1)?1.9:1.28);s.water-=dt*.76}
 let heat=count(6)>0
 for(let e of s.pipes){
 let a=ns[e.a],b=ns[e.b],hot=!e.broken&&!e.closed&&a.live&&s.power
 let aim=thermal(hot,s.cold,heat,has(s,2),e.sleeve)
 e.temp+=(aim-e.temp)*dt/15
 if(e.failAt&&!e.closed)e.temp=Math.min(e.temp,(e.failAt-s.t)*.9)
 e.flow=e.reg&&!e.closed&&!e.broken?(b.inflow||0):0
 if(e.closed)continue
 if(e.temp<0&&!e.broken){e.broken=true;s.rev++;note(s,'冻裂！止漏后检查电力','Frozen line! Check power','break')}
 if(e.broken){for(let n of [a,b])n.p=Math.max(0,n.p-dt*n.p*.087)}
 else if(!e.reg){e.flow=(a.p-b.p)*.23;a.p-=e.flow*dt;b.p+=e.flow*dt}
 }
 // An unisolated leak beside the crew compartment also produces a
 // decompression injury. Remote isolated leaks do not injure the crew.
 let shock=0
 for(let e of s.pipes)if(e.broken&&!e.closed&&(e.a==0||e.b==0))shock+=h.p*.031
 s.shock=shock
 let hurt=shock+(h.p<48?1.15:0)+(!s.power?.36:0)+(s.rad&&(!count(5)||!s.power)?.88:0)+(s.hazard||0)
 s.hp=clamp(s.hp+dt*(hurt?-hurt:h.p>66?.09:0),0,100)
 if(s.hp<=0){s.end=-1;s.reason=h.p<48||shock?0:!s.power?1:s.rad?2:3;return}
 let ok=h.p>=62&&s.power&&s.water>1&&count(2)&&count(1)
 // Pressurised transfer depends on head and powered compressor throughput.
 s.rate=ok&&s.work<quota(s)?(.32+.80*clamp((h.p-62)/35,0,1)+(pump?1:0))*(has(s,5)?1.2:1)+(s.fast?6:0):0
 if(s.fast&&ok){s.water-=dt*1.8;for(let n of ns)if(n.live)n.p=Math.max(0,n.p-dt*.54)}
 if(pump&&s.power){s.water-=dt*1.05;for(let n of ns)if(n.live)n.p=Math.max(0,n.p-dt*.092)}
 s.work=Math.min(quota(s),s.work+dt*s.rate)
 s.healthy=!!ok
 if(s.t-s.begin>limit(s)){s.end=-1;s.reason=4;return}
 if(ok&&s.work>=quota(s)&&mission(s)){
 if(s.stage>=2&&s.mode!=3){s.fast=false;s.end=1;return}
 s.call=null;s.stage++;s.work=0;s.begin=s.t;s.goal=0
 s.fast=s.over=false
 const kits=[[[6,1],[3,5]],[[4,7],[6,3]],[[8,2],[1,7]],[[5,0],[6,8]],[[7,3],[5,2]],[[4,1],[0,8]]]
 s.choice=kits[s.l%kits.length][(s.stage-1)%2];siteInit(s)
 }
}
export const quota=s=>[185,235,260][Math.min(2,s.stage)]+(s.mode==1?35:0)+(s.l%3)*10
export const limit=s=>quota(s)+(s.mode==1?81:s.mode==3?Math.max(50,130-12*s.stage):s.mode==2?128:110)
import {missions} from './site.js'
export function siteInit(s){s.target=null;s.need=1;missions[s.l]?.init(s)}
export function siteTick(s){missions[s.l]?.tick?.(s)}
export function siteAct(s,k,i,j){return missions[s.l]?.action?.(s,k,i,j)??false}
export function mission(s){if(s.l)return missions[s.l]?.win?.(s)??s.goal>=s.need;return s.stage==0?reachable(s).size>=4&&hasLoop(s):s.stage==1?s.loot>=2&&s.exports>=1:s.repairs+(s.blocked||0)>=2&&s.exports>=2&&s.nodes[0].p>=75}
