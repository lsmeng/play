import {records,parts} from './cases.js'
import {mirrors,trace,fresh,act,mod,force,woodPath,blocks,bounds,seals,press,tunes,gear} from './rules.js'
export const order=[0,9,1,10,2,11,3,12,4,13,5,14,6,15,16,17,8,18,19,7]
export const chapter=i=>i>=20?i%10:order.indexOf(i)>>1
export const nights=['观星台|Observatory','泵房|Pump House','封舱间|Bulkhead','暗房|Darkroom','锚地|Anchorage','报时楼|Belfry','潮汐井|Tide Well','艇库|Boathouse','值夜室|Duty Room','第七层|Level Seven']
export const count=[4,6,6,4,5,3,6,3,6,8,9,5,7,6,5,8,9,9,8,6]
export const deposition=[
['两份签名，哪一份更早？|Which signature came first?','今晚的报到单|Tonight’s sign-in','铜牌背后的拓印|The rubbing from the badge','铜锈盖住了笔画。三年前我已经在这里。去查那晚的水位。|Corrosion covers the strokes. I was here three years ago. Check that night’s tide.',1],
]
const seq=(n,f)=>Array.from({length:n},(_,j)=>f(j))
export const random=seed=>()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
const pick=(r,a)=>a[Math.floor(r()*a.length)]
export const ns=(j,w,h)=>[j-w,j%w<w-1?j+1:-1,j+w,j%w?j-1:-1].filter(x=>x>=0&&x<w*h)
export const P={}
export function build(i,k=0){
 let s={...fresh(i),k,log:[],used:false},r=random(84271+i*707+k*3011)
 P[i]?.init(s,r,k)
 // These readings belong to the board, even after its undo history rolls over.
 if(i===6)s.initialSignal=s.v[0]
 if(i===8)s.initialSignal=s.v.reduce((a,b)=>a+b,0)
 return s
}
export function play(s,id,n=1){
 if(s.won)return
 let {i}=s,before=JSON.stringify({...s,log:undefined}),a=P[i]?.move
 let ok=a?a(s,id,n):act(s,id,n)
 if(a&&ok&&ok!=='select'){s.moves++;if(ok==='win')s.won=true}
 if(ok||s.sel!==JSON.parse(before).sel){
  if(s.log.length>=120)s.log.shift()
  s.log.push(before)
 }
 return ok
}
export function suggest(s){return P[s.i].path(s)?.[0]}
export function describe(s,L,part){
 let a=suggest(s)
 if(!a)return L('试试撤回或复位这一节。|Undo or restart this section.')
 let [j,n=1]=a
 if(s.i===9&&j===99)return L('按翻面，再按红锁。|Flip and press the catch.')
 return part(j)+(n===1?'':(n>0?' +':' −')+Math.abs(n))
}
P[0]={
 init(s,r,k){s.v=[[11,1,0],[10,11,3],[3,6,7],[9,2,7]][k]},
 path({v}){let sum=0;return v.map((x,j)=>[j,mod((sum-=x)+6)-6]).filter(a=>a[1])}
}
records[9]=['连星仪|Star Loom','从亮星拖线或点相邻星钉。沿铜线走遍所有星钉，不能重走。|Drag from the lit stud or tap along links. Visit every star once.',
 '沿横竖短线走。点上一颗可以退回。|Move along short horizontal or vertical links. Tap the previous star to retreat.',
 '先看只有一条出路的星钉，留它作终点。|Save a stud with just one way in for the end.',
 '星线划过铜牌背面，露出三年前的签名。我把入局报到单压在上面。两个「回」字，收笔都缺了一角。|Light reveals a signature three years old. I lay my papers over it. The same missing stroke, twice.']
