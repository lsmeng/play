import {floorY,rand,clamp,move,TAU} from './logic.mjs'
export const expeditions=['走镜|Glass road','越渠|Sluice','逐风|Kite run','夜行|Night crossing','点睛|Paint the eyes','摆渡|Ferry','守灯|Fire watch','回声|Echo','合拍|Beat','牵丝|Thread','双生|Twins','寻迹|Prospect']
export const rules=[
 '走近铜镜按 E 翻镜，把光送到青色终点。红镜成对联动。|E flips a nearby mirror. Route light to jade. Red mirrors turn together.',
 '走近按 E 选水塔，再走到另一塔按 E 倾倒。让水面与白线齐平。|E selects a tower. Press E at another to pour. Match the bright marks.',
 '左右掌舵，前后升降，穿过每个光环。留意侧风。|Steer sideways. Forward rises, back dives. Pass every ring in crosswinds.',
 '依次收回浮灯。按 E 熄灯避开巡兵，再按 E 亮灯拾取。|Collect lanterns in order. E douses your lamp to hide. Relight to collect.',
 '拖动瞄准飞鸢，Q 换成鸢心的颜色，按 E 点睛。三次失误即败。|Aim at a kite. Q matches its heart, E lights it. Three misses end the run.',
 '转头定航向，E 送一阵风。Q 切换日顺推、月刹车、朱反推。让小船慢停在金圈内。|Aim, E to blow. Q cycles sun thrust, moon brake and red reverse. Stop inside the golden harbor.',
 '火种飞向殿门。转头瞄准，Q 调同色，E 截住。不能漏掉三枚。|Aim at incoming sparks. Match the color with Q and catch with E. Do not let three escape.',
 '看钟身闪光的次序，Q 调出对应灯色，按 E 回答。错一次重播。|Watch the bells flash. Set each color with Q and answer with E. An error replays the call.',
 '金针扫过彩弧时，换成弧色按 E 落印。三次失误即败。|When the gold hand meets the arc, match its color and press E. Three misses end the run.',
 '依色谱瞄准各灯，Q 同色，E 连线。线不可交叉，点末灯退一步。|Aim in pattern order, match with Q, E connects. No crossings. Select the last to undo.',
 '移动键送双灯入圈。Q 换日控左、月控右、朱同步。|Move the lights into the rings. Q selects sun for left, moon for right, red for both.',
 '拖动扫光，越靠近暗印，感应越强。找到后 Q 配色，按 E 取出。|Sweep your light. Stronger signals mean closer marks. Match with Q and extract with E.'
]
// Each row maps the mural number to its own event. Leave other panels to the cave mechanism.
export const routes=[
 {1:4,4:0},{1:2,4:0},{1:1,5:5},{0:2,2:4,4:6},
 {1:11,3:5},{0:7,4:8},{1:3,3:6,5:8},{1:1,4:3},
 {1:9,4:11},{1:9},{1:10,4:7},{3:10}
]
export const crossings=[
 ['画工留下三色纸鸢，眼睛里缺了一点光。|A glint is missing from the painted kites.','把铜镜连成一条光路。|Make one path through the bronze mirrors.'],
 ['井壁正在崩塌，踩着风穿井而过。|The well is falling in. Ride the updraft.','借井底联排镜，送出一束光。|Relay sunlight through the well.'],
 ['用殿里的三座水塔复原城中水位。|Recover the waterline with the three towers.','收住帆，让空船靠岸。|Bring the empty ferry to rest.'],
 ['借纸鸢越过断桥。|Catch a kite over the chasm.','侧风变了，找出所有鸢眼。|The crosswind shifts. Find every kite eye.','别让火种落进风口。|Keep sparks out of the updraft.'],
 ['从砂中找回埋下的旧印。|Recover the marks below the sand.','风一直向右吹，把滑橇送进避风圈。|Drift pushes right. Guide the sled into shelter.'],
 ['听先生用三口钟点名。|Hear the roll call of three bells.','钟槌落在亮弧上时，替迟归的人应答。|Answer for the latecomers on the beat.'],
 ['避开提灯的巡兵，收起街边的信灯。|Evade the patrol. Collect the signal lamps.','灯坊起火，守住殿门。|Protect the gate from the blaze.','每次落印，金针都会掉头。|The hand reverses with each stamp.'],
 ['分匀压舱水。|Redistribute the ballast.','熄灯躲过封锁，接回水上的灯。|Go dark to recover the water lamps.'],
 ['把散星连成一条路。|Make one road of stars.','在高处找出被抹去的星。|Search overhead for the vanished stars.'],
 ['经线不能打结。|Leave no knots in the warp.'],
 ['让两盏灯同时归位。|Bring both lights home together.','听完回声，倒着回答。|Answer the echo in reverse.'],
 ['两盏灯可以同向，也可以背向而行。|The two lights can move together or apart.']
]
export function mission(g){return routes[g.level]?.[g.j]}
export function rule(g){
 let m=g.night.mode
 if(m===7&&g.level===10)return '记住钟身闪光，倒序回答。Q 换灯，E 确认，错一次重播。|Recall the flashes backwards. Q selects, E answers. Errors replay.'
 if(m===10&&g.level===11)return '移动键推双灯入圈。Q 选日同向、月反向、朱只控右灯。|Steer both lights into the rings. Q selects sun parallel, moon opposite, red right only.'
 return rules[m]
}
export function cross(g,j){
 let l=g.level
 g.returnTo={x:g.x,z:g.z,a:g.a,p:g.p}
 g.j=j
 beginNight(g,0,Object.keys(routes[l]).indexOf(String(j)))
}
export function returnToHall(g){
 Object.assign(g,g.returnTo)
 delete g.night;delete g.returnTo
 g.j=-1
}

