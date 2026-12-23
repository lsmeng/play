// One field action replaces the ordinary duel in the third column of each map.
export const tasks=[
 ['夜渡','Cross by night','从左往右过五哨，每次最多横移一岸。只能灭火一次，拾钱袋得 8 钱。','Move right one post, shifting at most one lane. Pass fire once. Each purse pays 8.'],
 ['靠岸','Make port','恰好到达码头。水流会在每次行动后推船或拉船。','Land exactly. Current applies after each move.'],
 ['解闩','Unbolt','点一闩会翻动它和相邻的闩。让所有闩打开。','Toggle a bolt and its neighbors. Open them all.'],
 ['传鼓','Drum code','记住鼓谱，按开始后凭记忆击鼓。','Memorize the score, then start and play it back.'],
 ['过栈','Broken path','避开断板，正好跳到旗旁。','Avoid gaps. Jump exactly to the flag.'],
 ['救船','Firebreak','右边的火每回合向左蔓延。砍断船缆可阻火，看清救船目标。','Fire spreads left after each move. Cut ropes to meet the rescue target.'],
 ['避哨','Quiet bells','潜行两格，慢行一格。撞哨即败。投石使巡哨退开。','Sneak two or creep one. A stone pushes the patrol aside.'],
 ['守城','Hold the gates','门楼上方的火焰和数字预告来伤。守一门加二，增援各门加一。夹击时侧门也减二。','Flames and numbers above gates show incoming damage. Fortify one gate by two or reinforce all by one. Flanks also take two. Lose none.'],
 ['追骑','Outrun','追骑每次前进两里。飞驰耗二体力，歇马回三。先到驿站。','Hunters gain two each turn. Sprint costs two stamina. Rest restores three.'],
 ['铸刃','Temper','合适温度才能落锤。锤击三次，超过十则炉毁。','Strike three times in the marked heat range. Above ten breaks the forge.'],
 ['对灯','Lantern pairs','翻开两灯，暗号相同就留下。找出全部同伴。','Reveal two at a time. Match all lantern symbols.'],
 ['夺令','Countermand','守将视角。格挡防劈蓄势，蓄力克守，反击花一势夺令。','Defend the gate. Block blows, charge against a brace, spend a charge to counter.']
]
export function taskID(s){return s.book===1&&s.edition===3?[1,5,11][s.chapter]:s.book||[0,2,7][s.chapter]}
const signs=['甲','乙','丙','丁','戊','己','庚','辛','壬','癸']
function flip(q,i){for(let j=0;j<q.row.length;j++)if(Math.abs(i-j)<=1)q.row[j]^=1}
export function field(s){
 let id=taskID(s),c=s.chapter,seed=s.seed
 const rand=n=>{seed=(1664525*seed+1013904223)>>>0;return Math.floor(seed*n/4294967296)}
 let q={id,c,pos:0,n:0,out:0,item:0,coins:0,limit:[3,6,5,7,8,4,7,5,8,13,18,7][id],row:[],seen:[]}
 const line=(n,fun)=>Array.from({length:n},(_,i)=>fun(i))
 if(id===0){
 // The two narrow channels force a crossing. The upstream purse can strand you.
 let a=2*rand(2),b=2-a
 q.limit=5;q.pos=1;q.path=[];q.item=1
 q.row=[[1,b],[b,a],[1,a,b],[a,1],[1,b,a]]
 if(rand(2))q.row[1]=[1,b]
 }
 if(id===1){q.goal=11+c;q.row=line(6,i=>[1,-1,1,-1][(i+seed%4)%4]);q.row[5]=1}
 if(id===2){
 q.row=line(3+c,()=>0);q.limit=4+c
 for(let i=0;i<q.row.length;i++)if(rand(2))flip(q,i)
 if(!q.row.includes(1))flip(q,1)
 }
 if(id===3){q.row=line(4+c,()=>rand(3));q.limit=q.row.length+1}
 if(id===4){
 q.goal=8+c;q.limit=6+c
 q.row=line(q.goal+1,i=>+(i>0&&i<q.goal&&i%3===1))
 }
 if(id===5){
 // Two burning boats, then visible salvoes. Every chart admits a rescue.
 const charts=['1212 1321 1415 1515 2314 2351 2541 3434 3535 4523 4554',
 '12132 12531 13431 15142 15514 23321 24421 34253 35253 45243 45524',
 '121254 124521 133241 143421 152531 232314 235321 253521 344532 355431 455231']
 const [a,b,...arrows]=Array.from(charts[Math.min(c,2)].split(' ')[seed%11],Number)
 q.row=line(6,i=>+(i===a||i===b));q.arrows=arrows;q.limit=arrows.length+1;q.goal=5
 }
 if(id===6){q.goal=8+c;q.limit=6+c;q.stones=2;q.guard=2+rand(3)}
 if(id===7){
 q.row=[4,4,4];q.aid=1;q.limit=5+c;q.wave=[]
 let a=rand(3),b=(a+1+rand(2))%3,d=3-a-b
 // Every third volley also hits the next gate. Reserves must cover both.
 q.wave=[[a,3],[b,2],[d,3,a],[a,3],[b,2],[d,3,b],[d,3]].slice(0,q.limit)
 }
 if(id===8){q.goal=18+c;q.chase=-4;q.energy=4;q.limit=9+c;q.wind=line(q.limit,i=>+(i%4===1&&c>0))}
 if(id===9){q.pos=2;q.need=5+c;q.limit=12+c}
 if(id===10){
 q.limit=18+c*4;q.row=line(6+2*c,i=>i>>1)
 for(let i=q.row.length-1;i>0;i--){let j=rand(i+1);[q.row[i],q.row[j]]=[q.row[j],q.row[i]]}
 q.match=[];q.open=[]
 }
 if(id===11){q.row=line(7,i=>i===0||i===4?0:rand(2));q.life=4;q.goal=2+(c>1?1:0)}
 s.page='field';s.q=q
}
function progress(q,i){
 let {id,n,c,row}=q,win=false,lose=false
 switch(id){
 case 0:
 q.pos=i;q.path?.push(i);lose=row[n][0]===i||row[n][2]===i
 if(lose&&q.item){q.item--;lose=false}
 if(!lose&&row[n][1]===i)q.coins+=8
 win=!lose&&n===q.limit-1;break
 case 1:q.pos=Math.max(0,q.pos+i*2+row[n]);win=q.pos===q.goal;lose=q.pos>q.goal;break
 case 2:flip(q,i);win=!row.includes(1);break
 case 3:
 if(n){lose=i!==row[c>=2?row.length-n:n-1];win=!lose&&n===row.length}
 break
 case 4:q.pos+=i+1;lose=q.pos>q.goal||!!row[q.pos];win=q.pos===q.goal;break
 case 5:
 if(q.arrows){
 row[i*2]=row[i*2+1]=0
 for(let j=1;j<row.length;j++)if(row[j])row[j-1]=1
 if(n<q.arrows.length)row[q.arrows[n]]=1
 else {win=row.filter(v=>!v).length>=q.goal;lose=!win}
 break
 }
 if(i===0){row[q.row.indexOf(1)]=2}
 if(i===1){q.water--;row[row.indexOf(1)]=0}
 if(i===2){q.coins+=6}
 let start=row.indexOf(1)
 if(start>0&&!row[start-1])row[start-1]=1
 if(c>=2&&n===0&&!row[3])row[3]=1
 const safe=row.filter(x=>x===0).length
 lose=safe<q.goal
 win=!lose&&(n===q.limit-1||!row.some((x,j)=>x===1&&row[j-1]===0))
 break
 case 6:
 if(i===2){q.guard+=3;q.stones--}
 else{
 q.pos+=1+i;lose=q.guard===q.pos
 if(q.pos>q.guard)q.guard+=4
 }
 win=!lose&&q.pos>=q.goal;break
 case 7:{
 const [lane,power,side]=q.wave[n]
 if(i===3){q.aid--;for(let k=0;k<3;k++)row[k]++}
 else row[i]+=2
 row[lane]-=power;if(side!=null)row[side]-=2
 lose=row.some(x=>x<1);win=!lose&&n===q.limit-1;break}
 case 8:
 q.pos+=Math.max(0,[2,5,0][i]-q.wind[n]);q.energy+=[0,-2,3][i];q.chase+=2
 lose=q.pos<=q.chase;win=!lose&&q.pos>=q.goal;break
 case 9:
 if(i===2){if(q.pos<q.need||q.pos>q.need+2)lose=true;else {q.item++;q.pos-=3}}
 else q.pos+=i===0?3:-2
 q.pos=Math.max(0,q.pos)
 lose=lose||q.pos>10;win=q.item>=3;break
 case 10:
 if(q.open.length===2)q.open=[]
 q.open.push(i);q.seen[i]=row[i]
 if(q.open.length===2&&row[q.open[0]]===row[i])q.match.push(...q.open)
 win=q.match.length===row.length;break
 case 11:
 if(i===2){q.item--;q.pos++}
 else if(i===row[n])q.item++
 else q.life-=2
 lose=q.life<=0;win=q.pos===q.goal;break
 }
 q.n++
 if(win)q.out=1
 else if(lose||q.n>=q.limit)q.out=-1
}
export function options(q,en=0){
 const {id,c,n,pos,row}=q
 let tr=(a,b)=>en?b:a,gate=j=>tr(['西','中','东'][j],['West','Center','East'][j])
 const val=(label,i,off=false)=>({label,i,off}),many=labels=>labels.map((v,i)=>val(v,i))
 if(q.out)return []
 switch(id){
 case 0:return [0,1,2].map(j=>val(gate(j)+' · '+(row[n][0]===j||row[n][2]===j?tr('火把','Torch'):row[n][1]===j?tr('钱袋','Coins'):tr('小径','Trail')),j,!!q.path&&Math.abs(j-pos)>1))
 case 1:return many(tr(['停泊','划桨 +2','冲刺 +4'],['Drift','Row +2','Dash +4']))
 case 2:return row.map((x,j)=>val((j+1)+' · '+(x?tr('闭','Shut'):tr('开','Open')),j))
 case 3:return many(!n?[tr('开始','Begin')]:tr(['咚','哒','锵'],['Dum','Tak','Clang']))
 case 4:return many(['+1','+2',...(c>1?['+3']:[])])
 case 5:if(q.arrows)return many(tr(['上 · 12','中 · 34','下 · 56'],['High 1–2','Mid 3–4','Low 5–6']))
 return [val(tr('断缆','Cut'),0),val(tr('汲水','Water'),1,!q.water),val(tr('抢粮 +6','Loot +6'),2)]
 case 6:return [val(tr('慢行','Creep'),0),val(tr('潜行','Sneak'),1),val(tr('投石','Lure'),2,!q.stones)]
 case 7:return [...row.map((x,j)=>val(gate(j)+' +2',j)),val(tr('增援','Reserve'),3,!q.aid)]
 case 8:return [val(tr('策马 +2','Ride +2'),0),val(tr('飞驰 +5','Sprint +5'),1,q.energy<2),val(tr('歇马','Rest'),2)]
 case 9:return many(tr(['鼓风 +3','淬水 −2','落锤'],['Heat +3','Cool −2','Strike']))
 case 10:return row.map((x,j)=>val(q.match.includes(j)||q.open.includes(j)?tr(signs[x],String.fromCharCode(65+x)):'◇ '+(j+1),j,q.match.includes(j)||q.open.length===1&&q.open[0]===j))
 case 11:return [val(tr('格挡','Block'),0),val(tr('蓄力','Charge'),1),val(tr('反击','Counter'),2,!q.item)]
 }
}
export function fieldMove(s,i){
 let q=s.q
 if(q.out){
 if(i!==-1)return
 if(q.out===1){s.gold+=18+q.coins;s.hp=Math.min(s.max,s.hp+6);s.rescues=(s.rescues||0)+1}
 else s.hp=Math.max(1,s.hp-8)
 delete s.q
 return true
 }
 if(i===-1){q.out=-1;return}
 if(options(q).some(a=>!a.off&&a.i===i))progress(q,i)
}
export function fieldBot(q){
 if(q.out)return -1
 const {n,id,row,c}=q

 if(id===0&&q.path){
 // Choose between a torch and lost coins, looking only at the visible chart.
 function best(t){
 if(t.out)return [t.out>0?t.coins+t.item:-100,-1]
 let max=-Infinity,move
 for(let a of options(t))if(!a.off){
 let next=structuredClone(t);progress(next,a.i)
 let [value]=best(next)
 if(value>max){max=value;move=a.i}
 }
 return [max,move]
 }
 return best(q)[1]
 }
 if(id===3)return n?row[c>=2?row.length-n:n-1]:0
 if(id===10){
 const list=options(q).filter(x=>!x.off).map(x=>x.i)
 let seen=q.open.length===1?q.seen[q.open[0]]:undefined
 if(seen!=null){let other=list.find(i=>q.seen[i]===seen);if(other!=null)return other}
 else for(let i of list)if(q.seen[i]!=null&&list.some(j=>i!==j&&q.seen[j]===q.seen[i]))return i
 return list.find(i=>q.seen[i]==null)??list[0]
 }
 // Only deterministic, visible puzzle information is used for lookahead.

 if(id===11)return q.item?2:row[n]
 let seen=new Set()
 function search(t){
 if(t.out)return t.out===1?[]:null
 let k=[t.pos,t.n,t.item,t.energy,t.guard,t.stones,t.aid,t.row.join('')].join('/')
 if(seen.has(k))return
 seen.add(k)
 for(let a of options(t).reverse())if(!a.off){
 let next=structuredClone(t);progress(next,a.i)
 let path=search(next)
 if(path)return [a.i,...path]
 }
 }
 return search(q)?.[0]??-1
}
