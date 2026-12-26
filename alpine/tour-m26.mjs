import {mountain,routes} from './physics-m26.mjs'
export const story=72,span=42,count=routes.length*span
export const chapters=[
 ['接过测绘队的信标，学会借门旗提速。','Take the survey beacon. Link gates for longer boosts.'],
 ['在索道下收回第一份记录。林缘深雪会减速。','Recover the first log. Deep snow slows you near the trees.'],
 ['循玄武岩的影子找路。大幅转向会损失速度。','Read the basalt shadows. Hard turns bleed speed.'],
 ['峡口之后门距缩短。连续反打穿过双峰。','Short, narrow gates follow the notch. Change edges early.'],
 ['横风扫过长弯。迎风偏转，守住缆车下的中线。','Lean into the crosswind. Stay below the cable.'],
 ['风暴切断归路。贴地加速，后半程飞行限高 13 米。','Storm cuts off the return. Skim for speed. Late gates cap flight at 13 m.'],
 ['改走旧冰川。顺着阶梯坡的起伏调速。','Detour across the glacier. Ride the pulses on the ice steps.'],
 ['沿鸟道找背风面。林缘有侧风和垂直乱流。','Find the sheltered side. Watch for turbulent lift and gusts.'],
 ['石柱之间只有一道窄缝。提前找准门心。','Thread the needles. Aim for the center before each choke.'],
 ['贴着冰河外弧漂移。水道里转弯回正更慢。','Drift along the river wall. The ice slows your steering response.'],
 ['崩塌在隘口加速。留到最后冲刺。','The slide speeds up in the pass. Save a final sprint.'],
 ['极光下送回信标。迎风连穿三门，冲出雪崩。','Bring the beacon home. Chain three gates into the wind and outrun the slide.']
]
export const days=[['勘线','Survey'],['取样','Sample'],['巡标','Patrol'],['搜救','Rescue'],['护送','Escort'],['破晓','Daybreak'],['穿越','Traverse']]
export function mission(n){
 let i=n<story?Math.floor(n/6):Math.floor((n-story)/36),leg=n<story?n%6:6+(n-story)%36,part=leg%6,stage=Math.floor(leg/6),training=!i&&stage===0
 let fly=training?part>=3:[false,true,false,true,true,false][(part+stage)%6]
 let race=training?part%3!==0:part!==1&&part!==4
 let time=training?0:(stage+part+i)%3,storm=!training&&((i===5&&part>=3)||(i===10&&part===5)||(stage+2*part)%5===2)
 let m=mountain(i,leg),level=Math.floor((i+stage)/5)
 let type=training?[0,1,2,0,1,3][part]:[1,fly?4:5,3,2,fly?4:6,7][part]
 let goal=[1,Math.floor(m.gates.length*(.45+.06*level)),3+level,Math.ceil(m.len/(fly?41+level:29+level)),3+level,4+level,2+Math.floor(level/2),Math.ceil(m.len/(fly?43+level:31+level))][type]
 // Story assignments are short shifts. Other shifts unlock in the archive.
 if(!stage&&!training){
  let spec=({1:8,2:9,3:13,6:10,7:11,9:12})[i]
  if(spec&&[0,2,4].includes(part)){
   type=spec;fly=spec===11||spec===9&&part===4;race=spec===13
   goal=({8:2+part/2,9:3+part/2,10:3+part/2,11:5+part,12:6+part,13:5+part})[type]
   if(type===8||type===9){
    let stations=m.gates.filter((g,k)=>k%4===2&&g.d<m.len-90)
    m.stations=stations.map((g,k)=>({d:g.d,x:m.center(g.d)+(type===8?0:(k%2?9:-9)),w:type===8?9:5.6}))
    m.stop=type===8
   }
   if(type===13)for(let [k,g] of m.gates.entries())if(g.d<m.len){g.fork=true;g.w=5.8;g.x=m.center(g.d)+(k%2?7:-7)}
  }
 }
 return {i,fly,race,time,storm,m,n,part,stage,leg,type,goal,training}
}
export function progress(p){
 let {type,goal}=p.mission
 let value=[+(p.phase==='win'),p.passed,p.streak,Math.ceil(p.t+p.pen),Math.floor(p.skim),Math.floor(p.carve),p.flips,Math.ceil(p.t+p.pen),p.samples,p.samples,Math.floor(p.airtime),Math.floor(p.high),Math.floor(p.care),p.correct][type]
 return {value,passed:type===3||type===7?p.t+p.pen<=goal:value>=goal}
}
export function objective(task,en){
 let names=en?['Finish','Gates','Chain','Time incl. penalties ≤','Skim seconds','Carve seconds','Land flips','Sprint incl. penalties ≤','Ground unload below 60 km/h ×','Scan gold posts ×','Air seconds','At least 12 m · s','70–100 km/h · s','Gold lanes ×']:['平安抵达','穿门','连续穿门','含罚时 ≤','贴地秒数','压弯秒数','空翻落地','冲刺含罚时 ≤','贴地过黄门低于60 km/h 卸货 ×','穿黄门采样 ×','累计腾空秒数','至少12米秒数','保持70–100 km/h 秒数','穿金色分道 ×']
 return names[task.type]+(task.type?' '+task.goal+([3,7].includes(task.type)?' s':''):'')
}
export const tips=[
 ['轻按左右，跟随上方三角','Tap left or right. Follow the marker.'],
 ['向门旗之间压弯，穿门加速','Carve between flags to boost.'],
 ['提前松开方向，连续过门','Release early to link gates.'],
 ['翼装先平飞，下键拉起','Glide first. Hold down for lift.'],
 ['短按上键俯冲，离地五米内得分','Tap up to dive. Skim below 5 m.'],
 ['漏门罚三秒，按下键越过凸坡','Misses add 3 s. Lift over crests.']
]
export const awards=[
 ['初雪','First snow','wins',1],['雪线常客','Regular', 'wins',10],['风的朋友','Friend of wind','flight',5],['刃上的路','Edges','ski',10],['无缺','Clean line','perfect',1],['旗阵','Slalom','perfect',10],['倒悬','Inverted','flip',1],['滚翻手','Tumbler','flip',20],['百门','Centurion','gates',100],['千门','Gate keeper','gates',1000],['浮光','Low pass','skim',10],['贴雪飞行','Ground effect','skim',90],['百公里','Century','km',100],['长征','Long haul','km',500],['破风','Breakaway','speed',180],['双百','Mach','speed',200],['连星','Chain','chain',12],['自由之心','Roamer','free',6],['入夜','Nightfall','night',3],['白障','Whiteout','snow',5],['追影','Personal best','pb',3],['起点','Trailhead','steps',6],['半程','Halfway','steps',36],['归航','Home','steps',72],...routes.map(([a,b],i)=>[a+'越岭',b,'steps',(i+1)*6])]
export const tokens=[['铜','Bronze'],['银','Silver'],['金','Gold'],['冰','Ice'],['风','Wind'],['星','Star'],['极光','Aurora']]
export function reward(s,p,o,best){
 let a={wins:1,flight:+p.fly,ski:+!p.fly,perfect:+(p.race&&!p.pen),flip:p.flips,gates:p.passed,skim:p.skim,km:p.d/1000,speed:p.peak*3.6,chain:p.streak,free:+!p.race,night:+(o.time===2),snow:+o.storm,pb:+!!best,steps:+!!p.mission}
 for(let k in a)s[k]=['speed','chain'].includes(k)?Math.max(s[k]||0,a[k]):(s[k]||0)+a[k]
}

export function improves(p,record){
 return !record||(p.race?p.total<record.total:Math.floor(p.score)>record.score)
}