export function beginNight(g,hard,phase=null){
 let l=g.level,mode=[0,0,1,2,1,3,3,2,2,0,3,1][l],r=rand(8911*l+217*hard+911)
 let story=phase!=null
 if(story){
 mode=mission(g)
 r=rand(6109*l+177*phase+99)
 hard=+(l>=6)
 }
 let n=g.night={mode,phase,hard,hits:0,score:0,time:0,limit:[210,240,80,86][mode]-hard*13,items:[],trace:[],dark:false,heat:0,live:false}
 g.x=0;g.z=10;g.a=0;g.p=-.14;if(!story)g.kind='night'
 let v=n.items,slot=[0,1,0,0,1,0,1,1,2,2,2,2][l]
 if(story){
 slot=Math.min(2,Math.floor((l+phase)/4))
 n.limit+=45
 }
 if(mode>=4)return setField(g)
 if(!mode){
 // A guaranteed non-self-intersecting route through a 5 by 7 array.
 let route=[[[0,5],[3,5],[3,3],[1,3],[1,1],[4,1]],[[0,6],[4,6],[4,4],[0,4],[0,2],[3,2],[3,0],[4,0]],[[0,6],[2,6],[2,5],[4,5],[4,1],[3,1],[3,4],[1,4],[1,0],[4,0]]][slot]
 let pt=([x,z])=>({x:3*(x-2),z:z*3.5-13})
 if(story){
 // Reflect the route in depth and shift short runs by one bay.
 route=route.map(([x,z])=>[x,6-z+(slot?0:1)])
 }
 n.source=pt(route[0]);n.end=pt(route.at(-1))
 for(let i=1;i<route.length-1;i++){
 let a=pt(route[i-1]),b=pt(route[i]),c=pt(route[i+1])
 let flip=(c.z-a.z)*(c.x-a.x)>0
 v.push({...b,flip:+flip,linked:hard>0&&[1,route.length-2].includes(i)})}
 for(let i=0;i<3+hard*2;i++){let p=pt([r()*5|0,r()*7|0])
 if(!route.some((a,j)=>{if(!j)return false;let b=pt(a),c=pt(route[j-1]);return (p.x-b.x)*(p.x-c.x)<=0&&(p.z-b.z)*(p.z-c.z)<=0})&&!v.some(a=>a.x===p.x&&a.z===p.z))v.push({...p,flip:+(r()<.5)})}
 v.forEach((o,i)=>{if(o.linked||i===1||r()<.58)o.flip^=1})
 }else if(mode===1){
 let [cap,a,b]=[[8,5,3],[11,7,4],[13,8,5],[17,10,7],[19,11,8]][slot+hard]
 n.selected=-1;n.flow=null
 n.amounts=[cap,0,0]
 let goal=[Math.ceil(cap/2),Math.floor(cap/2),0]
 if(story){
 // Keep the first physical pour short. Later cisterns start partly filled.
 ;[cap,a,b,...goal]=({2:[8,5,3,3,2,3],4:[9,5,4,4,1,4],7:[12,7,5,5,2,5],11:[13,8,5,3,5,5]})[l]
 n.amounts=l===2?[cap,0,0]:[cap-b,0,b]
 }
 ;[[-5,1,cap],[5,0,a],[0,-10,b]].forEach(([x,z,c],i)=>v.push({x,z,c,goal:goal[i]}))
 }else if(mode===2){
 g.p=.06;n.vx=n.vy=0;n.alt=2.5;n.limit=36
 n.speed=1.48+hard*.42
 for(let i=0;i<5+slot;i++)v.push({x:Math.sin(i*1.4+slot+(story?l*.73+.9:0))*2.6,y:3.9+Math.cos(i*1.54+slot+(story?l:0))*1.24,z:4-i*(17/(4+slot)),radius:1.93-hard*.22})
 }else{
 for(let i=0;i<4+slot+hard;i++)v.push({x:(i%2?1:-1)*(3.2+r()*2.35),z:6-i*18/(3+slot+hard)})
 }
 refresh(g)
}
export function refresh(g){
 let n=g.night;if(!n)return
 let d=v=>Math.hypot(v.x-g.x,v.z-g.z),dist=2.65
 n.near=-1
 n.items.forEach((v,i)=>{if(d(v)<dist){dist=d(v);n.near=i}})
 if(n.mode!==0)return
 n.trace=[n.source];let x=n.source.x,z=n.source.z,dx=1,dz=0
 for(let j=0;j<44;j++){
 x+=dx*3;z+=dz*3.5
 if(x===n.end.x&&z===n.end.z){n.win=true;n.trace.push(n.end);break}
 if(Math.abs(x)>6||z>8||z< -13){n.trace.push({x,z});break}
 let v=n.items.find(v=>x===v.x&&z===v.z)
 if(v){n.trace.push(v);let s=v.flip?1:-1;[dx,dz]=[dz*s,dx*s]}
 }
}
export function tapNight(g){
 let n=g.night;if(n.fail||n.win)return;if(!n.live){n.live=true;return}
 if(n.mode>=4)return shot(g)
 let i=n.near
 if(n.mode===3){n.dark=!n.dark;return}
 if(i<0)return
 if(n.mode===0){
 let m=n.items[i]
 for(let v of n.items)if(v===m||m.linked&&v.linked)v.flip^=1
 refresh(g)
 }else if(n.mode===1&&!n.flow){
 let j=n.selected
 if(j<0&&n.amounts[i])n.selected=i
 if(j>=0){n.selected=-1
 if(i!==j)n.flow=[j,i,Math.min(n.amounts[j],n.items[i].c-n.amounts[i])]}
 }}