function tour(s,knight=false){
 let {w,h,v,mask}=s,adj=seq(w*h,j=>knight?seq(w*h,x=>x).filter(x=>Math.abs((j%w-x%w)*(Math.floor(j/w)-Math.floor(x/w)))===2):ns(j,w,h))
 let used=mask.map((x,j)=>!x||v.includes(j)),p=[],budget=95000
 const degree=x=>adj[x].filter(y=>!used[y]).length
 function dfs(j,left){
  if(!left)return true
  if(--budget<0)return false
  let a=adj[j].filter(x=>!used[x]).sort((x,y)=>degree(x)-degree(y))
  for(let x of a){
   if(s.keys?.includes(x)&&x!==s.keys.find(z=>!used[z]))continue
   used[x]=true;p.push([x])
   if(dfs(x,left-1))return true
   used[x]=false;p.pop()
  }
 }
 if(dfs(v.at(-1),used.filter(x=>!x).length))return p
}
P[9]={
 init(s,r,k){
  let w=3+Math.ceil(k/2),h=3+Math.floor(k/2)
  Object.assign(s,{w,h})
  for(let q=0;q<150;q++){
   let mask=seq(w*h,()=>+(r()>.16)),v=[Math.floor(r()*w*h)]
   mask[v[0]]=1;Object.assign(s,{mask,v})
   let solution=mask.reduce((a,b)=>a+b)>w*h*.75&&tour(s)
   if(solution){
    if(k>=2)s.keys=[.25,.52,.8].map(x=>solution[Math.floor(x*solution.length)][0])
    s.locked=k===3||k===7;return
   }
  }
  s.mask=seq(w*h,()=>1);s.v=[0]
 },
 move(s,id){
  let {v,w,h,mask}=s
  if(s.locked){if(id!==99)return;s.locked=false;return 'move'}
  if(!mask[id])return
  if(id===v.at(-2)){v.pop();return 'move'}
  if(s.keys?.includes(id)&&!v.includes(id)&&id!==s.keys.find(x=>!v.includes(x)))return
  if(v.includes(id)||(s.i===9?!ns(v.at(-1),w,h).includes(id):Math.abs((id%w-v.at(-1)%w)*(Math.floor(id/w)-Math.floor(v.at(-1)/w)))!==2))return
  v.push(id);return v.length===mask.filter(Boolean).length?'win':'move'
 },prompt:(s,L)=>s.locked?L('背后有一枚铅封。翻到背面，按下红色锁芯。|Break the seal. Flip the board and press the red catch.'):s.keys?L('从亮星拖线或逐点走遍星钉。依次经过 Ⅰ → Ⅱ → Ⅲ。原路滑回可退。|Drag from the glowing star or tap along links. Visit all once, in order I → II → III. Trace back to undo.'):null,
 path:s=>s.locked?[[99],...tour(s)]:tour(s),status:(s,L)=>L('星钉　|Stars　')+s.v.length+' / '+s.mask.filter(Boolean).length
}
P[0].clue=['针脚下有个小小的「回」字。|A tiny word under the pin. Return.','一行日期，三年前的今天。|A date. Three years ago today.','末尾少了一角，像我用的那支裂笔。|The last stroke splits like the nib of my broken pen.']
P[9].clue=['第一条线指向值班室。|The first line points to the duty room.','铜绿底下有字。|Letters beneath the green stain.','侧过光，我认出一笔横折。|Oblique light catches a crooked stroke.','签名后面还有个编号。|A number follows the name.','不是零一二。那是上个班的人。|Not 012. That was the previous watch.','末位是三。|The last digit is three.','我揭下报到单，向灯举起来。|I lift my papers to the light.']
// Bounded search over legal moves. Neighbours carry the actual button sequence.
function search(v,done,expand,limit=120000){
 let q=[[v,[]]],seen=new Set([v.join()])
 for(let [a,p] of q){
  if(done(a))return p
  if(seen.size>limit)return
  for(let [b,...steps] of expand(a)){
   let key=b.join()
   if(!seen.has(key)){seen.add(key);q.push([b,p.concat(steps)])}
  }
 }
}
// II. Tide gauges and spanning aqueducts
function pour(v,cap,j,k){
 let b=v.slice(),amount=Math.min(b[j],cap[k]-b[k])
 if(j===k||!amount)return
 b[j]-=amount;b[k]+=amount;return b
}
P[1]={
 init(s,r,k){s.cap=[[8,5,3],[10,7,3],[12,7,5],[14,9,5],[16,9,7],[18,11,7]][k];s.v=[s.cap[0],0,0]},
 name:(s,j)=>String(s.cap[j]),
 prompt:(s,L)=>L('先点出水壶，再点接水壶。分成 |Tap source, then receiver. Split into ')+[s.cap[0]/2,s.cap[0]/2,0].join(' / '),
 move(s,j){
  if(s.sel<0){if(s.v[j]){s.sel=j;return 'select'}return}
  let b=pour(s.v,s.cap,s.sel,j);s.sel=-1
  if(!b)return
  s.v=b;return b[0]===b[1]&&!b[2]?'win':'move'
 },
 path(s){
  const a=search(s.v,v=>v[0]===v[1]&&!v[2],v=>v.flatMap((_,j)=>v.map((_,k)=>[pour(v,s.cap,j,k),[j],[k]]).filter(x=>x[0])))
  if(s.sel>=0){if(s.sel===a[0][0])a.shift();else a.unshift([s.sel])}return a
 }
}
records[1][2]='水流到壶空或接水壶满才停。|A pour stops when one vessel is empty or the other is full.'
records[1][3]='从中壶倒向小壶，试着利用它们的容量差。|Use the difference in capacity between the two smaller vessels.'
records[10]=['分水闸|Aqueduct','轻点弯管转向。从左上角进水，接通所有支管，不能留漏口。|Rotate the pipes. Feed every branch from the top left. Seal every open end.',
 '管口正对才通水。先把边沿的管口朝内。|Ends must meet. Turn the outlets along the rim inward.',
 '先接死角和三通，再处理弯管。|Fit the corners and tees before the elbows.',
 '所有管口都朝岸上。海水没从窗缝涌入，是有人打开了通海阀。阀柄下夹着一根红毛线。|Every branch leads inland. Someone opened the sea valve. A red thread caught under the lever.']
