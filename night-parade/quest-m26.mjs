// Nights two to five: each is won in its own way, and says so before you go in.
// Rules live here. Old checkpoints (g.v 2 or 3) never come through this file.
import {dt,clamp,dist,point,min,max,abs,floor,hypot,sin,cos,PI,plan} from './core-m26.mjs'
export const quests={
1:{need:60,unit:['里','miles'],act:['送车到站','Escort the cart'],
 win:['把驿车送到六十里外的驿站','Bring the cart to the station, 60 miles on'],
 rule:['贴着车，车才跑得快。三只妖王先后拦路，拦着就走不动。过栅口能撞伤他','The cart only makes good time while you ride beside it. Three kings block the road; pass a gate to ram them'],
 lose:['驿车被啃坏，或者你倒下','The cart is wrecked, or you fall'],
 short:['贴车赶路，走满六十里','Ride beside the cart for 60 miles']},
2:{need:24,unit:['面镜','mirrors'],act:['踩碎真镜','Break true mirrors'],
 win:['踩碎二十四面真镜','Break twenty-four true mirrors'],
 rule:['每八面逼出一次妖王。灯火伤不了他多少，踩中真镜才能重创他','Every eighth mirror draws out the king. Your lantern barely marks him: stepping on a true mirror does'],
 lose:['你倒下。红影碰不得，青印晾太久也会伤你','You fall. Red echoes burn, and so does a jade seal left too long'],
 short:['踩青印，避红影','Step on jade seals, not red echoes']},
3:{need:360,unit:['秒','s'],act:['守门到天亮','Hold until dawn'],
 win:['城门撑满六分钟，天就亮','Keep the gate standing for six minutes'],
 rule:['不用杀妖王。他只管砸门，扇风能推他回去。金甲扛着门板，火烧不透，要冲刺撞碎','You need not kill the king. He only wants the gate: fan him back. Gilded brutes carry doors no fire can pass: dash through them'],
 lose:['城门被砸开，或者你倒下','The gate falls, or you do'],
 short:['挡住金甲和妖王，别让他们碰门','Keep brutes and king off the gate']},
4:{need:5,unit:['次','falls'],act:['引王落水','Sink the king'],
 win:['让雪伞姬落水五次','Drop the Frost Veil through the ice five times'],
 rule:['先用灯火打破她的伞，再绕着裂冰走，她追过来就会掉下去','Burn through her umbrella, then lead her over the cracks you leave behind'],
 lose:['你倒下。自己走过的冰也会裂','You fall. The ice you walked on breaks under you too'],
 short:['打破伞，引她踩裂冰','Break her umbrella, then lead her onto cracks']}}
// Every number that sets how hard these four nights are.
export const K={
1:{base:1.45,per:.06,cap:.8,near:.7,away:.62,miss:15,rate:.155,crowd:.45,king:.4,heal:4,sync:.02},
2:{late:18,echo:18,crowd:.85,king:.7,heal:5,every:15,sync:.06},
3:{toll:9,ram:4,door:2,mend:18,clock:11,crowd:.34,king:.3,sync:0,bash:3},
4:{ice:11,crowd:.5,king:.4,heal:23,bare:14,back:30,crack:.3,sync:0}}
const S=(at,k,note)=>({at,k,note})
// After the listed events the list goes round again, a little faster, until the night is won.
const route=(o,...events)=>{
 const from=events.findIndex(e=>e.k==='gold'),span=events.at(-1).at-events[from].at+38
 for(let i=1;i<4;i++)for(const e of events.slice(from,from+events.length))if(events.length<60&&e.at<events[from].at+span&&!e.again)events.push({...e,at:Math.round(e.at+span*i),again:1})
 return {end:1e9,kings:[],surge:2.4,ferry:[0,0],fresh:true,drafts:n=>n<9?26:54,...o,events:events.sort((a,b)=>a.at-b.at)}
}
export const ROUTES={
1:route({phases:[0,20,40]},S(21,'raid'),S(48,'odd','thief'),S(82,'lane'),S(128,'gold'),S(160,'odd','gong'),S(192,'dark'),S(238,'odd','bomb'),S(278,'drake'),S(322,'lane'),S(362,'odd','door'),S(402,'brute')),
2:route({phases:[0,8,16]},S(26,'odd','bomb'),S(58,'gold'),S(92,'rite',2),S(130,'odd','thief'),S(164,'dark'),S(206,'odd','gong'),S(244,'drake'),S(286,'rite',5),S(322,'odd','door'),S(360,'brute')),
3:route({phases:[0,120,240],wall:[70,185,290]},S(18,'odd','door'),S(48,'gold'),S(98,'odd','bomb'),S(146,'odd','gong'),S(166,'drake'),S(214,'rite',4),S(258,'brute'),S(318,'dark'),S(335,'last')),
4:route({phases:[0,2,4]},S(34,'odd','bomb'),S(66,'gold'),S(104,'rite',6),S(140,'odd','gong'),S(180,'drake'),S(222,'odd','thief'),S(256,'brute'),S(300,'rite',2))}
export const QNEW=g=>g.v===4
const tell=(g,k,note=0)=>{g.news={k,note,t:g.t}}
const add=(g,k,v)=>{g.tally[k]=(g.tally[k]||0)+v}
const kingOf=g=>g.en.find(e=>e.boss&&e.hp>0)
function summon(g,api,x=0,z=-8){
 const n=min(3,(g.called||0)+1);g.called=(g.called||0)+1;g.calledAt=g.t
 const e=api.spawn(g,g.n,x,z,n);e.hp=e.cap=e.cap*K[g.n].king;tell(g,'king',n);return e
}
export function win(g){if(!g.won){g.won=1;tell(g,'won')}}

