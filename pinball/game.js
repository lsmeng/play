import {enter,duelStep,duelBuild,duelGoal,warning} from './duel.js'
import {layouts} from './layout.js'
import {skySetup,skyBefore,skyBuild,skyForce,skyInput} from './sky.js'
import {step,fresh,emit,bounce,points,ball,rails,pilot,rand,HZ} from './physics.js'
export const names=[
 ['青丘','Green Hills','九尾狐','Nine Tails','定住狐火，撞碎幻象','Bind the flames and break the mirage','#53cfb3','#a83a30'],
 ['归墟','The Maelstrom','旋龟','Whirling Tortoise','入涡后择机出射，击碎龟甲','Release from orbit toward a shell','#489cbe','#447a85'],
 ['雷泽','Thunder Marsh','夔','Storm Ox','按谱敲钟，调换钟位接下一音','Play the sequence by transposing bells','#8780cc','#b65f23'],
 ['汤谷','Sunrise Valley','三足金乌','Sun Crow','分裂日珠，保住多球同辉','Split the sun and keep it aloft','#e8833f','#dd4c1e'],
 ['昆仑','Mount Kunlun','开明兽','Gate Warden','升降群峰，打开通往山门的路','Move mountains to open the gate','#a3a873','#a85e36'],
 ['羽渊','Feather Pool','应龙','Rain Dragon','开闸逆流，借水势冲击龙珠','Ride the upstream current to the pearl','#3095dc','#695595'],
 ['大荒','Ash Wilds','毕方','Fire Crane','火势满百则败，行雨压火抢救林木','Extinguish fires before heat reaches 100','#db4934','#dd6019'],
 ['北冥','Northern Sea','鲲','Great Kun','两层交替击冰，潜入深海再跃起','Dive and breach to shatter the ice','#4776b9','#153287'],
 ['常羊','Headless Hill','刑天','Xingtian','飞斧入红区按唤灵格挡，趁破盾反击','Parry in red and hit the exposed shield','#c47841','#862527'],
 ['钟山','Daybreak Peak','烛龙','Torch Dragon','翻转昼夜与重力，双端挡板护住日月','Reverse gravity and guard both ends','#876693','#612654'],
]
const OPEN=[.4,8]
export const labels=[['山海纪','Journey'],['悬赏','Bounty'],['追影','Ghost'],['每日一局','Daily'],['逆鳞','Wrath'],['双生','Twins'],['孤注','Last stand'],['回响','Replay'],['十域远征','Expedition'],['天象图','Zodiac']]
export function start(level=0,mode=0,seed=73,sky=0){
 let s=Object.assign(fresh(seed),{level,seed0:seed,mode,path:[],relics:[],left:[5,4,5,4,4,3,1,5,8][mode]||5,stage:0,progress:0,clock:0,cooldown:0,magic:0,cycle:0,phase:0,age:0,active:0,spirit:0,targets:[],split:false,last:0,integrity:3,reverse:false,streak:0,marks:0,clockLimit:mode===1?90:mode===4?135:0})
 if(mode===9){skySetup(s,sky);s.left=sky>=12?1:2;s.ward=sky>=12}
 build(s)
 return s
}
// A newcomer's first table. Three dark lanterns stand still, each hit lights one,
// and the third wakes the fox. The opening ball always takes the same path.
export function opening(charge=OPEN[0],seed=OPEN[1]){
 let s=start(0,0,seed)
 s.first={charge,t0:0,auto:0,gifts:0,got:[0,0,0]};build(s)
 return s
}
const demands={
 1:[2,3,4],
 2:[4,4,5],
 3:[3,3,5],
 6:[3,4,4],
 8:[1,2,2],
 //needs
}
export function need(s){return (s.hunt?3:(demands[s.level]||[3,3,4])[s.stage])+(s.mode===4?1:0)}
function target(s,x,y,r,id,lit,kind='jade'){
 s.targets.push({x,y,r,id,lit,kind})
}
export function build(s){
 let l=s.level,t=s.clock/HZ,p=s.progress,f=s.phase/HZ,boss=s.stage===2,mid=s.stage===1
 s.targets.length=0
 if(s.hunt){
  duelBuild(s,target)
  if(s.mods)skyBuild(s)
  return
 }
 if(l===1){
 let angle=mid?Math.sin(t)*.55:boss?t*.76:0
 for(let i=0;i<3;i++){
  let u=angle+i*2.094-1.57
  target(s,195*Math.cos(u),362+201*Math.sin(u),boss?38:44,i,!boss||p%3===i,'shell')
 }
}
 if(l===2){
 for(let i=0;i<3;i++){
  let note=(i+s.cycle)%3,index=scoreNote(s)
  target(s,155*(i-1),i===1?212:390+(boss?Math.sin(t*2+i)*100:mid?70:0),45,note,note===index,'bell')
  s.targets.at(-1).label=String(note+1)
 }
}
 if(l===3){
 let r=boss?100:155
 for(let i=0;i<(boss?1:3);i++){
  target(s,boss?146*Math.sin(t*1.7):r*(i-1),boss?354-37*p:i===1?165:330,43,i,s.balls.filter(b=>!b.burnt).length>=(boss?3:2)&&(!mid||i===(p+1)%3),'sun')
 }
}
 if(l===4){
 for(let d of [-1,1]){
  let want=d===((s.stage+p)%2?1:-1)
  target(s,d*134,212+(mid?64*Math.sin(t+d):0),43,d,want&&s.cycle===(d===1?1:0),'gate')
  if((s.cycle===0?1:-1)===d)target(s,d*134,389,73,d+3,false,'peak')
 }
 if(boss)target(s,Math.sin(t*1.7)*100,542,38,9,false,'peak')
}
 if(l===5){
 for(let d of [-1,1])target(s,d*157,182+((boss||mid)?Math.cos(t*1.5)*47:0),48,d,!!s.magic&&(!boss||d===(p%2?1:-1)),'pearl')
 target(s,mid?85*Math.sin(t*1.5):0,408,42,0,false,'whirl')
}
 if(l===6){
 for(let i=0;i<4;i++){
  let a=i*1.571+(boss?t*.7:.785),active=i===(p+s.stage)%4
  target(s,Math.sin(a)*168,357+Math.cos(a)*183,41,i,active,active?'flame':'ash')
 }
}
 if(l===7){
 let d=s.cycle,active=d===(p+1+s.stage)%2
 for(let j of [-1,1])target(s,j*(d?158:103),d?388+j*82:246+(boss?92*Math.sin(t*1.7):0),d?44:53,j,active&&(!boss||j===(p%2?1:-1)),d?'whirl':'ice')
 if(mid||boss)target(s,0,d?188:505,33,0,false,'moon')
}
 if(l===8){
 target(s,boss?137*Math.sin(t*2):0,260,62,0,s.magic>0,'shield')
 for(let d of [-1,1])target(s,d*168,mid?430:470,39,d,false,'moon')
}
 if(l===9){
 for(let i of [-1,1]){
  target(s,(boss?Math.sin(t*1.7)*144:mid?-125:50)*i,500+i*135,46,i,Number(s.reverse)===(s.stage+p+1)%2&&i===(s.reverse?1:-1),i===1?'moon':'sun')
 }
}
 //build
 if(!l&&s.first&&!s.stage){
  for(let i=0;i<3;i++)target(s,(i-1)*154,i===1?242:386,42,i,!s.first.got[i],s.first.got[i]?'flame':'jade')
 }else if(!l){
  let w=Math.sin(f*2)
  if(boss){
   target(s,125*Math.sin(f*1.6),233+65*w,52,0,s.magic>0,'core')
   for(let d of [-1,1])target(s,d*(152+35*w),454,31,d,false,'moon')
  }else{
   let ix=Math.floor(f/(mid?1.35:2.4))%3
   for(let i=0;i<3;i++)target(s,(i-1)*154+(mid?38*w:0),i===1?242:386+(mid?(i-1)*67*w:0),42,i,i===ix)
  }
 }
 if(s.mods)skyBuild(s)
}
function win(s){
 s.end='win'
 s.rush=1000*Math.max(0,150-Math.ceil(s.clock/HZ))
 s.score+=2500*s.left+s.rush
 emit(s,'win')
}
export function chargeNeeded(s){return s.hunt?!s.strike:s.level!==1&&s.level!==8&&s.stage===2&&!s.strike}
function credit(s,a){if(s.end||chargeNeeded(s))return
 s.strike=false;if(s.mods?.includes(11))s.clockLimit+=9
 s.progress++;s.spent=0;s.streak=Math.max(s.combo,s.streak);s.last=s.clock;points(s,a.x,a.y,500);emit(s,'break',a.x,a.y,s.progress)
 if(s.progress>=need(s)){
  if(s.hunt){win(s);return}
  if(s.mods?.length===2)s.ward=true
  if(s.stage===2){enter(s);return}
  s.stage++;s.progress=0;s.age=0;s.phase=0;s.magic=0;s.cooldown=0;s.cycle=0;s.marks=0
  emit(s,'wake',0,270,s.stage)
 }
}
function before(s,cast){
 s.clock++;s.age++;if(s.mods)skyBefore(s)
 if(s.cooldown)s.cooldown--
 if(!s.hunt&&s.magic)s.magic--
 if(s.clockLimit&&s.clock>=s.clockLimit*HZ){s.end='loss';s.reason='time';return}
 if(s.mode===5&&s.balls.length===1&&s.fire===s.t)s.balls.push(ball(-78,530,500,-510))
 let l=s.level
 if(s.hunt){
  duelStep(s,cast)
  if(l===5)s.tideAngle=(s.tideAngle||0)+(s.magic?-1.25:.58)
  if(l===6&&s.heat>=100){s.end='loss';s.reason='heat'}
  if(l===7)s.depth=(s.depth||0)+(s.cycle-(s.depth||0))*.07
  build(s)
  return
 }
 if(cast&&!s.cooldown){
  s.pulses++;s.magic=HZ*4;s.cooldown=HZ*6;emit(s,'pulse')
  if(l===1){
 s.cooldown=45;s.magic=0
 for(let b of s.balls)if(b.orbit){
  let a=b.orbit+Math.PI/2;b.vx=Math.cos(a)*1410;b.vy=Math.sin(a)*1410;b.orbit=b.orbitTime=0;b.free=HZ*2
 }
}
 if(l===2){s.cycle=(s.cycle+1)%3;s.magic=0;s.cooldown=54}
 if(l===3){
 s.magic=0;s.cooldown=1050
 let b=s.balls[0]
 if(s.balls.length<3)s.balls.push(ball(-b.x*.68,Math.min(580,b.y+65),-b.vx*.76,-835))
 if(s.stage===2&&s.balls.length<3)s.balls.push(ball(-120,430,120,-790))
}
 if(l===4){s.cycle=1-s.cycle;s.cooldown=204;s.magic=0}
 if(l===5){s.magic=960;s.cooldown=1296}
 if(l===6){s.magic=600;s.cooldown=1680;s.heat=Math.max(0,(s.heat||0)-12)}
 if(l===7){s.cycle=1-s.cycle;s.cooldown=280;s.magic=0}
 if(l===8){
 if(s.axe>.65){s.magic=HZ*5;s.axe=0;s.cooldown=HZ;emit(s,'break',0,710)}
 else{s.magic=0;s.cooldown=110}
}
 if(l===9){s.reverse=!s.reverse;s.cooldown=210;s.magic=0}
 if(s.relics.includes(1))s.cooldown=Math.round(s.cooldown*.8)
 s.full=s.cooldown;s.duration=s.magic
 }
 if(l===6){
 s.heat=Math.max(0,(s.heat||0)+(s.magic?-3:4+s.stage*.82)/240)
 if(s.heat>=100){s.end='loss';s.reason='heat'}
}
 if(l===5)s.tideAngle=(s.tideAngle||0)+(s.magic?-1.25:.58)
 if(l===7)s.depth=(s.depth||0)+(s.cycle-(s.depth||0))*.07
 if(l===8&&!s.magic){
 s.axe=(s.axe||0)+1/(HZ*(5-.7*s.stage))
 if(s.axe>=1){s.axe=0;s.integrity--;emit(s,'push',0,851);if(!s.integrity){s.reason='axe';s.end='loss'}}
}
 //pre
 if(!(l===0&&s.magic))s.phase++
 build(s)
}
// Bend a newcomer's stroke a little toward the nearest dark lantern.
function guide(s,b){
 b.aim--
 let v=Math.hypot(b.vx,b.vy),h=Math.atan2(b.vy,b.vx),best=9
 if(!b.sure&&(b.vy>120||v<200))return
 for(let a of s.targets)if(a.lit&&(b.sure||a.y<b.y+60)){
  let d=Math.atan2(a.y-b.y,a.x-b.x)-h;d-=6.2832*Math.round(d/6.2832)
  if(Math.abs(d)<Math.abs(best))best=d
 }
 if(best===9)return
 const turn=b.sure?.07:.022;h+=Math.max(-turn,Math.min(turn,best));b.vx=v*Math.cos(h);b.vy=v*Math.sin(h)
}
function force(s,b){
 let l=s.level
 if(b.aim&&s.first&&!s.stage)guide(s,b)
 if(l===1&&!s.hunt){
 if(b.expired)b.expired--
 else if(b.free)b.free--
 else if(!b.rail){
  let r=Math.hypot(b.x,b.y-362)
  if(r<125||b.orbit){
   b.orbitTime=(b.orbitTime||0)+1
   if(b.orbitTime>720){
    b.orbitTime=b.orbit=0;b.vx=0;b.vy=780;b.free=0;b.expired=240
    emit(s,'wood',b.x,b.y,880)
    return
   }
   b.orbit=(b.orbit||Math.atan2(b.y-362,b.x))+.009
   b.x=83*Math.cos(b.orbit);b.y=362+83*Math.sin(b.orbit);b.vx=b.vy=0;return true
  }
  if(r<350){b.vx-=b.x*.043;b.vy-=(b.y-362)*.043}
 }
}
 if(l===5){
 if(b.wave)b.wave--
 if(Math.abs(b.x)>102&&b.y>236&&b.y<650){
  b.vy+=s.magic?-19:3
  b.vx+=(Math.sign(b.x)*177-b.x)*.094
  if(s.magic)b.wave=220
 }
}
 if(s.mods)skyForce(s,b)
 if(s.mode===4)b.vy+=(s.reverse?-1:1)*1.25
}
function contact(s,b){if(s.end)return
 for(let a of s.targets){
  let j=bounce(b,[a.x,a.y,a.x,a.y,a.r],.92,0,1,b.cool?0:310)
  if(!j||b.cool)continue
  b.cool=25
  points(s,a.x,a.y);emit(s,a.lit?'jade':'bell',a.x,a.y,j)
  let skilled=b.precise>=s.t
  if(skilled){
   // Spending a stored shot on the first bumper leaves bank shots possible.
   b.precise=0
   let bonus=s.mode===1?12000:3000
   s.score+=bonus;s.tricks=(s.tricks||0)+1
   emit(s,'precision',a.x,a.y,bonus)
  }
  let l=s.level
  if(s.hunt){
   if(a.kind==='beast'&&a.lit&&s.strike){
    credit(s,a)
    if(skilled&&!s.end){s.strike=true;credit(s,a)}
    if(l===7)s.cycle=s.progress%2
    if(l===9)s.reverse=!s.reverse
   }
   break
  }
  if(l===1&&a.lit&&b.free){credit(s,a);b.free=0}
 if(l===2){
 if(a.lit&&(s.stage!==2||s.cycle===s.progress%3)){credit(s,a)}
 else if(!a.lit&&s.stage===1){s.cycle=(s.cycle+1)%3;emit(s,'bell',a.x,a.y)}
}
 if(l===3&&a.lit&&s.balls.filter(b=>!b.burnt).length>=(s.stage===2?3:2)){
  if(s.stage===2&&!chargeNeeded(s)){
   // Sacrifice one satellite with each hit. Keep one alive to split again.
   let moon=s.balls.find(o=>o!==b)
   moon.burnt=true
   emit(s,'flare',moon.x,moon.y)
  }
  credit(s,a)
 }
 if(l===4&&a.lit)credit(s,a)
 if(l===5&&a.lit&&b.wave){credit(s,a);b.wave=0}
 if(l===6&&a.lit&&(s.stage!==2||s.magic)){
 credit(s,a);s.heat=Math.max(0,s.heat-4)
}
 if(l===7&&a.lit)credit(s,a)
 if(l===8&&a.lit){credit(s,a);s.magic=0}
 if(l===9&&a.lit)credit(s,a)
 //hit
  if(s.first&&!s.stage){if(a.lit){s.first.got[a.id]=s.t;b.aim=0;credit(s,a);if(s.stage){s.first.woke=s.t;emit(s,'fox',0,30)}}}
  else if(!s.level&&a.lit){
   credit(s,a);s.phase+=HZ*2.5
   if(s.stage===2)s.magic=0
  }
  break
 }
}
// A real upper ramp and submerged reef. The active rail set changes on dive.
export const strata=[
 [[-292,528,-172,577,10],[292,528,172,577,10]],
 [[-250,140,-146,202,9],[250,140,146,202,9]]
]
const layers=strata.map(a=>layouts[7].lines.concat(a))
function lines(s){return s.level===7?layers[s.cycle]:layouts[s.level].lines}
const game={before,force,contact,lines}
export function tick(s,m){
 step(s,s.mods?skyInput(s,m):m,game)
 // Never render the old seal layout on the exact step that starts a showdown.
 if(s.hunt&&s.age===0)build(s)
}
export function bot(s,skill=1){
 let m=pilot(s,skill)
 if(s.hunt)return skill&&warning(s)&&s.balls.length&&!s.cooldown&&!(s.old&32)?m|32:m
 if(skill&&s.balls.length&&!s.cooldown&&!(s.old&32)){
  let l=s.level,doCast=true
  if(l===1)doCast=s.balls.some(b=>b.orbit&&s.targets.some(a=>a.lit&&Math.cos(Math.atan2(a.y-b.y,a.x-b.x)-b.orbit-1.571)>.998))
 if(l===2)doCast=s.stage===2?s.cycle!==s.progress%3:s.balls.some(b=>s.targets.some(a=>!a.lit&&Math.hypot(b.x-a.x,b.y-a.y)<125))
 if(l===3)doCast=s.balls.length<(s.stage===2?3:2)
 if(l===4)doCast=s.cycle!==(s.stage+s.progress)%2
 if(l===7)doCast=s.cycle!==(s.progress+1+s.stage)%2
 if(l===8)doCast=s.axe>.73
 if(l===9)doCast=Number(s.reverse)!==(s.stage+s.progress+1)%2
 //bot
  if(doCast)m|=32
 }
 return m
}
export function goal(s,en=0){
 let b=s.stage===2
 let l=s.level,T=(a,b)=>en?b:a
 if(s.hunt)return duelGoal(s,en)
 if(chargeNeeded(s))return T('先挥板击球蓄势','Flip a ball to charge')
 if(l===1)return s.balls.some(a=>a.orbit)?T('三秒内沿箭头唤灵','Release within 3s'):T('引球入涡，再破甲','Enter vortex, break shell')
 if(l===2)return b&&s.cycle!==s.progress%3?T('唤灵转钟后再敲','Transpose before hit'):T('敲第 ','Strike ')+(scoreNote(s)+1)+T(' 钟','')+' · '+song[s.stage].slice(s.progress,need(s)).map(x=>x+1).join('')
 if(l===3)return s.balls.length<(b?3:2)?T('唤灵分裂 · 保住','Split · keep ')+(b?3:2)+T('珠',' orbs'):b?T('击日献一珠 · 再分裂','Hit costs one orb · split again'):T('多球击日','Hit sun in multiball')
 if(l===4)return (s.cycle===(s.stage+s.progress)%2?T('攻','Hit '):T('唤灵开','Open '))+((s.stage+s.progress)%2?T('右山门','right gate'):T('左山门','left gate'))
 if(l===5)return s.magic?T('借两侧水流撞龙珠','Ride side lanes to pearl'):T('唤灵使两侧水倒流','Reverse side currents')
 if(l===6)return b&&!s.magic?T('行雨时击中火种','Strike during rain'):T('撞火种 · 火势满百则败','Hit fire · lose at 100%')
 if(l===7)return s.cycle!==(s.progress+1+s.stage)%2?(s.cycle?T('唤灵跃出水面','Surface now'):T('唤灵潜入深海','Dive now')):(s.cycle?T('深海 · 击涡','Below · hit vortex'):T('水面 · 破冰','Above · break ice'))
 if(l===8)return s.magic?T('盾破 · 反击中央','Shield down · attack'):s.axe>.65?T('现在唤灵格挡！','Parry now!'):T('斧入红区时唤灵','Parry in red zone')
 if(l===9)return Number(s.reverse)!==(s.stage+s.progress+1)%2?T('唤灵颠倒重力','Reverse gravity'):s.reverse?T('向上落 · 击月','Fall up · hit moon'):T('向下落 · 击日','Fall down · hit sun')
 //goal
 if(b&&s.magic)return T('狐心已现 · 击中狐心','Hit the revealed heart')
 if(b&&s.cooldown)return T('等唤灵恢复再现形','Wait to reveal again')
 return (b?[['唤灵现形，再击狐心','Reveal with spirit, hit the heart']]:[['击中玉色狐火','Hit the lit foxfire']])[s.level][en]
}
export function power(s,en=0){
 if(s.hunt)return en?'Counter':'反击'
 return [['定住狐火 · 破隐','Freeze & reveal'],
 ['切线出射','Release'],
 ['转钟一格','Transpose'],
 ['分裂日珠','Split'],
 ['移山','Shift peaks'],
 ['潮汐倒转','Reverse flow'],
 ['行雨降温','Rain'],
 ['潜跃','Dive / rise'],
 ['格挡','Parry'],
 ['昼夜反转','Invert'],
 //power
 ][s.level][en]
}
export const gameLines=s=>game.lines(s)
const song=[[0,1,2,0,2],[2,0,1,0,1],[0,2,1,2,1,0]]
function scoreNote(s){return song[s.stage][s.progress]}
const sunRails=rails.concat([[-268,450,-168,525,9,1],[268,450,168,525,9,1]])
const mtRails=rails.concat([[0,192,0,391,11]])
const riverRails=rails.concat([[-88,270,-99,460,7],[88,270,99,460,7]])
const lower=rails.filter(a=>a[1]>=600||a[3]>=600).map(a=>a[1]===180?[a[0],500,...a.slice(2)]:a)
const skyRails=lower.concat(lower.map(([x,y,X,Y,r,j])=>[x,1000-y,X,1000-Y,r,j]))

// Simulate only a short first stroke and its free flight; never mutate the world.
export function aim(s){
 if(s.balls.length!==1||s.reverse||s.lock)return
 let b=s.balls[0]
 if(!b||b.rail||b.y<795||b.y>910||Math.abs(b.x)>176||Math.abs(b.vy)>175)return
 let side=b.x<0?1:2
 if(s.old&side)return
 let probe=JSON.parse(JSON.stringify({...s,record:[],events:[]})),path=[]
 for(let n=0;n<66;n++){
  tick(probe,side)
  if(probe.end||!probe.balls.length||probe.events.some(e=>['jade','wood','bell','rubber'].includes(e[0])))break
  let a=probe.balls[0]
  if(n>7&&n%5===0&&a.vy< -320)path.push([a.x,a.y])
 }
 return path
}