const rotate=(a,n)=>((a<<mod(n,4))|(a>>(4-mod(n,4))))&15
export function flow(s){
 let {v,w,h,pipes}=s,b=pipes.map((x,j)=>rotate(x,v[j])),wet=new Set([0])
 for(let j of wet)for(let k of ns(j,w,h)){
  let a=[-w,1,w,-1].indexOf(k-j)
  if((b[j]>>a&1)&&(b[k]>>((a+2)%4)&1))wet.add(k)
 }
 return wet
}
export const coupled=(s,j)=>s.k>=4&&j%s.w<s.w-1&&j%2===0
// Match only the ports the player traced. For ambiguous ends keep the nearest
// orientation, so a new stroke can also disconnect an older branch.
export function threadPipe(s,path){
 if(!s.watch||s.k>=4||path.length<2||new Set(path).size!==path.length)return
 const {w,h,v,pipes}=s,next=v.slice()
 for(let [n,j] of path.entries()){
  if(!Number.isInteger(j)||j<0||j>=w*h)return
  let ports=0
  for(let k of [path[n-1],path[n+1]]){
   if(k===undefined)continue
   if(!ns(j,w,h).includes(k))return
   ports|=1<<[-w,1,w,-1].indexOf(k-j)
  }
  let turn=[0,1,-1,2].find(d=>(rotate(pipes[j],v[j]+d)&ports)===ports)
  if(turn===undefined)return
  next[j]+=turn
 }
 return next
}
P[10]={
 prompt:(s,L)=>s.watch?L('从左上进水。按住拖过相邻管口，沿途一起转向。轻点可单转，接通所有支管。|Feed from top left. Drag a route through adjacent pipes, or tap to turn one. Connect every branch.'):s.k>=4?L('左上进水。带双金线的管会带动右邻反转，接通所有支管。|Feed all pipes from upper left. Twin bars reverse the pipe on the right.'):null,
 init(s,r,k){
  let w=3+Math.ceil(k/2),h=3+Math.floor(k/2),pipes=seq(w*h,()=>0),wet=[0]
  while(wet.length<w*h){
   let j=pick(r,wet),a=ns(j,w,h).filter(x=>!wet.includes(x))
   if(!a.length)continue
   let x=pick(r,a),d=[-w,1,w,-1].indexOf(x-j)
   pipes[j]|=1<<d;pipes[x]|=1<<((d+2)%4);wet.push(x)
  }
  do{Object.assign(s,{w,h,pipes,v:pipes.map(()=>Math.floor(r()*4))})}while(flow(s).size>w*h/3)
 },
 move(s,j,n){
  if(s.watch&&j===99){
   if(s.primed||flow(s).size<Math.ceil(s.v.length/2))return
   s.primed=true;return 'select'
  }
  if(Array.isArray(n)){
   const v=threadPipe(s,n)
   if(!v||v.every((x,k)=>x===s.v[k]))return
   s.v=v
   return flow(s).size===s.v.length?'win':'move'
  }
  s.v[j]+=n;if(coupled(s,j))s.v[j+1]-=n;return flow(s).size===s.v.length?'win':'move'},
 path(s){let b=s.v.slice();return b.flatMap((x,j)=>{let a=s.pipes[j],n=0;while(rotate(a,x+n)!==a)n++;if(coupled(s,j))b[j+1]-=n;return seq(n,()=>[j])})},
 status:(s,L)=>L('通水　|Fed　')+(flow(s).size+' / '+s.v.length)
}
deposition.push(['海水怎样进了第七层？|How did the sea enter?','有人手动开阀|Someone turned the valve','窗户破了|A window broke','开启要两个人。可夜班只有一个人。一条线头通向闩紧的门。|It takes two to open that valve. Only one keeper was on duty. The thread leads to a locked door.',0])
// III. Sliding bars and a tower with a moving destination
import {boards} from './boards.js'
export function restore(s){
 if(s.i===6||s.i===8)s.initialSignal??=build(s.i,s.k).initialSignal
 if(s.i===3)mirrors.splice(0,mirrors.length,...s.layout);if(s.i===2)blocks.splice(0,blocks.length,...boards[s.k])}
P[2]={
 init(s){restore(s);s.v=blocks.map(([x,y,l,d])=>d?y:x)},
 path:s=>woodPath(s.v)
}
records[2][2]='长榫会挡住玉芯。先为长榫找一条退路。|Clear a way for the long upright that obstructs the jade key.'
records[2][3]='有时要先把玉芯退回，给短榫腾出位置。|Sometimes the key must move back to make room for a short bar.'
records[11]=['叠轮锁|Spindle','先点柱取顶轮，再点柱放下。小轮不能托大轮。|Tap a post to lift its top disc, then another to place it. Never put a larger disc on a smaller one.',
 '上方最小的几片要先搬成一摞。|Move the little discs as a stack first.','找出最大的错位轮，先把它上面的轮搬到空闲柱。|Find the biggest misplaced disc. Clear all smaller ones onto the spare post.',
 '最重的铜轮底下压着一封辞呈。签字是林灯，我母亲。日期比事故早了一天。|Under the heaviest disc lies a resignation. My mother, Lin Deng, signed it the day before the flood.']