// Night two. Distance is earned beside the cart. A king on the road stops it dead.
export function road(g,api){
 const {hit,hurt,fx,reward,shatter}=api
 const length=[221,193,169][g.phase],king=kingOf(g),need=quests[1].need
 if(g.change||g.road==null){g.road??=0;g.roadAt=g.road}
 const near=g.cart&&dist(g.cart,g)<5
 g.pace2=(g.pace2??1)+((near||king?1:.45)-(g.pace2??1))*.05
 g.road+=dt*g.pace2
 const frame=(g.road-g.roadAt)*30,s=frame%length/length,j=floor(frame/length)
 if(!g.cart||g.change||g.cart.j!==j){
  const lane=((j*3+floor(j/3)+1)%5-2)*3.1
  g.cart={x:-7,z:lane,old:g.cart?.z||0,pass:false,gate:lane,j}
  if(g.phase===1)g.cart.gate=clamp(lane+3.1*(lane>0?-1:1),-6.2,6.2)
 }
 const a=g.cart
 if(g.lane)a.gate=clamp(a.gate,-2.4,2.4)
 a.z=a.old+(a.gate-a.old)*clamp(s*2,0,1);a.wall=17-s*34
 if(g.phase===1&&s>.58)a.z=a.gate+(a.z-a.gate)*(1-s)+(clamp(a.gate+3.1,-6.2,6.2)-a.gate)*clamp((s-.58)*4,0,1)
 g.x=clamp(g.x,-12,12)
 const dx=g.x-a.x,dz=g.z-a.z
 if(abs(dx)<1.98&&abs(dz)<1.52){
  if(1.98-abs(dx)<1.52-abs(dz))g.x=a.x+(dx<0?-1.98:1.98)
  else g.z=clamp(a.z+(dz<0?-1.52:1.52),-(g.lane||8.4),g.lane||8.4)
 }
 if(abs(g.x-a.wall)<.75&&!a.pass){
  a.pass=true
  if(abs(g.z-a.gate)<1.86){
   reward(g,g,K[1].heal);g.m=min(100,g.m+6)
   if(king){king.open=max(king.open||0,5);shatter(g,king,.12)}else g.done=min(g.done+.6,need)
  }else if(!g.run){hurt(g,8,'wall');g.m-=K[1].miss;add(g,'gate',K[1].miss)}
 }
 if(g.f%90===0&&dist(a,g)<4.5){fx(g,'bell',a,4);for(const e of g.en)if(dist(e,a)<4){e.st=1.4;hit(g,e,13)}}
 if(g.f%60===0){
  const n=g.en.filter(e=>dist(e,a)<3&&e.hp>0).length,v=K[1].base+min(K[1].cap,n*K[1].per)
  g.m=max(0,g.m-v);add(g,'gnaw',v);if(n>2)fx(g,'burst',a,2)
 }
 if(near)g.m=min(100,g.m+dt*K[1].near)
 else{g.m-=dt*K[1].away;add(g,'away',dt*K[1].away)}
 if(g.phase===2){a.rival=point(17-34*((s+.43)%1),-a.gate);if(dist(g,a.rival)<1.44)hurt(g,12,'cart')}
 if(g.lane)a.z=clamp(a.z,.9-g.lane,g.lane-.9)
 if(g.m<=0){g.end=-1;g.reason='cart'}
 g.targets=[{x:-5,z:a.z,kind:'gap',r:2.8}]
 const stop=((g.called||0)+1)*20
 if(!king){
  if(g.bosses>=3)win(g)
  else if((g.called||0)<3){g.done=min(stop,g.done+dt*(near?K[1].rate:.03));if(g.done>=stop)summon(g,api,9,0)}
 }
 g.near=near
}
// Night three. The king is drawn out by every eighth mirror and only mirrors really hurt him.
export function glass(g,a,h,api){
 const {hit,hurt,fx,reward,shatter,station,mark,roll}=api,king=kingOf(g),need=quests[2].need
 if(!a.real||g.t>=a.next){
  let p=roll(g);if(abs(p.x)<4)p.x=p.x<0?-6:6
  if(h===1&&!king&&g.done%2)p={x:p.x*.5,z:p.z*.5}
  a.real=p;a.home={...p};a.next=g.t+K[2].every-h*1.5;a.used=false
 }
 const p=a.real
 // Second ground: the true mirror drifts, so its echo drifts too.
 if(h>=1&&!a.used){p.x=clamp(a.home.x+2.4*sin(g.t*.9),-12,12);p.z=clamp(a.home.z+1.6*cos(g.t*.7),-7,7)}
 g.targets=[mark(-p.x,-p.z,'hole',1.8)]
 if(h)g.targets.push(mark(-p.x,p.z,'hole',1.5))
 if(h===2){
  if(g.f%6===0)g.trail.unshift(point(g.x,g.z))
  if(g.trail.length>13)g.targets.push(mark(-g.trail[12].x,-g.trail[12].z,'hole',1.3))
  g.trail.length=min(g.trail.length,14)
 }
 for(const e of g.targets)if(dist(e,p)>e.r+1.6&&dist(e,g)<e.r)hurt(g,K[2].echo,'mirror')
 if(!a.used&&station(g,p,'◆')){
  a.used=true;reward(g,p,K[2].heal);a.next=g.t+(king?6:6.5)
  for(const e of g.en)if(!e.boss){e.x=-e.x;e.z=-e.z;e.st=1;hit(g,e,8)}
  if(king){
   const from={x:king.x,z:king.z};king.open=6
   king.x=clamp(p.x+(p.x>0?-3.4:3.4),-12,12);king.z=clamp(p.z,-7,7);fx(g,'arc',from,1,.5,king.x,king.z);shatter(g,king,.24)
  }else{
   g.done=min(need,g.done+1)
   if(g.done%8===0&&(g.called||0)<3)summon(g,api,-p.x,-p.z)
  }
 }
 a.left=max(0,a.next-g.t)
 if(!a.used&&g.t+dt>=a.next){hurt(g,K[2].late,'mirror');g.late=(g.late||0)+1}
 g.power=a.used?1.6:.62
 if(g.bosses>=3)win(g)
}
// Night four. Outlast the clock. He walks at the gate, not at you.
export function wall(g,a,h,api){
 const {spawn,fx,mark}=api,split=h===1,z=split?(floor(g.t/10)%2?5:-5):0,T=plan(g),king=kingOf(g)
 g.targets=split?[mark(-9,7.6,'gap',2.7),mark(9,7.6,'gap',2.7)]:[mark(0,7.6,'gap',2.8)]
 g.done=min(quests[3].need,g.t)
 if(!g.won&&(!a.clock||--a.clock===0)){
  a.clock=floor((K[3].clock-h*2)*30)
  for(let j=0;j<(h===2?2:1);j++){
   const e=spawn(g,3,(api.random(g)-.5)*25,-9);e.siege=true;e.toll=K[3].toll;e.hp=e.cap=45+h*15;e.spd=1.46;e.gate=split?(z<0?-9:9):0;e.odd='door';e.door=1;e.armor=1
  }
 }
 let first=99
 for(const e of g.en)if(e.siege&&e.hp>0){
  if(split&&!e.gate)e.gate=e.x<0?-9:9
  if(!split)e.gate=0
  const t=point(e.gate,7.6),d=dist(e,t)
  if(d<1.3){e.hp=0;const cost=e.armor?K[3].toll:K[3].door;g.m-=cost;add(g,e.armor?'brute':'door',cost);fx(g,'burst',e,4)}
  else if(d<first){first=d;g.focus=point(e.x,e.z+1);g.urgent=d<6}
 }
 if(king){
  king.gate??=split?(king.x<0?-9:9):0;if(!split)king.gate=0
  const d=dist(king,point(king.gate,7.6))
  if(d<2.6){
   king.knock=(king.knock??1)-dt
   if(king.knock<=0){king.knock=2.2;king.swing=.5;g.m-=K[3].ram;add(g,'ram',K[3].ram);fx(g,'crack',point(king.gate,7.6),4,.6);fx(g,'burst',point(king.gate,7.6),4)}
  }
  if(d<9){g.focus=point(king.x,max(king.z-1.5,-7));g.urgent=d<4}
 }
 const i=g.called||0
 if(i<3&&g.t>=T.wall[i]&&!king)summon(g,api)
 if(g.m<=0&&!g.won){g.end=-1;g.reason='gate'}
 else if(g.t>=quests[3].need)win(g)
}
// Night five. Fire opens her umbrella; only the water takes her.
export function thaw(g,a,h,api){
 const {hit,hurt,fx,mark,trap,heal,shatter}=api,king=kingOf(g)
 if(!a.ice){a.ice=g.floe||[];a.vx=a.vz=0}
 g.floe=null
 g.speed=.8
 a.vx=.93*a.vx+g.dx*.003;a.vz=.93*a.vz+g.dz*.003
 g.x=clamp(g.x+a.vx,-14.6,14.6);g.z=clamp(g.z+a.vz,-8.4,8.4)
 if(g.f%(46-5*h)===0){
  a.ice.push({...mark(g.x,g.z,'hole',1.49),born:g.t})
  if(h===2&&a.ice.length%4===0)a.ice.push({...mark(-g.x,g.z,'hole',1.9),born:g.t})
 }
 if(h&&g.f%570===0)for(let i=-2;i<=2;i++)if(i!==floor(g.t/19)%5-2)trap(g,point(i*6,-9),2.75,2.5,point(i*6,9))
 g.targets=a.ice=a.ice.filter(p=>g.t-p.born<9.5+h*1.5)
 for(const p of a.ice)if(g.t-p.born>1.42){
  if(dist(g,p)<p.r*.86&&!g.run)hurt(g,K[4].ice,'ice')
  for(const e of g.en)if(!e.boss&&dist(e,p)<p.r){e.st=.6;hit(g,e,1.6);if(e.hp<=0)g.goal++}
 }
 if(g.f%300===0&&g.goal>10)heal(g,6)
 if(king){
  if(king.bare>0){
   king.bare-=dt;king.fire=0
   const under=a.ice.find(p=>g.t-p.born>1.1&&dist(p,king)<p.r+.35)
   if(under){
    g.done++;g.bosses=min(3,g.done);king.hp=0;a.back=g.t+K[4].back;a.spot={x:g.x>0?-10:10,z:-6};heal(g,K[4].heal);g.score+=300
    fx(g,'boom',king,5,.8);fx(g,'bell',king,12,1);fx(g,'splash',king,3,.9);tell(g,'sunk',g.done)
    for(const e of g.en)if(!e.boss&&dist(e,king)<8){e.st=3;hit(g,e,60)}
    if(g.done>=quests[4].need)win(g)
   }else if(king.bare<=0){king.bare=0;king.hp=king.cap*.42;g.shut=(g.shut||0)+1;fx(g,'bell',king,4);tell(g,'shut')}
   if(g.f%15===0&&king.bare>0)g.focus=a.ice.filter(p=>g.t-p.born<8).sort((p,q)=>dist(p,king)-dist(q,king))[0]||null
  }
  else if(!king.crossed||g.t-king.crossed>2.5){
   // Open water chews at the umbrella as well: leading her over cracks always helps.
   if(a.ice.some(p=>g.t-p.born>1.42&&dist(p,king)<p.r)){king.crossed=g.t;shatter(g,king,K[4].crack)}
  }
 }else if(!g.won&&g.t>=(a.back??22)&&g.done<quests[4].need){
  const b=min(3,1+floor(g.done/2)+(g.done>2?1:0));g.called=b-1;const e=summon(g,api,a.spot?.x??(g.x>0?-10:10),-6);a.spot=null
  e.hp=e.cap=e.cap*(1+.12*g.done);tell(g,'king',g.done+1)
 }
}
// Her umbrella breaks instead of her.
export function bare(g,e,fx){e.hp=1;e.bare=K[4].bare;e.rage=1;e.fire=0;fx(g,'crack',e,4,.7);fx(g,'bell',e,5,.7);tell(g,'bare')}