export function patrol(n){
 let t=n.time
 return Array.from({length:3+n.hard},(_,i)=>({x:5.6*Math.sin(t*(1+i*.08)+i*2),z:5-i*17/(2+n.hard),r:2.7+n.hard*.24}))
}
export function nightly(g,dt,x,y){
 let n=g.night
 if(!n.live||n.fail||n.win)return
 n.time+=dt
 if(n.mode>=4){fieldTick(g,dt,x,y);if(n.time>n.limit)n.fail=true;return}
 if(n.mode!==2)move(g,x*(n.dark?.58:1),y*(n.dark?.58:1),dt)
 if(n.mode===1&&n.flow){
 let [a,b,k]=n.flow,amt=Math.min(6*dt,k)
 n.amounts[a]-=amt;n.amounts[b]+=amt
 n.flow[2]-=amt
 if(k===amt){n.amounts=n.amounts.map(Math.round);n.flow=null;n.win=n.items.every((o,i)=>o.goal===n.amounts[i])}
 }else if(n.mode===2){
 n.vx+=(x*12-n.vx*3.35+Math.sin(n.time*2.03)*(1.2+n.hard))*dt;n.vy+=(y*11-n.vy*3.35)*dt
 n.alt=clamp(n.alt+n.vy*dt,1.55,6.22);g.x=clamp(g.x+n.vx*dt,-6,6);g.z-=dt*n.speed
 let a=n.items[n.score]
 if(g.z<=a.z){
 if(Math.hypot(g.x-a.x,n.alt-a.y)>a.radius)n.fail=true
 else n.win=++n.score===n.items.length}
 }else if(n.mode===3){
 let inside=patrol(n).some(p=>Math.hypot(p.x-g.x,p.z-g.z)<p.r)
 n.heat=clamp(n.heat+dt*(inside&&!n.dark?1.1:-.46),0,1)
 if(n.heat>=1)n.fail=true
 if(!n.dark&&n.score===n.near&&Math.hypot(n.items[n.score].x-g.x,n.items[n.score].z-g.z)<1.51)n.win=++n.score===n.items.length
 }
 refresh(g);if(n.time>n.limit)n.fail=true
}
// Aiming uses the optical axis, independent of viewport resolution or pointer device.
export function bearing(g,o){
 let dx=o.x-g.x,dz=g.z-o.z,t=Math.atan2(dx,dz)-g.a
 return [Math.atan2(Math.sin(t),Math.cos(t)),Math.atan2(o.y-1.84-floorY(g.level,g.x,g.z),Math.hypot(dx,dz))-g.p]
}
const gap=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))
function setField(g){
 let n=g.night,m=n.mode,l=g.level,v=n.items
 Object.assign(n,{limit:120,total:0,lock:-1,pulse:0,warn:0})
 g.p=.17
 if(m===4){
 for(let i=0;i<(l?6:4);i++)v.push({c:(i*2+1)%3,z:-3-i%3*2})
 n.limit=l?42:58
 }else if(m===5){
 n.boat={x:-4,z:3,vx:0,vz:0}
 n.port={x:4,z:-6}
 n.wind=l===4?.58:0;n.total=1;g.a=.73
 }else if(m===6){
 n.limit=60
 for(let i=0;i<(l===3?6:9);i++)v.push({x:[-5,4,0,5,-3,2,-4,0,4][i],y:3.4+i%3*.83,z:-11,c:[2,0,1,2,1,0,1,0,2][i],start:i*(l===3?3.5:2.6)})
 }else if(m===7){
 n.call=l===5?[0,2,1,0]:[1,2,0,2,1,0];n.total=n.call.length;n.replay=0
 for(let i=0;i<3;i++)v.push({x:i*4.2-4.2,y:3.7,z:-1,c:i})
 }else if(m===8){
 n.total=l===5?5:7;n.angle=0;n.arc=1.8;n.spin=1;n.width=l===5?.52:.4;n.color=1;n.limit=52
 }else if(m===9){
 let rows=l===8?[[0,1,2],[2,0,1]]:[[1,0,2,1],[2,1,0,2]]
 // A serpent through the array is one solution. Duplicate colors allow alternate paths.
 for(let [j,row] of rows.entries())for(let [i,c] of row.entries())v.push({x:(i-(row.length-1)/2)*3.25,y:5.45-j*3.6+.39*Math.sin(i*2.5),z:-3,c})
 n.chain=[];n.order=rows[0].concat(rows[1].slice().reverse());n.limit=210
 }else if(m===10){
 n.pair=[{x:-4,y:2.6},{x:4,y:2.6}];n.total=3;n.hold=0
 v.push({x:-2,y:4.7},{x:2,y:5.4},{x:-5,y:3},{x:3,y:1.8},{x:-3,y:5.6},{x:5,y:4.4})
 }else if(m===11){
 for(let [x,y,c] of [[-4,2,2],[5,3,0],[1,1.7,1],[-6,3.5,0],[3,2,2]].slice(0,l===4?4:5))v.push({x,y:l===4?y:y+4,z:-3,c})
 g.p=l===4?.06:.37
 }
 n.total||=v.length
 fieldTick(g,0,0,0)
}
function cuts(a,b,c,d){
 let side=(p,q,r)=>(r.x-p.x)*(q.y-p.y)-(q.x-p.x)*(r.y-p.y)
 return side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0
}
function shot(g){
 let n=g.night,m=n.mode,v=n.items,k=n.lock,o=v[k]
 n.pulse=.25
 function miss(){
 n.warn=1
 if(++n.hits>=3)n.fail=true
 }
 if(m===4||m===6||m===11){
 if(!o||o.c!==g.c){if(m===4)miss();else n.warn=.6;return}
 if(o.done)return
 o.done=true;n.score++
 }else if(m===5){
 let b=n.boat,d=g.c===0?3:-3
 if(g.c===1){b.vx*=.12;b.vz*=.12}
 else{b.vx+=Math.sin(g.a)*d;b.vz-=Math.cos(g.a)*d}
 }else if(m===7){
 if(n.time<n.replay+n.total*.87)return
 if(n.call[g.level===10?n.total-1-n.score:n.score]===g.c)n.score++
 else{n.score=0;n.replay=n.time+.56;n.warn=.54}
 }else if(m===8){
 if(gap(n.angle,n.arc)>n.width||g.c!==n.color){miss();return}
 n.score++;n.color=(n.color+(n.score%2?1:2))%3
 if(g.level===6)n.spin*=-1
 n.arc+=n.spin*(2.4+.75*Math.sin(n.score*4))
 }else if(m===9){
 let a=n.chain,b=a.at(-1)
 if(k===b){a.pop();n.score--;return}
 if(!o||a.includes(k)||g.c!==o.c||n.order[n.score]!==o.c){n.warn=.8;return}
 for(let i=1;i<a.length-1;i++)if(cuts(v[a[i-1]],v[a[i]],v[b],o)){n.warn=.8;return}
 a.push(k);n.score++
 }
 n.win=n.score===n.total
}
function fieldTick(g,dt,x,y){
 let n=g.night,m=n.mode,t=n.time,v=n.items
 n.warn=Math.max(0,n.warn-dt);n.pulse=Math.max(0,n.pulse-dt)
 if(m===4)v.forEach((o,i)=>{
 o.x=(i%3-1)*4+Math.sin(.68*t+i*2.4)*(g.level?2.45:1.42)
 o.y=(i<3?3:6.3)+1.15*Math.sin(t*.9+2*i)
 })
 if(m===5){
 let b=n.boat
 b.vx+=(n.wind-b.vx*.43)*dt;b.vz-=b.vz*.43*dt
 b.x+=dt*b.vx;b.z+=dt*b.vz
 if(Math.abs(b.x)>6)b.vx*=-.46
 if(b.z>4||b.z< -10)b.vz*=-.46
 b.x=clamp(b.x,-6,6);b.z=clamp(b.z,-10,4)
 if(Math.hypot(b.x-n.port.x,b.z-n.port.z)<1.56&&Math.hypot(b.vx,b.vz)<.92)n.win=true
 }
 if(m===6)for(let o of v){
 o.z=-11+(t-o.start)*3.3
 if(!o.done&&o.z>8){o.done=true;n.hits++;n.warn=1;n.score++}
 if(n.hits>=3)n.fail=true
 else if(n.score===n.total)n.win=true
 }
 if(m===7){
 let u=(t-n.replay)/.87
 n.lit=u>=0&&u%1<.72?n.call[Math.floor(u)]??-1:-1
 n.listen=u<n.total
 }
 if(m===8)n.angle+=dt*n.spin*(1.48+n.score*.12)
 if(m===10){
 let joint=g.level===11,a=g.c===0||g.c===2&&!joint||g.c===1&&joint?1:0,b=joint?[1,-1,1][g.c]:g.c===0?0:1
 for(let i=0;i<2;i++){
 let o=n.pair[i],d=dt*3.5*(i?b:a)
 o.x=clamp(o.x+d*x,i?.65:-6,i?6:-.65);o.y=clamp(o.y+d*y,1,6.4)
 }
 n.hold=n.pair.every((p,i)=>{let o=v[n.score*2+i];return Math.hypot(o.x-p.x,o.y-p.y)<.67})?n.hold+dt:0
 if(n.hold>.65){n.hold=0;n.win=++n.score===n.total}
 }
 if([4,6,9,11].includes(m)){
 let dist=10;n.lock=-1
 v.forEach((o,i)=>{
 if(o.done||m===6&&t<o.start)return
 let d=Math.hypot(...bearing(g,o))
 if(d<dist){dist=d;if(d<(m===6?.16:.103))n.lock=i}
 })
 n.signal=Math.round(100*Math.max(0,1-dist/.62))
 }
}