function transfer(a,j,k){
 let b=a.slice(),x=b.indexOf(j),y=b.indexOf(k)
 if(j===k||x<0||y>=0&&y<x)return
 b[x]=k;return b
}
// The escape lane fixes the top disc. Free the largest without rebuilding the stack.
export function fitLock(s,signal){
 s.extract=true;s.v=[(signal+2)%3,0,1,1];s.to=2
}
P[11]={
 init(s,r,k){s.v=[[0,0,0],[2,2,1,0],[1,0,2,0,0],[0,1,2,1,2,0],[0,0,0,0,0,0]][k];s.to=k%2?1:2},
 name:(s,j)=>'ABC'[j],
 prompt:(s,L)=>s.extract?L('点两柱搬顶轮，小轮在上。把最大轮从 B 搬到 A 直接走，搬到 C 多得一次引开来客的铃声。|Tap two posts to move the top disc. Small above large. Move the biggest from B to A to leave or C to take a decoy bell.'):L('将轮叠到 |Stack all on ')+'ABC'[s.to]+L(' 柱。点两柱搬顶轮，大轮不能压小轮。|. Tap two posts to move a disc. Small above large.'),
 move(s,j){
  if(s.sel===-1){if(s.v.includes(j)){s.sel=j;return 'select'}return}
  let b=transfer(s.v,s.sel,j);s.sel=-1;if(!b)return
  s.v=b;return (s.extract?b.at(-1)!==1:b.every(x=>x===s.to))?'win':'move'
 },
 status:s=>'ABC'.split('').map((x,j)=>(s.sel===j?'▸ ':'')+x+' '+s.v.filter(k=>k===j).length).join('　'),
 path(s,goal){let a=search(s.v,b=>s.extract?(goal==null?b.at(-1)!==1:b.at(-1)===goal):b.every(x=>x===s.to),b=>[0,1,2].flatMap(j=>[0,1,2].map(k=>[transfer(b,j,k),[j],[k]]).filter(x=>x[0])))
 if(s.sel>=0){if(s.sel===a[0][0])a.shift();else a.unshift([s.sel])}return a}
}
deposition.push(['闩门的人站在哪里？|Which side was bolted?','走廊一侧|Corridor','舱内|Inside the compartment','母亲辞职后不该在舱内。可红毛线是她缝在我袖口的，门里的人穿着我的外衣。|Mother had resigned. She had stitched that red thread around my cuff. Whoever was inside wore my coat.',1])
// IV. Six-bounce optical rail and conflict-free lamp arrays
P[3]={
 init(s,r,k){
  let [a,b,c,d]=[[1,-1,-2,0],[-2,1,-2,1],[0,-2,-1,1],[1,0,-2,-1]][k]
  s.layout=[[c,-1],[c,a],[d,a],[d,b],[2,b],[2,2]]
  restore(s)
  s.v=seq(6,()=>0)
  for(let [j] of this.path(s))s.v[j]=1
  s.v=s.v.map((x,j)=>j===k&&k<2?x:1-x)
 },
 path(s){for(let n=0;n<64;n++){
  let a=seq(6,j=>n>>j&1)
  if(trace(a).ok)return a.flatMap((x,j)=>x===s.v[j]?[]:[[j]])
 }}
}
records[3][3]='镜面朝向会改变光的上下方向。跟着光走，优先调整最后一面亮镜。|Watch the vertical direction. Correct the last illuminated mirror first.'
export function clash(j,k,w){
 let dx=j%w-k%w,dy=Math.floor(j/w)-Math.floor(k/w)
 return !dx||!dy||Math.abs(dx)===Math.abs(dy)
}
function queens(s,v){
 let w=s.w
 function go(y){
  if(y===w)return []
  for(let j=y*w;j<(y+1)*w;j++){
   if(s.ban.includes(j)||v.some((x,k)=>x&&j!==k&&clash(j,k,w)))continue
   let old=v[j];v[j]=1;let p=go(y+1);v[j]=old
   if(p)return [[j],...p]
  }
 }
 return go(0)
}
records[12]=['避影灯|Darkroom','每行每列各放一盏灯，斜线上也不能相望。封蜡处不可点亮。|Place a lamp in each row and column. No two may share a diagonal. Avoid wax seals.',
 '碰到别的灯，灯罩会变红。再点即可取下。|A conflict turns the shade red. Tap again to remove it.',
 '从封蜡最多的一行试起，给余下的行留空。|Try the most obstructed row first. Leave a choice in every remaining row.',
 '显影液里浮出两个穿同一件外套的人。靠门的那个比我老三岁。他手里攥着母亲的辞呈。|Two figures in identical coats appear in the developer. The one by the door is three years older. He holds Mother’s letter.']