// Result page, nights two to five: how far off it was, what did it, and what to pick next time.
export function reckon(g,items,fusions){
 const q=quests[g.n],t=g.tally,left=max(0,Math.ceil(q.need-g.done)),b=g.bag
 const gap={1:[`走了 ${floor(g.done)} 里，离驿站还差 ${left} 里`,`${floor(g.done)} miles done, ${left} short of the station`],
 2:[`碎了 ${g.done} 面镜，倒了 ${g.bosses} 次王，还差 ${left?left+' 面':'最后一次王'}`,`${g.done} mirrors broken, king beaten ${g.bosses} of 3. ${left?left+' mirrors to go':'Only the king was left'}`],
 3:[`守了 ${floor(g.t/60)} 分 ${floor(g.t%60)} 秒，还差 ${left} 秒天亮`,`Held for ${floor(g.t/60)}:${String(floor(g.t%60)).padStart(2,'0')}. Dawn was ${left} s away`],
 4:[`她落水 ${g.done} 次，还差 ${left} 次`,`She fell in ${g.done} times. ${left} more were needed`]}[g.n]
 let why,pick=[1,2]
 const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1])[0]?.[0]
 if(g.reason==='cart'){
  const k=top({gnaw:t.gnaw||0,away:t.away||0,gate:t.gate||0,raid:t.raid||0}),sum=(t.gnaw||0)+(t.away||0)+(t.gate||0)+(t.raid||0)||1,pc=Math.round((t[k]||0)/sum*100)
  why={gnaw:[`驿车是被围上来的妖啃坏的（占 ${pc}%）`,`Spirits crowding the cart did ${pc}% of the damage`],away:[`你离车太远，车自己散的（占 ${pc}%）`,`You rode too far from it: ${pc}% of the damage`],gate:[`撞栅栏撞坏的（占 ${pc}%）`,`Missed gates did ${pc}% of the damage`],raid:[`被粉印劫匪拆的（占 ${pc}%）`,`Pink raiders did ${pc}% of the damage`]}[k]
  pick=k==='gate'||k==='away'?[6,5]:[5,6]
 }else if(g.reason==='gate'){
  const k=top({ram:t.ram||0,brute:t.brute||0,door:t.door||0})
  why={ram:[`城门多半是妖王砸的（${floor(t.ram)} 点）`,`The king himself did most of it (${floor(t.ram)})`],brute:[`放过去的金甲太多（${floor(t.brute)} 点）`,`Too many gilded brutes got through (${floor(t.brute)})`],door:[`门板鬼撞的（${floor(t.door)} 点）`,`Door Ghouls rammed it (${floor(t.door)})`]}[k]
  pick=k==='ram'?[2,1]:k==='door'?[6,5]:[3,4]
 }else{
  const k=top(t.hp||{})
  pick=['mirror','ice','wall','curse'].includes(k)?[0,7]:g.killer?.ring>=5?[1,2]:[5,6]
 }
 // A pair already under way beats the general advice.
 const pairs=fusions.map(([i,j])=>[i,j]),whole=pairs.some(([i,j])=>b[i]>=2&&b[j]>=2),near=[...pairs].sort((p,q)=>min(2,b[q[0]])+min(2,b[q[1]])-min(2,b[p[0]])-min(2,b[p[1]]))[0]
 const nm=(i,L)=>items[i][L],kinds=b.filter(Boolean).length
 const next=L=>whole?(L?`Next time take ${nm(pick[0],1)} and ${nm(pick[1],1)} early: they answer this.`:`下次早点拿「${nm(pick[0],0)}」和「${nm(pick[1],0)}」，正好治这个`)
 :(L?`You held ${kinds} relics but no pair at rank two. Next time get ${nm(near[0],1)} and ${nm(near[1],1)} to two each, first.`:`法器拿了 ${kinds} 种，没有一对升到两阶。下次先把「${nm(near[0],0)}」「${nm(near[1],0)}」各拿到两阶`)
 return {gap,why,next:[next(0),next(1)]}
}
