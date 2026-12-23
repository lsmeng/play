export const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)), TAU=Math.PI*2
export function rand(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
export const colors=['#ffe3a1','#79ebe3','#ff866c'], symbols=['☀','☽','◆']
export const rooms=[[0,-19],[-12,-10],[12,-10],[-12,3],[12,3],[0,14]]
// Clockwise yaw, from the near bank looking north. Outward normals face the nave.
export function place(j,l=0){
 let [x,z]=rooms[j],a=j===5?Math.PI:x===0?0:x>0?-Math.PI/2:Math.PI/2
 let k=[0,2,-1,4,1,-2,3,0,4,1,-1,3][l]
 return {x:x?x+Math.sign(x)*(k+(j>2?l%3:0)):0,z:z+(x?Math.sin(l+j)*k:j===5?k:-k),a}
}
export function start(level=0,seed=0){return {level,seed,x:0,z:8,a:0,p:.08,c:0,done:0,j:-1,t:0,steps:0,notes:0}}
export const order=[0,1,2,3,4,5]
export function open(g,j){return !g.trial&&!(g.done>>j&1)&&(j<4||j===4&&(g.done&15)===15||j===5&&(g.done&31)===31)}
export function near(g,j){if(g.span!=null)return false;let {x,z,a}=place(j,g.level);return Math.hypot(x-g.x,z-g.z)<8.6&&Math.cos(a+g.a)>.55}
// The span is latched by the weight of a traveller until they reach either bank.
export const spans=[-8,0,8],north=-9.02,south=-.82
export function passage(g,x,z){
 if(g.level!==3||g.night)return
 let toNorth=z<=north
 if(toNorth?g.z<=north:z<south||g.z>=south)return
 let center=spans[g.span??g.c]
 if(Math.abs(g.x-center)>.48&&g.span==null)return {x:center,z:toNorth?south+.84:north-.84}
 return {x:center,z:toNorth?north-.68:south+.68}
}
export function move(g,u,v,dt){
 let d=4.8*dt/Math.max(1,Math.hypot(u,v)),l=g.level
 let x=g.x+d*(u*Math.cos(g.a)+v*Math.sin(g.a)),z=g.z+d*(u*Math.sin(g.a)-v*Math.cos(g.a))
 let w=Math.abs(place(1,l).x)
 if(l===3&&!g.night){
 let lane=g.span??g.c,xc=spans[lane]
 if(z>north&&z<south){
 if(g.span==null&&Math.abs(x-xc)>1.38)z=g.z<=north?north:south
 else {g.span=lane;x=clamp(x,xc-1.38,xc+1.38)}
 }else delete g.span
 }
 g.x=clamp(x,-w+1,w-1);g.z=clamp(z,place(0,l).z+1.4,place(5,l).z-1.4)
 g.steps+=Math.hypot(u,v)*d
}
export function focus(g,j){if(open(g,j)&&near(g,j)){g.j=j;g.b=make(g.level,j,g.seed);g.b.c=g.c;return true}}
export function solve(g){if(g.b?.win||g.returnTo&&g.night.win){g.done|=1<<g.j;if((g.done&15)===15&&!g.blessed&&g.j<4){g.rite=g.rt=g.energy=0;g.trial=true}if(g.b)g.c=g.b.c;delete g.b;g.j=-1;return true}}
export const types=[]
export function make(l,n,seed=0){
 let r=rand(57113*(l+1)+911*n+seed*7109),I=m=>Math.floor(r()*m)
 let s={l,n,seed,x:3,y:2,c:0,errors:0,t:0,m:0,flash:0,trail:[],win:false,fail:false}
 types[l].init(s,r,I);return s
}
export function act(s,a){
 if(!s||s.win||s.fail)return
 s.tapped=Array.isArray(a);if(a==='q')s.c=(s.c+1)%3
 else {let d=['l','u','r','d'].indexOf(a)
 if(s.ice&&(d>=0||Array.isArray(a))){
 if(d<0){let [x,y]=a,dx=x-s.x,dy=y-s.y;if(Math.abs(dx)+Math.abs(dy)<.5)return act(s,'e');d=Math.abs(dx)>Math.abs(dy)?dx<0?0:2:dy<0?1:3}
 let k=glide(s,key(s),d);s.x=k%7;s.y=k/7|0;s.m++;return}
 if(d>=0&&!types[s.l].free){s.x=clamp(s.x+[ -1,0,1,0 ][d],0,6);s.y=clamp(s.y+[0,-1,0,1][d],0,4)}
 else if(Array.isArray(a)){s.x=clamp(a[0],0,6);s.y=clamp(a[1],0,4);if(a[2])return;a='e'}
 s.m++;types[s.l].run(s,a,d)}
}
export function tick(s,dt){if(!s||s.fail||s.win)return;s.t+=dt;s.flash=Math.max(0,s.flash-dt);types[s.l].tick?.(s,dt)}
export const key=s=>Math.round(s.x)+7*Math.round(s.y)
export function shadow(s,p){return [p.x+(p.x-s.x)*p.k,p.y+(p.y-s.y)*p.k]}
export function match(s,p){let [x,y]=shadow(s,p);return Math.hypot(p.tx-x,p.ty-y)<.22}
types[0]={
 init(s,r,I){s.layers=[];s.at=0;s.ice=s.n>=3||s.seed>0;s.rocks=[];s.stops=[];let from=17
 if(s.ice){for(let j=0;j<6;j++){let k=I(35);if(k!==17&&!s.rocks.includes(k))s.rocks.push(k)}
 s.rocks=s.rocks.filter(k=>![16,18,10,24].includes(k));if(s.n>=4)s.stops=[8,12,23,26].filter(k=>!s.rocks.includes(k))}
 for(let i=0;i<[1,2,2,3,3,4][s.n]+(s.seed?1:0);i++){
 let a=I(7),b=I(5),pins=[],c=(i+s.n+I(2))%3
 if(i===0&&s.n===0&&!s.seed){a=5;b=2;c=0}
 if(s.ice){let p=paths(s,from),q=Object.keys(p).sort((x,y)=>p[y].length-p[x].length);from=+q[I(Math.min(3,q.length-1))];a=from%7;b=from/7|0}
 for(let j=0;j<1+(s.n>=2)+(s.n>=4||s.seed>0);j++){
 let k=[.56,1,1.42][(i+j+s.n)%3],tx=1+I(5),ty=1+I(3)
 if(j===0&&!s.n&&!i){tx=2;ty=2;k=1}
 pins.push({x:(tx+k*a)/(1+k),y:(ty+k*b)/(1+k),k,tx,ty})
 }
 s.layers.push({pins,c})}
 },
 run(s,a){if(a!=='e')return
 let {pins,c}=s.layers[s.at]
 if(s.c===c&&pins.every(p=>match(s,p))){s.flash=.6;s.win=++s.at===s.layers.length}
 else {s.flash=.3;if(++s.errors>=6)s.fail=true}
 }}
export const dirs=[-1,-7,1,7]
export function step(k,d){let t=k+dirs[d];return t<0||t>=35||Math.abs(k%7-t%7)>1?k:t}
export function glide(s,k,d){
 let n=step(k,d)
 while(n!==k&&!s.rocks.includes(n)){k=n;n=step(k,d);if(s.stops.includes(k))break}
 return k
}
export function paths(s,k){
 let pairs={[k]:''},q=[k]
 for(let a of q)for(let d=0;d<4;d++){let b=glide(s,a,d);if(!(b in pairs)){pairs[b]=pairs[a]+'lurd'[d];q.push(b)}}
 return pairs
}
export function found(g,j){
 let p=place(j,g.level),dx=p.x-g.x,dz=p.z-g.z,d=Math.hypot(dx,dz)
 return g.c===(j+1)%3&&d<11&&d>1&&Math.abs(Math.atan2(Math.sin(Math.atan2(dx,-dz)-g.a),Math.cos(Math.atan2(dx,-dz)-g.a)))<.19&&Math.abs(g.p-Math.atan2(1.1,d))<.18
}
export const xy=i=>[i%7*120,(i/7|0)*120]
function trace(s,source){
 let [k,d,end]=source,path=[k],seen=new Set()
 while(!seen.has(k*4+d)){
 seen.add(k*4+d)
 let a=step(k,d);if(a===k)break;k=a;path.push(k)
 if(k===end)return {path,hit:true}
 if(k in s.mirrors)d=d^(s.mirrors[k]?1:3)
 }
 return {path,hit:false}
}
export function litMirrors(s,k=key(s)){
 let active=new Set()
 if(k in s.mirrors)for(let a of Object.keys(s.mirrors).map(Number)){
 if(a===k||s.c===1&&Math.floor(a/7)===Math.floor(k/7)||s.c===2&&a%7===k%7){
 active.add(a)
 if(s.sync&&34-a in s.mirrors)active.add(34-a)
 }}
 return active
}
types[1]={
 init(s,r,I){
 let parallel=s.n>=3,flip=s.seed%2
 s.mirrors={};s.sources=[];s.sync=s.n===5||s.seed>0
 let cols=[1+I(2),3,4+I(2)].slice(0,s.n===0?1:s.n===1||s.n===3?2:3)
 function route(top){
 let y=top?0:4,begin=y*7+(top?0:6)
 for(let x of cols){
 let z=parallel?(top?1:3)+(y===(top?1:3)?top?-1:1:0):y===0?1+I(4):0
 let face=+(top?z>y:z<y)
 x=top?x:6-x
 s.mirrors[x+7*y]=face;s.mirrors[x+7*z]=face;y=z
 }
 s.sources.push([begin,top?2:0,y*7+(top?6:0)])
 }
 route(!flip);if(parallel)route(!!flip)
 for(let i=0;i<2+s.n;i++){let k=14+I(7);if(parallel)s.mirrors[k]=I(2)}
 let keys=Object.keys(s.mirrors)
 for(let k of keys)if(r()<.56){s.mirrors[k]^=1;if(s.sync&&34-k!=k&&34-k in s.mirrors)s.mirrors[34-k]^=1}
 let k=+keys[0]
 if(this.test(s)){s.mirrors[k]^=1;if(s.sync&&34-k in s.mirrors)s.mirrors[34-k]^=1}
 },
 test:s=>s.sources.every(a=>trace(s,a).hit),
 run(s,a){if(a!=='e')return;let k=key(s)
 for(let a of litMirrors(s,k))s.mirrors[a]^=1
 s.win=this.test(s)},
 info:s=>[s.sync?'对心双镜联动，同时点亮出口|Opposite mirrors turn together. Light all exits':'翻镜，引光到同色花心|Flip mirrors to light matching exits',['Q 日单镜|Q Sun single','Q 月横排|Q Moon row','Q 朱竖列|Q Red column'][s.c].split('|').map(v=>v+'　'+s.sources.map(a=>trace(s,a).hit?'◆':'◇').join(' ')).join('|')],
 verb:'E 转镜|E Flip',hint:'日灯选单镜，月灯选横排，朱灯选竖列。亮边预告联动范围。|Sun single, moon row, red column. The rims show every mirror that will turn.',
 draw(g,s,{dot,line,text}){
 let active=litMirrors(s)
 for(let k in s.mirrors){let [x,y]=xy(+k),h=s.mirrors[k]?29:-29
 let f=g.createLinearGradient(x-40,y-40,x+40,y+40)
 f.addColorStop(0,'#fff6b2');f.addColorStop(.2,'#9d6334');f.addColorStop(.68,'#602e17');f.addColorStop(.86,'#d79145');f.addColorStop(1,'#573116')
 if(active.has(+k))dot(x,y,55,null,colors[s.c],6)
 dot(x,y,50,f,'#331a0c',4);dot(x,y,40,'#173d3a','#efc976',3)
 for(let j=0;j<8;j++)dot(x+45*Math.cos(j*TAU/8),y+45*Math.sin(j*TAU/8),2.6,'#ffeda4')
 line([x-32,y-h,x+32,y+h],'#b4ebef',11);line([x-32,y-h-3,x+32,y+h-3],'#ffffff',3)}
 s.sources.forEach((src,i)=>{
 let {path,hit}=trace(s,src),c=colors[i];line(path.flatMap(xy),c+'50',17);line(path.flatMap(xy),c,4)
 dot(...xy(src[0]),16,c);dot(...xy(src[2]),28,hit?c:'#432820',c,6);text(...xy(src[2]),symbols[i],26,hit?'#321e14':c)})
 }}
function pour(a,c,i,j,tone=0){let v=a.slice(),w=Math.min(v[i],c[j]-v[j],[Infinity,2,3][tone]);v[i]-=w;v[j]+=w;return v}
types[2]={
 init(s,r,I){
 s.cap=[[6,4,2],[7,4,3],[8,5,3],[11,7,4],[13,8,5,3],[17,10,7,4]][s.n].slice()
 if(s.seed)s.cap.push(s.n>=4?2:1+I(2))
 s.vol=s.cap.map((v,i)=>i?0:v);s.pick=-1;s.stream=0
 if(!s.seed&&s.n===3)s.vol=[3,4,4]
 let q=[s.vol],seen=new Set([s.vol.join()])
 for(let v of q)for(let i in v)for(let j in v){if(i===j)continue;let w=pour(v,s.cap,i,j);if(!seen.has(w.join())){q.push(w);seen.add(w.join())}}
 s.goal=q[q.length-1-I(Math.max(1,Math.floor(q.length*.08)))]
 },pour,
 idx:s=>Math.round(s.x*(s.cap.length-1)/6),
 run(s,a){if(a!=='e'||s.stream>0)return;let i=this.idx(s),j=s.pick
 if(j<0){if(s.vol[i])s.pick=i;return}
 s.pick=-1;if(i===j)return
 let v=pour(s.vol,s.cap,j,i,s.c)
 s.flow=[j,i,s.vol[j]-v[j]];s.stream=s.flow[2];s.initial=s.stream
 },
 tick(s,dt){if(!s.stream)return;let [i,j]=s.flow,d=Math.min(dt*13,s.stream);s.vol[i]-=d;s.vol[j]+=d;s.stream-=d
 if(!s.stream){s.vol=s.vol.map(Math.round);s.win=s.goal.join()===s.vol.join()}},
 info:s=>[s.pick<0?'选有水的罐，青字是目标|Choose a jug. Match the amounts below':'点接水罐，Q 可改变单次上限|Pick recipient. Q changes pour limit','总水量 '+s.cap[0]+'　Q '+['倾满','至多 2','至多 3'][s.c]+'|Total '+s.cap[0]+'　Q '+['Full','Max 2','Max 3'][s.c]],
 verb:'E 选罐|E Select',hint:'日灯倒至空或满。月灯每次最多倒两份，朱灯三份。|Sun pours until empty or full. Moon pours up to two, red up to three.',
 draw(g,s,{dot,line,text,at}){
 let x=i=>i*720/(s.cap.length-1)
 s.cap.forEach((c,i)=>at(x(i),0,0,1,()=>{
 let h=138+215*c/s.cap[0],w=98
 let grad=g.createLinearGradient(-49,0,49,0)
 for(let [p,col] of [[0,'#36221d'],[.17,'#b66e38'],[.27,'#e9bd6a'],[.34,'#603517'],[.83,'#3e261c'],[1,'#ae7a43']])grad.addColorStop(p,col)
 g.fillStyle=grad;g.fillRect(-49,392-h,w,h)
 for(let d of [-1,1]){g.beginPath();g.ellipse(d*49,441-h,13,34,0,0,TAU);g.strokeStyle='#f0c479';g.lineWidth=6;g.stroke()}
 let y=392-h*s.vol[i]/c
 let water=g.createLinearGradient(0,y,0,392)
 water.addColorStop(0,'#48bec2');water.addColorStop(1,'#164e56')
 g.fillStyle=water;g.fillRect(-49,y,w,392-y)
 g.shadowColor='transparent'
 for(let k=0;k<17;k++){let q=(Math.sin(k*12.1)+1)*.49;dot(38*Math.sin(k*4),392-(392-y)*q,1+k%3,'#cbfff555')}
 line([-24,386,-24,y+4],'#bdffff77',4)
 for(let dy of [0,-10])line([-57,392-h+dy,57,392-h+dy],'#ebc47d',6)
 line([-49,y,49,y],'#aaffe4',5)
 for(let j=1;j<c;j++)line([-48,392-h*j/c,-29,392-h*j/c],'#e6c88c',2)
 line([-50,392-h,-50,392,50,392,50,392-h],i===s.pick?'#84ffe4':i===this.idx(s)?'#fffce8':'#ddad61',7)
 dot(0,351,43,'#111917','#cd8f4e',3);text(0,353,Math.round(s.vol[i])+'/'+c,26);dot(0,458,41,'#0e2928','#80d4bf',3);text(0,459,s.goal[i],43,'#97f7d9')
 }))
 if(s.stream){let [i,j]=s.flow;line([x(i),100,x(i),1,x(j),1,x(j),180],'#8fefe0',6);dot(x(j),180+80*(s.t*6%1),8,'#acefde')}
 }}
types[3]={
 free:true,rate:5,
 init(s,r,I){s.u=0;s.v=240;s.vel=0;s.aim=240;s.active=false
 s.speed=67+s.n*7;s.gates=Array.from({length:s.n+3},(_,i)=>[220+i*220,90+I(301),109-s.n*6,r()*6]);s.life=3;s.at=0},
 center(s,k){return k[1]+(s.n>=2?42*Math.sin(s.t*1.24+k[3]):0)},
 run(s,a,d){if(!['e','u','d'].includes(a))return
 s.active=true;s.aim=!s.tapped&&d<0?240:d===1||d===3?clamp(s.aim+(d===1?-60:60),0,480):s.y*120},
 tick(s,dt){if(!s.active)return
 s.u+=s.speed*dt*[1,.82,1.48][s.c];s.wind=((66+s.n*27)*Math.sin(s.t*1.9+s.n)+(s.seed?100*Math.sin(s.t*3):0))*[1,.3,1.18][s.c]
 s.vel+=(clamp((s.aim-s.v)*9,-650,650)-3.8*s.vel+s.wind)*dt;s.v=clamp(s.v+s.vel*dt,-21,501)
 let p=s.gates[s.at];if(s.u>=p[0]){
 if(Math.abs(s.v-this.center(s,p))>p[2]){s.life--;s.flash=.4;if(s.life<=0){s.fail=true;return}}
 s.win=++s.at===s.gates.length}
 },
 info:s=>[s.active?'上下调帆，越过风眼|Trim up or down through the gates':'按上下或点高度起航，避开石壁|Up/down or tap a height to sail',['Q 日常速|Q Cruise','Q 月减风|Q Shelter','Q 朱疾行|Q Rush'][s.c].split('|').map(t=>t+'　'+'◆'.repeat(s.life)+'　'+s.at+' / '+s.gates.length).join('|')],
 hint:'看前方缺口，提前半秒改向。红线是风向。|Aim half a second early. Red shows wind.',verb:'E 中舵|E Sail',loss:'帆骨已折。提前一点转向。|The spar broke. Turn earlier.',
 draw(g,s,{dot,line,text,path,at}){
 for(let k of s.gates){let x=54+k[0]-s.u,y=this.center(s,k)
 if(x< -60||x>780)continue
 for(let j of [-1,1]){let a=y+k[2]*j;line([x-25,j<0?-60:540,x-19,a+j*32,x,a,x+19,a+j*32,x+25,j<0?-60:540],'#e0b668',4,'#735133')}
 dot(x,y,8,'#b7e4db')}
 line([54,s.v,54,s.aim],'#9ce8ce',3);line([5,240,5,240+(s.wind||0)*.5],'#ec633c',7)
 at(54,s.v,s.vel*.0014,1,()=>path('M-39 -28 L45 0 L-40 30 L-15 0Z M-15 0 L45 0',s.flash?'#e63b28':'#fff3cf','#ad762b',4))
 }
}
types[4]={
 init(s,r,I){
 let a=1+I(5),b=clamp(a+(s.n%2?1:-1)*Math.min(3,s.n),0,6)
 if(s.seed)b=clamp(6-a,a-3,a+3)
 s.from=a;s.to=b;s.sand=Array(70*50).fill(1);s.spill=0;s.ok=0;s.time=0;s.live=false;s.pool=520;s.dig=[]
 s.lock=s.n<2?[]:[Math.max(0,Math.min(6,b+(b>=a?-2:2)))+28]
 if(s.n>=3)s.lock.push((a<=3?6:0)+14)
 },
 run(s,a){if(a!=='e')return
 let k=key(s);if(s.lock.includes(k))return
 s.dig.push(k)
 for(let j=0;j<10;j++)for(let i=0;i<10;i++){let f=(10*s.y+j)*70+s.x*10+i;if(s.sand[f]===1)s.sand[f]=0}
 if(k===s.from)s.live=true},
 tick(s,dt){if(s.t>180){s.fail=true;return}if(!s.live)return
 s.time+=dt
 while(s.time>=.025){s.time-=.025
 let A=s.sand
 for(let i=3499;i>=0;i--)if(A[i]===2){
 let x=i%70,a=(x+Math.floor(s.t*40))%2?1:-1
 if(i>=3430){A[i]=0;if((x/10|0)===s.to)s.ok++;else s.spill++;continue}
 for(let d of [0,a,-a])if(x+d>=0&&x+d<70&&!A[i+70+d]){A[i]=0;A[i+70+d]=2;break}}
 for(let j=2;j<[5,2,8][s.c]&&s.pool;j++){let k=s.from*10+j;if(!A[k]){A[k]=2;s.pool--}}
 if(s.ok>=80+s.n*8)s.win=true
 if(s.spill>75){s.fail=true;s.win=false}}
 },
 info:s=>['先掘渠再挖沙口，Q 开关闸|Dig the channel and inlet. Q sets flow','青斗 '+s.ok+'/'+(80+s.n*8)+'　漏砂 '+s.spill+'/76　Q '+['半开','关闸','全开'][s.c]+' '+Math.max(0,Math.ceil(180-s.t))+'s|Jade '+s.ok+'/'+(80+s.n*8)+'　Lost '+s.spill+'/76　Q '+['Half','Shut','Open'][s.c]+' '+Math.max(0,Math.ceil(180-s.t))+'s'],
 verb:'E 掘|E Dig',hint:'从青斗往上掘梯田。月灯关闭沙口，日灯半开，朱灯全开。|Dig uphill from jade. Moon shuts the gate, sun half opens, red opens fully.',loss:'流沙没过了朱印，或已超时。|The red seal was buried or time ran out.',
 draw(g,s,{dot,line,text}){
 g.shadowColor='transparent'
 if(this.layer!==s||this.revision!==s.dig.length){
 this.layer=s;this.revision=s.dig.length
 if(!this.paper){this.paper=document.createElement('canvas');this.paper.width=840;this.paper.height=600}
 let g=this.paper.getContext('2d')
 g.setTransform(1,0,0,1,60,60);g.clearRect(-60,-60,840,600)
 let line=(a,col,w)=>{g.beginPath();for(let j=0;j<a.length;j+=2)g.lineTo(a[j],a[j+1]);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
 let dot=(x,y,r,c)=>{g.fillStyle=c;g.fillRect(x,y,r,r)}
 for(let k=0;k<35;k++){let [x,y]=xy(k)
 if(!s.dig.includes(k)){let dark=s.lock.includes(k)
 let grad=g.createLinearGradient(x,y-60,x,y+62)
 grad.addColorStop(0,dark?'#463c34':'#c69a62');grad.addColorStop(.12,dark?'#2d2420':'#a7693f');grad.addColorStop(1,dark?'#171211':'#653922')
 g.shadowColor='transparent';g.fillStyle=grad;g.fillRect(x-59,y-59,118,118)
 let R=rand(937*k+1)
 for(let j=0;j<8;j++){let a=[];for(let h=-58;h<=58;h+=4)a.push(x+h,y-44+j*12+Math.sin((x+h)*.056+j)*3+R()*3)
 line(a,j%2?'#47211147':'#ffc26844',2+R()*3)}
 for(let i=0;i<42;i++)dot(x-55+R()*110,y-55+R()*110,R()*2.75,i%2?'#ffdf885e':'#5525157d')}
 }
 }
 g.drawImage(this.paper,-60,-60)
 for(let k of s.lock)text(...xy(k),'×',54)
 for(let i=0;i<3500;i++)if(s.sand[i]===2){dot(i%70*12-54,(i/70|0)*12-54,7,['#edb254','#f6cc7e','#efae4a','#db8a39'][i*7%4],'#a46a2d',1)}
 text(s.from*120,-31,'▼',47);for(let i=0;i<7;i++)line([120*i-55,528,i*120+55,528],i===s.to?'#78fff3':'#db5533',14)
 }}

types[5]={
 init(s,r,I){s.seq=Array.from({length:3+s.n+!!s.seed},()=>I(4+Math.floor(s.n/2)))
 s.answer=s.seq.filter((v,i)=>s.n<4||i%2===0)
 if(s.n%2)s.answer.reverse();s.at=0;s.show=0;s.bell=-1;s.beat=s.seed?.61:.81},
 tick(s){let i=Math.floor(s.t/s.beat);s.show=i;s.bell=s.t%s.beat<s.beat*.72?s.seq[i]??-1:-1},
 run(s,a){if(a!=='e'||s.show<s.seq.length)return
 if(s.x===6){s.t=s.at=s.show=0;return}
 if(s.x!==s.answer[s.at]){s.fail=++s.errors>1;s.t=s.at=s.show=0}
 else {s.win=++s.at===s.answer.length;s.flash=.44}},
 info:s=>[(s.n%2?'倒序':'原序')+(s.n>=4?'，只奏单数拍':'复奏')+'，末列重听|'+(s.n%2?'Reverse':'Repeat')+(s.n>=4?' odd beats':'')+'. Last column replays.',(s.show<s.seq.length?'♫ '+(s.show+1):s.at+' / '+s.answer.length)],
 verb:'E 叩钟|E Strike',hint:'等钟声全部结束再按。第一个音算第一拍。|Wait for silence. Count from beat one.',loss:'错音两次，余韵已散。|Two wrong notes. The echo faded.',
 draw(g,s,{dot,line,text,at,path}){
 for(let i=0;i<6;i++)at(i*120,100-i*9,0,1,()=>{
 let on=s.bell===i||s.show>=s.seq.length&&s.flash&&s.x===i
 line([0,-92,0,30],'#e9b56b',5)
 at(0,25,0,1-i*.055,()=>path('M-53 210 Q-37 156 -36 34 Q0 -27 36 34 Q37 156 53 210 Q0 179 -53 210Z',on?'#fff5b8':'#367976','#d8a55e',6))
 for(let h of [56,67,123,134])line([-36,h*(1-i*.055),36,h*(1-i*.055)],'#d9ad61',4)
 for(let h of [-1,1])for(let j=0;j<4;j++)dot(h*27,74+j*10,3.4,'#ffe7a1')
 text(0,101,i+1,31,on?'#5e2f1a':'#ffe9ad')})
 text(720,200,'↺',58);for(let j=0;j<s.answer.length;j++)dot(200+j*44,421,11,j<s.at?'#87efd5':'#76361e','#ffeaad')
 }
}
function arrow(s,a,d,k){
 if(d>=0)return d
 let dx=s.x-k%7,dy=s.y-(k/7|0)
 return dx===0&&dy===0?-1:Math.abs(dx)>Math.abs(dy)?dx>0?2:0:dy<0?1:3
}
function mason(g,s,{line,text,dot,path,at}){
 for(let k of s.wall)at(...xy(k),0,1,()=>path('M-54 -54 H54 V54 H-54 Z M-54 -17 H54 M-54 17H54 M0 -54V-17 M0 17V54','#593e2e','#ba875a',4))
 dot(...xy(s.pos),31,'#194b44','#a6eeca',5)
 text(...xy(s.pos),'▲',32)
}
types[6]={
 free:true,init(s,r,I){
 s.pos=28;s.goal=6;s.turn=0;s.got=s.n<2;s.letter=s.seed?34:0
 s.wall=[[10,16,24],[8,10,17,20,22],[4,9,12,16,18,22,24,26],[8,10,18,19,23,26],[8,11,13,16,22,26,30],[4,8,10,17,19,22,26,31]][s.n]
 s.guards=[1+I(2),5,3].slice(0,1+(s.n>0)+(s.n>=4))
 },
 beam(s,t){let list=[]
 s.guards.forEach((k,i)=>{let a=(t+i*2)%6
 if(a<2){let b=i===2?k*7:k
 for(let j=0;j<7;j++){if(s.wall.includes(b))break;list.push(b);let n=step(b,i===2?2:3);if(n===b)break;b=n}}
 })
 return list},
 run(s,a,d){let n=d<0&&!s.tapped?-1:arrow(s,a,d,s.pos);if(n>=0){let k=step(s.pos,n);if(!s.wall.includes(k))s.pos=k}
 s.turn++;s.fail=this.beam(s,s.turn).includes(s.pos)
 if(s.pos===s.letter)s.got=true
 s.win=!s.fail&&s.got&&s.pos===s.goal},
 info:s=>[s.got?'到青门。虚圈是下一拍的灯|Reach jade. Hollow rings warn of the next light':'先取信，再到青门。避开虚圈|Collect the letter then exit. Avoid rings','◷ '+s.turn],
 hint:'每步巡灯变一次。点自己等一拍，砖墙挡光。|Each step advances the watch. Tap yourself to wait. Walls give cover.',verb:'E 等待|E Wait',loss:'巡灯照到了你的脚印。|The watch found your tracks.',
 draw(g,s,p){
 for(let k of this.beam(s,s.turn))p.dot(...xy(k),47,'#e0643a99')
 for(let k of this.beam(s,s.turn+1))p.dot(...xy(k),40,null,'#ffa66f',4)
 p.dot(...xy(s.goal),34,'#8fffe9')
 if(!s.got)p.text(...xy(s.letter),'✉',60);mason(g,s,p)}
}
types[7]={
 free:true,
 init(s,r,I){let [p,c,z,w]=[
 [14,[16],[19],[7,24]],
 [3,[17],[28],[15,23,25,12]],
 [32,[16,18],[7,13],[3,24,11]],
 [24,[15,19],[2,4],[9,17,25]],
 [16,[10,18],[27,28],[5,8,12,23,30]],
 [3,[15,17,19],[1,33,7],[9,11,23,25]]
 ][s.n]
 let f=k=>s.seed?34-k:k
 s.pos=f(p);s.box=c.map(f);s.goal=z.map(f);s.wall=w.map(f);s.history=[]
 },
 run(s,a,d){
 let j=arrow(s,a,d,s.pos)
 if(a==='e'&&d<0&&!s.tapped&&s.history.length){let v=s.history.pop();s.pos=v[0];s.box=v[1];return}
 if(j<0)return;let t=step(s.pos,j)
 if(s.wall.includes(t)||t===s.pos)return
 let i=s.box.indexOf(t),b=s.box.slice()
 if(i>=0){let v=step(t,j);if(v===t||s.wall.includes(v)||b.includes(v))return
 b[i]=v}
 s.history.push([s.pos,s.box]);if(s.history.length>100)s.history.shift()
 s.box=b;s.pos=t;s.win=b.every(k=>s.goal.includes(k))
 },
 info:s=>['推浮箱到莲座，不能拉。方向键移动|Push crates to lotus pads. Arrows move.','◆ '+s.box.filter(k=>s.goal.includes(k)).length+' / '+s.box.length],
 verb:'E 撤步|E Undo',hint:'先把箱推到同一行，再绕到侧面。边缘的箱不能回头。|Line up a row then walk around. Crates on the edge stay there.',
 draw(g,s,p){mason(g,s,p)
 for(let k of s.goal){p.dot(...xy(k),46,'#39736b','#e8d893',4);p.text(...xy(k),'✥',60)}
 for(let k of s.box)p.at(...xy(k),0,1,()=>p.path('M-42 -42H42V42H-42Z M-42 -42L42 42 M-42 42L42 -42',s.goal.includes(k)?'#449e82':'#813e23','#f0c480',7))
 }
}
types[8]={
 init(s,r,I){
 let n=2+Math.floor((s.n+1)/2)
 s.gear=Array(n).fill(0);s.teeth=s.seed?7:6
 s.links=s.gear.map((_,i)=>s.gear.map((_,j)=>i===j?1:j===i+1?-1:i===n-1&&!j&&s.n>=2?2:s.n>=4&&j===i-1?1:0))
 for(let a of s.links){let k=1+I(s.teeth-1)
 s.gear=s.gear.map((x,i)=>(x+a[i]*k+s.teeth)%s.teeth)}
 if(s.gear.every(x=>x===0))s.gear=s.links[0].map(x=>(x+s.teeth)%s.teeth)
 },
 idx:s=>Math.round(s.x*(s.gear.length-1)/6),
 run(s,a){if(a!=='e')return
 let j=this.idx(s);s.gear=s.gear.map((x,i)=>(x+[1,-1,2][s.c]*s.links[j][i]+s.teeth)%s.teeth)
 s.win=s.gear.every(x=>x===0)},
 info:s=>['白星朝上　Q 日顺 月逆 朱双步|Stars north　Q forward, reverse, double',s.links[types[8].idx(s)].map(x=>[1,-1,2][s.c]*x).map(x=>x>0?'+'+x:x).join('　')],
 verb:'E 转轮|E Turn',hint:'底部数字是当前轮对各环的影响。整圈后会回到原点。|The numbers below predict the change to every wheel. Count a full turn.',
 draw(g,s,{at,line,text,dot}){
 let n=s.gear.length
 for(let i=0;i<n;i++)at(48+i*624/(n-1),240,0,Math.min(1.55,4.2/n),()=>{
 dot(0,0,80,'#1e4748',i===this.idx(s)?'#afffe4':'#da9543',6)
 for(let j=0;j<s.teeth;j++)at(0,0,j*TAU/s.teeth,1,()=>{
 line([0,-92,0,-77],'#f3c68d',12);dot(0,-58,12,s.gear[i]===j?'#fffbd4':'#33190e','#b88647',3)})
 text(0,-123,'▼',31,s.gear[i]===0?'#96ffe7':'#ec8650')
 text(0,0,s.gear[i],42)
 })
 }
}
types[9]={
 init(s,r,I){
 let w=s.n<2?3:s.n<4?5:7,h=s.n%2?5:3
 s.weave={};s.links={}
 for(let x=(7-w)/2;x<(7+w)/2;x++)for(let y=(5-h)/2;y<(5+h)/2;y++)s.weave[x+7*y]=0
 let ks=Object.keys(s.weave).map(Number)
 for(let k of ks){
 s.links[k]=ks.filter(j=>{let a=Math.abs(k%7-j%7),b=Math.abs((k/7|0)-(j/7|0));return s.seed?a===b&&a<=1:s.n===5?!a||!b:s.n===3?a===b&&a<=1:a+b<=1})
 if(r()<.45)for(let j of s.links[k])s.weave[j]^=1}
 if(!Object.values(s.weave).some(Boolean))for(let j of s.links[17])s.weave[j]^=1
 },
 run(s,a){if(a!=='e'||!(key(s) in s.links))return
 for(let k of s.links[key(s)])s.weave[k]^=1
 s.win=!Object.values(s.weave).some(Boolean)},
 info:s=>['织成全青，白点标出将要翻的线|Weave all jade. White dots mark affected threads.',s.seed||s.n===3?'×':s.n===5?'↕ ↔':'+'],
 verb:'E 挑线|E Weave',hint:'同一格翻两次会抵消。由上往下，逐行清掉朱线。|Pairs cancel out. Clear red thread row by row from the top.',
 draw(g,s,p){for(let k in s.weave)p.at(...xy(+k),0,1,()=>{
 for(let j=-4;j<=4;j++)p.line([-56,j*12,55,j*12],s.weave[k]?'#ba412b':'#1f7770',10)
 p.text(0,0,s.weave[k]?'×':'◇',44)
 if(s.links[key(s)]?.includes(+k))p.dot(34,34,8,'#fff')})}
}
types[10]={
 free:true,
 init(s,r,I){s.pos=s.ghost=17;s.echo=[];s.turn=0;s.phase=0
 s.door=s.seed?[28,6]:[0,34]
 s.wall=[[9,25],[2,8,9,11,16,19,25],[3,10,15,24,30],[8,11,16,22,25],[1,4,10,15,18,22,25,29],[3,9,11,23,25,31]][s.n]
 s.limit=13-s.n+(s.n===4?3:0)
 s.rune=s.n>=2?[s.seed?14:7,s.seed?13:27]:[-1,-1]
 s.flags=[false,false]},
 run(s,a,d){
 let m=d<0&&!s.tapped?-1:arrow(s,a,d,s.pos),k=m<0?s.pos:step(s.pos,m)
 if(!s.wall.includes(k))s.pos=k
 if(s.pos===s.rune[s.phase])s.flags[s.phase]=true
 if(!s.phase){
 s.echo.push(s.pos)
 if(k===s.door[0]&&(s.rune[0]<0||s.flags[0])){s.phase=1;s.pos=17;s.flash=.6}
 else if(s.echo.length>=s.limit)s.fail=true
 }else{
 s.ghost=s.echo[s.turn++]
 if(s.turn===s.echo.length){s.win=k===s.door[1]&&(s.rune[1]<0||s.flags[1]);s.fail=!s.win}}
 },
 info:s=>[s.phase?'有星先踩星，与影同拍到青门|Take the star if present, reach jade with your echo':'有星先踩星再到朱门，E 等待|Visit the matching star if present, then red. E waits.',s.phase?s.turn+' / '+s.echo.length:s.echo.length+' / '+s.limit],
 verb:'E 等一拍|E Wait',hint:'先算青路要几步。在较短的路上原地等，多出的步数要正好抵消。|Measure both routes. Wait on the shorter one for exactly the difference.',loss:'两扇门没有同时落锁。|The locks did not meet on the same beat.',
 draw(g,s,p){
 for(let i=0;i<2;i++){let c=colors[2-i];p.dot(...xy(s.door[i]),44,c);if(!s.flags[i]&&s.rune[i]>=0)p.text(...xy(s.rune[i]),'✥',60,c)}
 p.line([17,...s.echo].flatMap(xy),'#f88a64',5)
 if(s.phase)p.dot(...xy(s.ghost),21,'#f7b185');mason(g,s,p)}
}
const score=(a,b)=>[a.filter((v,i)=>v===b[i]).length,a.filter(v=>b.includes(v)).length]
types[11]={
 score,
 init(s,r,I){s.size=3+(s.n>=1)+(s.n>=3)+(s.n>=5)
 let a=Array.from({length:s.size},(_,i)=>i+1)
 s.code=Array.from({length:2+(s.n>0)+(s.n>=4)},()=>a.splice(I(a.length),1)[0]);s.rows=[];s.guess=[]
 s.clue=s.code[0]<s.code.at(-1);s.startDigit=s.code.reduce((a,b)=>a+b,0)},
 run(s,a){if(a!=='e')return
 let k=s.x+1
 if(k>s.size||s.guess.includes(k)){s.guess.pop();return}
 s.guess.push(k)
 if(s.guess.length===s.code.length){
 let [hits,n]=score(s.guess,s.code)
 s.rows.push([s.guess,hits,n-hits]);s.win=hits===s.code.length;s.guess=[];s.fail=!s.win&&s.rows.length>=7}},
 info:s=>['点数字排不重复的印。青为正位，朱为错位|Pick distinct digits. Jade exact, red misplaced.',(s.clue?'首数小于尾数':'首数大于尾数')+'　总和 '+s.startDigit+'　余 '+(7-s.rows.length)+' 次|'+(s.clue?'First below last':'First above last')+'　Sum '+s.startDigit+'　'+(7-s.rows.length)+' left'],
 verb:'E 入印|E Pick',hint:'重复点已有的印可以退一位。排除与之前正位和错位数矛盾的印序。|Repeat a digit to undo. Eliminate guesses inconsistent with prior counts.',loss:'七封印泥用完了。|Seven seals exhausted.',
 draw(g,s,{dot,line,text}){
 s.rows.forEach(([a,n,m],i)=>{let y=i*51
 text(209,y,a.join('   '),39)
 text(520,y,'◆ '+n,34,'#9ce2cd');text(644,y,'◆ '+m,34,'#ff8a62')})
 text(360,371,s.code.map((_,i)=>s.guess[i]||'＿').join('  '),41)
 for(let i=0;i<7;i++){dot(i*120,475,42,'#572d21','#e5ba74',4);text(i*120,475,i<s.size?i+1:'↶',41,s.guess.includes(i+1)?'#93604b':'#faf4d3')}
 }
}
// Free-space light rites are independent of the pigment-plane puzzles.
export const rites=[
 '双环重影，穿两环照日|Line up both rings and illuminate the sun',
 '镜片翻转时放光|Illuminate the mirror on its bright side',
 '踏上中堤，再给水轮送光|Stand on the causeway to power the wheels',
 '跟住风里的纸鸢|Track the kite through the gusts',
 '离沙口五米以外，照住灯芯|Stay five metres from the falling sand',
 '等钟槌举起再应钟|Answer when the hammer rises',
 '巡灯灭时才可点灯|Light the beacon between patrols',
 '登上浮台，接引摆渡灯|Catch the ferry light from a raft',
 '从正下方照亮星轨|Point up into the orbital plane',
 '跨过经线，从对岸牵回纬线|Cast from the opposite side of the loom',
 '让双环合一，再留下一束光|Fit the echo inside the outer ring',
 '等蚀影交会，依次归还六盏灯|Return six lights at eclipse'
]
export function floorY(l,x,z){
 if(l===2||l===7)return Math.abs(x)<2.8?.15:0
 if(l===4)return .38*Math.sin(.61*x+.19*z)+.33*Math.sin(z*.7-x*.22)
 if(l===3){
 if(z<=-9.02||z>=-.82)return 0
 return -.68*Math.sin(Math.PI*(z+.82)/-8.2)
 }
 if(l===1||l===8)return .02*(x*x+z*z)*.26-.68
 if(l===10)return .09*Math.abs(x)
 return 0
}
export function beacon(g){
 let {level:l,rite:i,rt:t}=g
 let q=i*2.4+l,u=t*(.92+l*.055),v=Math.sin(u),j=i%2?-1:1
 let x=j*(3+Math.sin(q)*1.8),z=-4+Math.cos(q)*6,y=4.7+Math.sin(q)*1.24
 if(l===0||l===10){x=j*4;z=-8+i*4;y=4}
 if(l===1)y+=1.72*v
 if(l===2){x=j*6;z=-12;y=4+Math.cos(u)}
 if(l===3){x=4*Math.sin(u*.61);y=6+v*1.6;z-=1}
 if(l===4)y=6.5+Math.cos(u)
 if(l===5){z=-11;x=(i-1)*3.8;y=5}
 if(l===6){x=j*6;y=4;z=-8+i*4}
 if(l===7){z=-8+5*Math.cos(u*.46);x=j*5}
 if(l===8){x=3.6*Math.cos(u*.37);y=8;z=-2+3.6*Math.sin(u*.37)}
 if(l===9){x=j*5.6;y=4+Math.cos(u*.8)}
 if(l===11){x=4*Math.cos(i*TAU/6);y=5+3*Math.sin(i*TAU/6);z=-10}
 let ax=[0,10].includes(l)?-x:l===9?-j*3.4:l===8?x-1.88:0,az=l===8?z+2:l===0||l===10?z+5:z+6.5
 let dx=x-g.x,dz=g.z-z,d=Math.hypot(dx,dz),h=y-1.84-floorY(l,g.x,g.z),yaw=Math.atan2(dx,dz),pitch=Math.atan2(h,d)
 let pos=[0,10].includes(l)?Math.hypot(g.x-ax,g.z-az)<1.7:l===2?Math.abs(g.x)<2.7:l===4?d>5:l===7?Math.abs(g.x)<2.7:l===8?d<4.7:l===9?g.x*j<-.9:true
 let on=[1,5,6,11].includes(l)?v>-.28:true
 let c=(i+l+(g.seed?1:0))%3,aim=Math.cos(yaw-g.a)*Math.cos(g.p-pitch)>.991
 return {x,y,z,c,yaw,pitch,ax,az,pos,on,aim,active:pos&&on&&aim&&g.c===c}
}
export function riteTick(g,dt){
 if(!g.trial)return
 let b=beacon(g);g.rt+=dt
 g.energy=clamp(g.energy+(b.active?1:!b.on?-.04:-.25)*dt,0,1.16)
 if(g.energy>=1.16){
 g.energy=0;g.rite++
 if(g.rite>=(g.level===11?6:3)){g.trial=false;g.blessed=true}
 return true}
}
// In the lost layer, each filter reveals the next registration mark.
export function underpaint(l,j){return j===2&&[0,2,4,7,9,11].includes(l)}
export function rub(l){
 let route=[
 [[1,1],[5,3],[4,1]],[],
 [[5,2],[3,4],[1,2],[3,0]],[],
 [[2,3],[4,3],[3,2],[4,1],[2,1]],[],[],
 [[1,1],[2,3],[5,2],[4,1],[1,2]],[],
 [[2,0],[4,1],[2,2],[4,3],[2,4]],[],
 [[3,0],[5,1],[5,3],[3,4],[1,3],[1,1]]][l]
 let s=make(12,2);s.hall=l;s.at=0
 s.marks=route.map(([x,y],i)=>({x,y,c:(i*(l%3===1?2:1)+l+1)%3}))
 return s
}
types[12]={
 init(){},
 run(s,a){
 if(a!=='e')return
 let k=s.marks[s.at]
 if(k.c===s.c&&k.x===s.x&&k.y===s.y){if(++s.at===s.marks.length)s.win=true}
 else s.flash=.5
 },
 verb:'E 揭印|E Lift',
 hint:'亮起的花印才是真的。按 Q 试三种灯色，移到花印上按 E。|Cycle Q until a flower shines. Move over it and press E.',
 info(s){
 let k=s.marks[s.at],same=k.c===s.c,match=k.x===s.x&&k.y===s.y
 return [!same?'按 Q 换灯，找会发光的花印|Q Change light to find the glowing flower':match?'花印已显　按 E 揭开底画|E Lift the old paint':'移灯至发光的花印　按 E 揭印|Move onto the glowing flower and press E','揭画 '+s.at+' / '+s.marks.length+'|Uncover '+s.at+' / '+s.marks.length]
 }
}