P[12]={
 init(s,r,k){let w=4+Math.ceil(k*.66);Object.assign(s,{w,h:w,ban:[],v:seq(w*w,()=>0)})
  let p=queens(s,s.v).flat()
  s.v[p[k%w]]=1;s.ban=s.v.flatMap((_,j)=>!p.includes(j)&&r()<.08+k*.035?[j]:[])},
 move(s,j){if(s.ban.includes(j))return
  s.v[j]^=1;let lit=s.v.flatMap((x,j)=>x?[j]:[])
  return lit.length===s.w&&lit.every(j=>lit.every(k=>j===k||!clash(j,k,s.w)))?'win':'move'},
 path(s){
  let p=queens(s,s.v.slice())||queens(s,s.v.map(()=>0)),a=p.flat()
  return [...s.v.flatMap((x,j)=>x&&!a.includes(j)?[[j]]:[]),...p.filter(([j])=>!s.v[j])]
 },status:s=>s.v.filter(Boolean).length+' / '+s.w
}
deposition.push(['门边的人拿着什么？|What was the older figure holding?','母亲的辞呈|Mother’s resignation','我的报到单|My sign-in form','两道身影，正好能一起扳开通海阀。他们想淹掉什么？|Two figures. Enough hands for the sea valve. What were they trying to drown?',0])
// V. Signed moments and comparative weighing
P[4]={
 init(s,r,k){s.goal=[0,8,-14,4,-6][k];s.v=seq(6,j=>+(r()<.6));if(force(s.v)===s.goal)s.v[0]^=1},
 move(s,j){s.v[j]^=1;return force(s.v)===s.goal?'win':'move'},
 prompt:(s,L)=>L('翻磁石。白端朝上加，红端朝上减。目标偏差 |Flip stones. White up adds, red up subtracts. Target ')+s.goal,
 path(s){let a=[]
  for(let n=0;n<64;n++){let v=seq(6,j=>n>>j&1)
   if(force(v)===s.goal)a.push(v.flatMap((x,j)=>x!==s.v[j]?[[j]]:[]))}
  return a.sort((a,b)=>a.length-b.length)[0]}
}
records[4][2]='翻转会改变两倍刻值。|A flip changes the reading by twice the weight.'
records[4][3]='白端刻值之和等于十八加目标偏差的一半。|The white total should be 18 plus half the target drift.'
records[13]=['验银衡|Assay','点银锭轮换左盘、右盘、桌面。两边同数后按中间秤钮，找出唯一较轻的一锭。|Tap ingots to cycle left, right, off. Balance equal counts and press the centre stud. Find the lighter one.',
 '左轻，嫌疑只在左盘。平衡，则只在桌面。每次称后自动排除真银。|If left rises, only that pan is suspect. A tie leaves the unweighed ingots. Genuine silver is marked off.',
 '分成三份，将等大的两份上秤。再分剩下的嫌疑锭。|Split suspects into thirds. Compare equal groups, then repeat with those still in doubt.',
 '最轻的银锭里藏着一张船票。去程是我和母亲，回程只有母亲。船尾有人替她签了字。|A ticket inside the hollow ingot. Outbound, Mother and me. Return, Mother alone. Someone signed for her at the stern.']
P[13]={
 init(s,r,k){let n=[6,8,9,12,15,18][k];s.v=seq(n,()=>0);s.fake=Math.floor(r()*n);s.sus=s.v.map(()=>1);s.tilt=0;s.result=-1},
 name:(s,j,L)=>j===99?L('称量|Weigh'):L('银 |Ag ')+(j+1),
 status:(s,L)=>L('左 |L ')+s.v.filter(x=>x===1).length+L('　右 | R ')+s.v.filter(x=>x===2).length+L('　待验 | ? ')+s.sus.filter(Boolean).length,
 prompt:(s,L)=>s.result<0?null:L(['两盘平衡。|Balanced. ','左盘较轻。|Left is lighter. ','右盘较轻。|Right is lighter. '][s.result])+L('只剩玉标待验。两边放同样多，再按秤钮。|Compare two equal groups of marked ingots. Others can stay off.'),
 move(s,j,n){
  if(j!==99){if(!s.sus[j])return;s.v[j]=mod(s.v[j]+n,3);return 'move'}
  let a=s.v.filter(x=>x===1).length,b=s.v.filter(x=>x===2).length
  if(!a||a!==b)return
  s.result=s.v[s.fake];s.tilt=[0,-1,1][s.result]
  s.sus=s.sus.map((x,j)=>+(x&&s.v[j]===s.result));s.v.fill(0)
  return s.sus.filter(Boolean).length===1?'win':'move'
 },
 path(s){
  let b=structuredClone(s),p=[]
  while(b.sus.filter(Boolean).length>1){
   let a=b.sus.flatMap((x,j)=>x?[j]:[]),m=Math.round(a.length/3)
   a.forEach((j,k)=>{let goal=k<m?1:k<2*m?2:0
    while(b.v[j]!==goal){p.push([j]);this.move(b,j,1)}})
   this.move(b,99);p.push([99])
  }
  return p
 }
}
deposition.push(['谁持回程票？|Who had a return ticket?','只有我|Just me','只有母亲|Only Mother','票是事故之后补的。船上的人怎么知道该给谁留座？去报时楼，查靠岸信号。|It was issued after the flood. How did the crew know whom to expect? Check the landing signal in the belfry.',1])
// VI. A call and its answer
P[5]={
 init(s,r,k){
  s.tunes=k?seq(3,j=>seq(3+k+j,()=>Math.floor(r()*5))):tunes
  if(k===2)s.tunes[2]=[3,2,4,3,0,2,1]
 },
 move(s,j){let v=s.v,a=s.tunes[v[0]]
  if(a[v[1]]!==j){v[1]=0;return 'mistake'}
  if(++v[1]===a.length){v[1]=0;v[0]++}
  return v[0]===3?'win':'move'
 },
 path:s=>s.tunes.slice(s.v[0]).flat().slice(s.v[1]).map(x=>[x])
}
records[14]=['渡音梭|Ferry','点梭子，让两队交换位置。只能顺箭头前进一格，或越过一枚异色梭。|Swap the two crews. Follow each arrow one step, or jump over a single opposing shuttle.',
 '不能倒退。两枚同向梭挤在空隙前容易堵死。|No backward moves. Avoid pairs facing the same way next to a gap.',
 '前半段连续跳的次数逐渐增加。留一个空位给另一队。|Make longer chains of jumps in the first half. Leave a gap for the other crew.',
 '两队终于错身。母亲用留音告诉我，开闸是为了让浮艇越过堤顶。再晚一分钟，整条街都会沉。|The crews pass. In a recording Mother explains they flooded the well to lift the boat over the dyke. One minute later the whole street would sink.']
function ferries(v){
 let a=[],j=v.indexOf(0)
 for(let d of [-2,-1,1,2]){
  let k=j+d
  if(v[k]!==-Math.sign(d)||Math.abs(d)===2&&v[k]===v[k-d/2])continue
  let b=v.slice();b[j]=b[k];b[k]=0;a.push([b,[k]])
 }
 return a
}
const docked=v=>v.every((x,j)=>!j||x>=v[j-1])
P[14]={
 init(s,r,k){let n=2+k;s.v=[...seq(n,()=>1),0,...seq(n,()=>-1)]},
 move(s,j){
  let a=ferries(s.v).find(x=>x[1][0]===j)
  if(!a)return
  s.v=a[0];return docked(s.v)?'win':'move'
 },
 status:(s,L)=>!ferries(s.v).length?L('堵塞，撤回一步|Blocked. Undo.'):s.v.map(x=>x===1?'›':x?'‹':'○').join(' '),
 path:s=>search(s.v,docked,ferries)
}
deposition.push(['谁把街坊送过了堤？|What lifted the boat over the dyke?','退潮|The ebb','开闸灌水|Flooding the well','我把那段旋律倒过来播放。末尾多了一声钟，档案上却没有那一分钟。|I play the tune backwards. There is one extra strike. That minute is missing from the log.',1])
// VII. Phase difference and the displaced timestamp
P[6]={
 init(s,r,k){
  let q=[[3,5,4],[2,-4,3],[-1,5,-5],[4,-6,4],[5,5,5],[-4,2,-3]][k]
  s.v=seq(3,j=>mod(-q.reduce((a,x,k)=>a+gear[k][j]*x,0)))
 },
 path({v}){
  let best=Infinity,r
  for(let a=-5;a<=6;a++){
   let b=mod(a-v[1]+5)-5,c=mod(b-v[2]+5)-5,n=Math.abs(a)+Math.abs(b)+Math.abs(c)
   if(!mod(v[0]+a+c*2)&&n<best){best=n;r=[a,b,c]}
  }
  return r.flatMap((x,j)=>x?[[j,x]]:[])
 }
}
records[6][3]='先选左轮的偏移，再消掉中、右两轮的偏移，最后看左轮回传。|Choose a left offset, cancel the middle and right errors, then check the feedback.'
records[15]=['移字盘|Lost Hour','点空格旁边的日期字块，按行还原一至八，右下留空。|Slide tiles into the gap. Restore 1 to 8 by rows. Leave the bottom right empty.',
 '先凑齐左上角，再把二、三结成一对搬上去。|Set the upper left. Move 2 and 3 up as a pair.',
 '上排固定后，用下方六个格子绕圈交换。|With the top row set, cycle the bottom six slots.',
 '移回去的最后一格下写着「每到此刻，送回一名值班员」。三年前的夜班，从来没有结束。|Under the last tile, “At this instant, send one keeper back.” The shift three years ago never ended.']
let head=0;const goal='123456780',dist=new Map([[goal,-1]]),front=[goal]
function slide(a,j){
 let b=a.split(''),x=b.indexOf('0');b[x]=b[j];b[j]='0';return b.join('')
}
function slidePath(v){
 let a=v.join(''),p=[]
 while(!dist.has(a)&&head<front.length){
  let b=front[head++],j=b.indexOf('0')
  for(let k of ns(j,3,3)){let c=slide(b,k);if(!dist.has(c)){dist.set(c,j);front.push(c)}}
 }
 while(a!==goal){let j=dist.get(a);if(j==null)return;p.push([j]);a=slide(a,j)}
 return p
}
P[15]={
 init(s,r,k){s.w=s.h=3;s.v=['123576480','236158470','243106758','823164705','360172548','806547231','647850321','867254301'][k].split('').map(Number)},
 move(s,j){
  let a=s.v.indexOf(0)
  if(!ns(a,3,3).includes(j))return
  s.v[a]=s.v[j];s.v[j]=0;return s.v.join('')===goal?'win':'move'
 },path:s=>slidePath(s.v),status:s=>s.v.filter((x,j)=>x===j+1).length+' / 8'
}
deposition.push(['潮轮重合时，谁被送回去？|Who goes back when the wheels align?','值班员|The keeper','全船乘客|Everyone on the boat','原来那天两个人都是我。留在岸上的那个，为什么要把自己送回去？|Both figures were me. Why would the one left ashore send himself back?',0])
// VIII. Preserve the last man, then dismantle the moorings
records[16]=['孤子棋|Last Man','点一颗棋，再点直线隔一格的空窝。跳过的棋被取下。最后一颗要留在金圈内。|Pick a peg, then an empty socket two spaces away. Jump straight over one peg. Finish alone in the gold ring.',
 '只沿横竖跳。连跳也要重新选子。|Jump horizontally or vertically. Choose a peg again after every leap.',
 '最后要跳到中心，记得给它留一块踏板。|Keep a neighbour of the centre for your last jump.',
 '棋盘只有一人留下，船底刻着的却是零伤亡。那人还活着，在等另一班船。|One peg remains, yet the hull records no deaths. Someone is still alive, waiting for a different boat.']
function jumps(v,w,rev=1){
 let a=[]
 v.forEach((x,j)=>{if(x!==1-rev)return
  for(let d of [-w,-1,1,w]){
   let k=j+2*d
   if(v[j+d]===rev&&v[k]===rev&&(Math.abs(d)>1||Math.floor(j/w)===Math.floor(k/w)))a.push([j,j+d,k])
  }
 })
 return a
}
function jump(v,[j,b,k]){let x=v.slice();x[j]^=1;x[b]^=1;x[k]^=1;return x}
const star=v=>(v.length-1)/2
P[16]={
 init(s,r,k){
  s.w=s.h=k<4?5:7
  let v=seq(s.w*s.h,j=>+(j===Math.floor(s.w*s.w/2))),p=[],l=5+k*2
  while(p.length<l){
   let a=jumps(v,s.w,0)
   if(!a.length){p=[];v=v.map((x,j)=>+(j===star(v)));continue}
   let m=pick(r,a);p.unshift(m);v=jump(v,m)
  }
  s.v=v;s.solution=p
 },
 move(s,j){
  if(s.v[j]){s.sel=s.sel===j?-1:j;return 'select'}
  let a=jumps(s.v,s.w).find(([k,b,x])=>k===j&&x===s.sel)
  if(!a)return
  s.sel=-1;s.v=jump(s.v,a)
  return s.v[star(s.v)]&&s.v.filter(Boolean).length===1?'win':'move'
 },
 status:(s,L)=>L('余子 |Pegs ')+s.v.filter(Boolean).length,
 path(s){
  let seen=new Set()
  function dfs(v,n){
   if(n===1)return v[star(v)]?[]:null
   let key=v.join('')
   if(seen.size>9500||seen.has(key))return
   seen.add(key)
   let moves=jumps(v,s.w),ideal=s.solution.at(-n+1)
   moves.sort((a,b)=>Number(b.join()===ideal?.join())-Number(a.join()===ideal?.join()))
   for(let a of moves){
    let p=dfs(jump(v,a),n-1)
    if(p)return [[a[2]],[a[0]],...p]
   }
  }
  let a=dfs(s.v,s.v.filter(Boolean).length)
  if(a&&s.sel===a[0][0])a.shift()
  return a
 }
}
records[17]=['拆缆架|Rigging','点掉横竖连成两枚以上的同纹缆扣。上方会落下，别留下孤扣。|Remove groups of at least two matching knots, linked across or down. Others fall. Clear the frame.',
 '列不会向旁边移动。先找最容易被孤立的一枚。|Columns stay put. Watch for pieces that could be stranded.',
 '想让两个扣碰面，就先消掉其中一个下方的扣。|Drop one knot by clearing the group beneath it.',
 '最后一根缆绳绕在岸桩上，是个活结。从岸上解开，艇就能浮起。解绳的人只能留下。|A slip knot at the bollard. Untie it from shore and the boat can rise. Whoever pulls it must stay.']
function unlink(v,w,h){
 let used=new Set(),a=[]
 v.forEach((x,j)=>{
  if(!x||used.has(j))return
  let q=[j];used.add(j)
  for(let m of q)for(let y of ns(m,w,h))if(!used.has(y)&&v[y]===x){q.push(y);used.add(y)}
  if(q.length<2)return
  let b=v.slice();q.forEach(y=>b[y]=0)
  for(let col=0;col<w;col++){
   let write=(h-1)*w+col
   for(let y=write;y>=0;y-=w)if(b[y]){b[write]=b[y];write-=w}
   for(;write>=0;write-=w)b[write]=0
  }
  a.push([b,q])
 })
 return a
}
P[17]={
 init(s,r,k){let w=4+Math.floor(k/3),h=4+Math.ceil(k/3);s.w=w;s.h=h
  do{s.v=seq(w*h,()=>1+Math.floor(r()*(k<2?2:3)))}while(!this.path(s))
 },
 move(s,j){
  let a=unlink(s.v,s.w,s.h).find(([,q])=>q.includes(j))
  if(!a)return
  s.v=a[0];return s.v.some(Boolean)?'move':'win'
 },
 status:(s,L)=>L('余扣 |Knots ')+s.v.filter(Boolean).length,
 path(s){
  let seen=new Set()
  function go(v){
   if(!v.some(Boolean))return []
   let k=v.join('')
   if(seen.size>6500||seen.has(k))return
   seen.add(k)
   for(let [a,q] of unlink(v,s.w,s.h).sort((x,y)=>y[1].length-x[1].length)){
    let p=go(a);if(p)return [[q[0]],...p]
   }
  }
  return go(s.v)
 }
}
deposition.push(['活结留在哪儿？|Where was the knot?','岸桩|On the bollard','艇尾|On the stern','我在岸上解缆，又回去同自己开阀。只要交班，门外的人就会再做一次。|I cast off and went back to open the valve with myself. A new keeper will do it all again.',0])
// IX. Handovers
records[8][4]='九盏灯同时亮起，收报针划破纸卷。「艇已靠岸。请下班吧。」落款那一栏被海水泡掉了。|Nine lamps flare. A stylus tears the paper. “The boat made port. Go home.” Salt water has washed away the signature.'
P[8]={
 init(s,r,k){do{s.v=seq(9,()=>+(r()<.5))}while(seals(s.v).length<4+Math.floor(k*.8))},
 path:s=>seals(s.v).map(x=>[x])
}
records[18]=['巡更马|Night Ride','从玉马出发，横二竖一或竖二横一。踏遍所有铜窝，不可重走。|Ride from the jade horse. Two across and one up or the reverse. Visit every socket once.',
 '金钉标出可以落脚的地方。点上一个脚印可以退回。|Gold pins mark possible moves. Tap the previous footprint to backtrack.',
 '角落只有两条路。优先去下一步选择最少的地方。|Corners have only two exits. Prefer a square with fewer ways out.',
 '巡更马停在纸卷的缺口。压痕拼出母亲的名字。她活着。值班簿不是墓志铭，是一本错误的考勤簿。|The horse stops on the torn paper. The indentations spell Mother’s name. She survived. The log is just a faulty time sheet.']
P[18]={
 init(s,r,k){
  let [w,h]=[[5,5],[5,6],[6,5],[6,6],[6,7],[7,6],[7,7],[8,8]][k]
  Object.assign(s,{w,h,mask:seq(w*h,()=>1)})
  do{s.v=[Math.floor(r()*w*h)]}while(!tour(s,true))
 },move:P[9].move,path:s=>tour(s,true),status:(s,L)=>L('足印　|Tracks　')+s.v.length+' / '+s.mask.length
}
deposition.push(['哪条消息证明不用再开闸？|Which report makes another flood unnecessary?','船已经靠岸|The boat made port','值班簿说全员撤离|The log says everyone escaped','我终于听懂了。「下班」不是叫另一个人来。只要不再留下半枚牌，下一次夜班就不会开始。|“Go home” means no replacement. If I leave no half badge behind, the next shift will never begin.',0])
// X. A free marble on two different surfaces
import {maze,route,cell,fit,gate} from './gravity.js'
records[19]=['倾海盘|Sea Maze','按住盘面拖向要倾斜的方向，松开回平。把珠子滚进金环，进洞前减速。|Drag to tilt, release to level. Roll into the gold circle. Slow down before entry.',
 '轻拖能微调，反向可以刹车。也可按方向键。|Use short drags for fine control. Tilt back to brake. Arrow keys also work.',
 '沿黄铜隔墙走。珠子会反弹，临近拐角就松手。|Follow the brass dividers. Release before a corner to avoid a rebound.',
 '一颗珠子滚过了三年的水痕。最后的天球匣有两把锁，要用我和门外那个人的手同时打开。|The marble crosses three years of tide marks. The final box needs two hands. Mine and the one beyond the door.']
records[7][1]='点两枚红锁。拖动倾斜，过棱后松手。转盘指针对准出口，珠子在第六面入环。|Press both red catches. Drag to tilt, release after each crossing. Align gate arrows. Settle in the sixth ring.'
records[7][2]='按住方向键或拖盘面。出面后镜头会跟随，银口退回，玉口前进。|Use arrows or drag. The camera follows the ball. Silver returns, jade advances.'
records[7][3]='转盘上的玉针必须与玉口方向相同。避开四枚铜柱，再向开口滚动。|Point the dial towards the jade lip. Steer around the posts.'
P[19]={init:maze,status:(s,L)=>L('碰撞 |Contacts ')+s.ball.bumps}
P[7]={
 prompt:(s,L)=>L(!s.v[0]||!s.v[1]?'按下两枚红锁，放出玉珠。|Press the two red catches to release the marble.':s.face===5?'轻轻反向刹车，让珠子停在金环里。|Brake gently. Settle in the gold ring.':!gate(s,s.face)?'红闸闭合。转动齿盘，让玉针指向玉口。|Gate shut. Turn the arrow towards the jade lip.':'向玉口拖动倾匣，越过棱边就松手。|Drag towards the jade lip. Release as you cross the edge.'),
 init:fit,clue:['门锁里传来第二串脚步。匣子的面重新排列了。|A second set of footsteps. The faces shift.','门里和门外，两个人同时把手放在锁上。|One hand inside, one outside. We turn the key together.'],
 move(s,j,n){
  if(j<2){if(s.v[j])return;s.v[j]=1}
  else if(j<4&&s.v[j-2])s.v[j]=mod(s.v[j]+n,4)
  else return
  return 'move'
 },
 status:(s,L)=>!s.v[0]||!s.v[1]?L('锁扣 |Catches ')+(s.v[0]+s.v[1])+' / 2':L('面 |Face ')+(s.face+1)+' / 6　'+L(gate(s,s.face)?'通|Open':'转盘|Turn dial')
}
deposition.push(['要让夜班结束，哪件事不能再做？|What would start the night all over again?','把半枚牌放回星盘|Returning half a badge to the dial','把铜牌扔进海里|Throwing the badge into the sea','门外响起脚步声。我有整整一分钟改变主意。|Footsteps in the corridor. A full minute to change my mind.',0])
// Restoring the negatives is the final step in filing each night.
import {exposure} from './exposure.js'
for(let j=0;j<10;j++){
 count[20+j]=3
 P[20+j]=exposure
 records[20+j]=['重影底片|Double Image',
 '拖动铜架翻转。让投影与底片重合。数字是该处重叠的珠数。|Drag to turn the cage. Match its projection to the negative. Numbers count overlapping beads.',
 '左图是底片，右图是目前的投影。玉色表示该孔吻合。|Negative on the left, live shadow on the right. Jade marks a match.',
 '先找珠子叠得最多的视角，再顺转或逆转。|Find the view with the deepest stack, then rotate in the plane.',deposition[j][3]]
}
import {install} from './watch.js'
install(P,records,count)
