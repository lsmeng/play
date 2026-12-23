import {Siege} from './sieges.mjs'
// Turn engines. A legal intent is a board cell; every transition is pure.
export const levels=[]
export const cells=Array.from({length:20},(_,i)=>i),cross=[1,4,-1,-4]
export const near=(x,d)=>x+d<0||x+d>=20||Math.abs(d)===1&&Math.abs((x+d)%4-x%4)>1?-1:x+d
export function walk(x){return cross.map(d=>near(x,d)).filter(k=>k>=0)}
export function search(l,state=l.start){
 if(l.solve)return l.solve(state)
 const q=[[state,[]]],seen=new Set([JSON.stringify(state)])
 for(let i=0;i<q.length;i++){
  let [s,path]=q[i]
  if(l.win(s))return path
  if(l.loss?.(s))continue
  for(let k of l.legal(s)){
   let a=l.play(s,k),key=JSON.stringify(a)
   if(!seen.has(key)){q.push([a,path.concat(k)]);seen.add(key)}
  }
 }
 return null
}
// Traverse only the small, finite non-toggle boards. Reverse edges identify
// every state with a route home, even when an escape requires backtracking.
const viable=new WeakMap()
export function stranded(l,state){
 if(l.solve)return false
 if(!viable.has(l)){
  const id=JSON.stringify,q=[l.start],back=new Map([[id(l.start),[]]]),won=new Set()
  for(let s of q){
   const from=id(s)
   if(l.win(s)){won.add(from);continue}
   if(l.loss?.(s))continue
   for(let k of l.legal(s)){
    let next=l.play(s,k),to=id(next)
    if(!back.has(to)){back.set(to,[]);q.push(next)}
    back.get(to).push(from)
   }
  }
  for(let end of won)for(let prev of back.get(end))won.add(prev)
  viable.set(l,won)
 }
 return !viable.get(l).has(JSON.stringify(state))
}
export class Mission{
 constructor({story,history=[],helped=false}){
  this.c=story>=50?story-50:Math.floor(story/5);this.story=story;this.id=-1;this.history=[];this.r=0;this.helped=helped
  this.l=levels[story-5];this.s=this.l.start
  this.n=this.l.opt??=search(this.l).length
  this.p=Array(10).fill(-1)
  for(let k of history)if(!this.go(k))throw Error('invalid order')
 }
 get count(){return this.history.length}
 get result(){return this.l.win(this.s)?'win':this.l.loss?.(this.s)||!this.l.legal(this.s).length?'lose':''}
 get legal(){return this.result?[]:this.l.legal(this.s)}
 go(k){if(!this.legal.includes(k))return false;this.s=this.l.play(this.s,k);this.history.push(k);return true}
 undo(){this.history.pop();this.s=this.history.reduce((s,k)=>this.l.play(s,k),this.l.start)}
 hint(){return search(this.l,this.s)?.[0]}
 data(){return {story:this.story,history:this.history.slice(),helped:this.helped}}
}
export const restore=(data,Game)=>data.story>=5?levels[data.story-5]?new Mission(data):new Siege(data):new Game(data)
// Night 2. Drift occurs after disembarking, so a rescue on the far side costs a beat.
export function river(p,goal,rescue,flow,rocks){
 function drift(k){let d=flow[k>>2],q=near(k,d);return q<0||rocks.includes(q)?k:q}
 return {start:{p,rescue},goal,
  rule:['点邻格划船，落脚后随箭漂一格。接齐金环再到旗。','Tap next door. Drift one more tile with the arrows. Land on every ring, then the flag.'],
  legal:s=>walk(s.p).filter(k=>!rocks.includes(k)&&drift(k)!==s.p),
  play:(s,k)=>({p:drift(k),rescue:s.rescue.filter(a=>a!==drift(k))}),
  win:s=>s.p===goal&&!s.rescue.length,
  paint:s=>[...[...cells].filter(k=>flow[k>>2]&&!rocks.includes(k)).map(k=>[k,'flow',flow[k>>2]===1?0:2]),...rocks.map(k=>[k,'rock']),[goal,'flag'],...s.rescue.map(k=>[k,'ring']),[s.p,'boat']],
  info:s=>['待救 '+s.rescue.length,'In water '+s.rescue.length]
 }
}
levels.push(
 river(1,17,[7],[0,1,0,0,0],[]),
 river(3,18,[4,11],[0,-1,1,0,0],[14]),
 river(0,19,[7,8],[0,1,-1,1,0],[5,13]),
 river(2,16,[4,11,12],[0,-1,1,-1,0],[6,9,15]),
 river(0,17,[7,8,15,3],[0,1,-1,1,0],[5,10,14])
)
// Night 3. Mounted archers advance on a visible beat. Armoured riders take two shots.
function defence(p,pace,wave){
 let start={p,t:0,r:wave.map(([k,h=1],i)=>[k,h,i])}
 return {start,
 rule:['点底行换弩位，点同列最近的骑兵射击。双盾要两箭，别让敌人到底。','Tap the bottom row to redeploy. Shoot the nearest rider in your file. Double shields take two shots.'],
 legal:s=>[16,17,18,19].filter(k=>k!==s.p).concat(s.r.filter(([k])=>k%4===s.p%4).map(a=>a[0]).sort((a,b)=>b-a).slice(0,1)),
 play(s,k){
  let t=(s.t+1)%pace
  return {p:k>=16?k:s.p,t,r:s.r.map(([x,h,i])=>[x+(t?0:4),h-(x===k),i]).filter(a=>a[1])}
 },
 win:s=>!s.r.length,loss:s=>s.r.some(([k])=>k>=16),
 info:s=>['敌进倒数 '+(pace-s.t),'Advance in '+(pace-s.t)],
 paint:s=>[[s.p,'bow'],...s.r.map(([k,h,i])=>[k,h===1?'foe':'heavy',0,i])]
 }
}
levels.push(defence(17,3,[[9],[6],[0]]),defence(19,2,[[7],[5],[1],[2]]),defence(16,3,[[8,2],[4],[1,2],[3]]),defence(18,3,[[10],[7,2],[6],[0,2],[1]]),defence(17,3,[[9,2],[5],[6,2],[0],[2],[3,2]]))
// Night 4. A single runner must take all the stranded men in one tour.
export function rescue(p,goal,men,steps=true){
 return {start:{p,men},rule:steps?['走一格绕位，隔人横竖跳两格救他。救完停在旗上。','Walk one square or jump two over a guard to rescue him. Save all and reach the flag.']:['点隔一人的空位，横竖跳过并救起他。救完停在旗上。','Tap an empty landing two squares away. Leap over each guard once. Finish at the flag.'],
 legal:s=>cross.map(d=>near(s.p,d)).filter(q=>s.men.includes(q)).map(q=>near(q,q-s.p)).filter(x=>x>=0&&!s.men.includes(x)).concat(steps?walk(s.p).filter(x=>!s.men.includes(x)):[]),
 play:(s,k)=>({p:k,men:walk(s.p).includes(k)?s.men:s.men.filter(x=>x!==(k+s.p)/2)}),
 win:s=>!s.men.length&&s.p===goal,
 paint:s=>[[goal,'flag'],...s.men.map(x=>[x,'pawn6',0,x]),[s.p,'pawn0']],
 info:s=>['受困 '+s.men.length,'Stranded '+s.men.length]}
}
levels.push(rescue(7,15,[14,9,6],false),rescue(16,3,[1,6,14,17]),rescue(0,18,[9,14,17,12,6]),rescue(0,10,[14,17,12,7,6,1]),rescue(3,8,[5,14,17,11,4,2,6]))
// Night 5. Preview the *next* patrol position, including whether waiting is safe.
function stealth(p,goal,wall,starts,keys){
 function beam(t){return starts.flatMap(([r,u,w])=>Array.from({length:w},(_,i)=>4*r+((t+u+i)%4)))}
 return {start:{p,t:0,keys},rule:!keys.length?['红叉是下一拍灯光。走邻格或点自己等候，避灯到旗。','Dodge the crosses. Step or tap yourself to wait. Reach the flag.']:['红叉是下一拍灯光。点邻格潜行，点自己等候。取齐印再到旗。','Crosses mark the next sweep. Step or tap yourself to wait. Collect seals, then exit at the flag.'],
 legal:s=>[s.p,...walk(s.p).filter(k=>!wall.includes(k))],
 play:(s,k)=>({p:k,t:(s.t+1)%4,keys:s.keys.filter(x=>x!==k)}),
 win:s=>!s.keys.length&&s.p===goal,loss:s=>beam(s.t).includes(s.p),
 paint:s=>[[goal,'flag'],...wall.map(x=>[x,'rock']),...beam(s.t).map(x=>[x,'beam']),...s.keys.map(x=>[x,'seal']),[s.p,'pawn3'],...beam(s.t+1).map(x=>[x,'cross'])],
 info:s=>keys.length?['密印 '+s.keys.length,'Seals '+s.keys.length]:['避灯到旗','Reach flag']}
}
levels.push(stealth(1,17,[4,6,12,14],[[1,3,2],[3,1,2]],[]),stealth(0,19,[5,10,13],[[1,3,2],[2,2,2],[3,2,2]],[7]),stealth(3,18,[6,8,14],[[1,1,2],[3,0,3]],[4,11]),stealth(2,16,[6,10,13],[[1,1,3],[2,2,1],[3,3,2]],[7,8,15]),stealth(1,18,[6,9,15],[[1,2,2],[2,2,1],[3,0,2]],[4,7,12,19]))
// Night 6. Enumerate simple bridge paths and minimize clockwise turns along each.
function bridge(a,b,path,open,seed){
 let cellsOn=[...new Set([...path,...open])],base=cells.map(k=>cellsOn.includes(k)?(k*7+seed)%6:-1)
 let shape=r=>r<4?[r,(r+1)%4]:[r-4,r-2]
 let rot=r=>r<4?(r+1)%4:9-r
 for(let [j,k] of path.entries()){
  let d=[path[j-1]??a-4,path[j+1]??b+4].map(x=>cross.indexOf(x-k))
  base[k]=[0,1,2,3,4,5].find(r=>d.every(x=>shape(r).includes(x)))
  for(let i=0;i<(j*7+seed+k*3)%4;i++)base[k]=rot(base[k])
 }
 function reach(s){
  let at=a,from=3,lit=[]
  while(at>=0&&s[at]>=0&&!lit.includes(at)&&shape(s[at]).includes(from)){
   lit.push(at)
   let out=shape(s[at]).find(d=>d!==from)
   if(at===b&&out===1)return {lit,win:true}
   at=near(at,cross[out]);from=(out+2)%4
  }
  return {lit,win:false}
 }
 return {start:base,legal:()=>cellsOn,play:(s,k)=>s.with(k,rot(s[k])),win:s=>reach(s).win,
 rule:['点木榫顺时针转，从上方金钉接通下方金钉。亮起的桥面已经连通。','Tap to rotate clockwise. Connect the top pin to the bottom pin. Lit spans are connected.'],
 paint:s=>{let {lit}=reach(s);return [[a,'pin'],[b,'pin',2],...cellsOn.map(k=>[k,(lit.includes(k)?'lit':'dim')+(s[k]<4?'L':'I'),s[k]%4,k])]},
 solve(s,locked=[]){
  let best=null
  function f(k,entry,mask,path){
   if(k<0||s[k]<0||mask&(1<<k)||best&&path.length>=best.length)return
   let r=s[k],v=path.slice()
   do{
    let d=shape(r)
    if(d.includes(entry)){
     let exit=d.find(x=>x!==entry)
     if(k===b&&exit===1){if(!best||v.length<best.length)best=v.slice()}
     else f(near(k,cross[exit]),(exit+2)%4,mask|(1<<k),v)
    }
    if(locked.includes(k))break
    v.push(k);r=rot(r)
   }while(r!==s[k])
  }
  f(a,3,0,[]);return best
 }}
}
levels.push(bridge(1,17,[1,5,9,13,17],[],2),bridge(2,17,[2,6,5,9,13,17],[10,14],3),bridge(0,18,[0,4,8,9,5,6,10,14,18],[1,3,7,11,15],4),bridge(3,16,[3,7,6,5,9,10,14,13,12,16],cells,2),bridge(1,18,[1,0,4,8,9,5,6,7,11,10,14,13,17,18],[3,15,16],3))
export function ice(p,goal,wall,grain,crack=false){
 function slide(s,d){
  let k=s.p,q
  while((q=near(k,d))>=0&&!wall.includes(q)&&q!==s.hole)k=q
  return k
 }
 return {start:{p,grain,hole:-1},
 rule:crack?['点落点滑到尽头。停稳取粮再到旗，上一落点暂时塌陷。','Slide to a stop on each sack, then the flag. The previous stop collapses for one move.']:['点落点，滑到撞墙才停。停在粮袋上拾取，集齐再到旗。','Slide to the edge or a rock. Stop on every sack, then the flag.'],
 legal:s=>cross.map(d=>slide(s,d)).filter(k=>k!==s.p),
 play:(s,k)=>({p:k,grain:s.grain.filter(x=>x!==k),hole:crack?s.p:-1}),
 win:s=>s.p===goal&&!s.grain.length,
 paint:s=>[[goal,'flag'],...wall.map(x=>[x,'rock']),...s.grain.map(k=>[k,'sack']),[s.p,'pawn4'],...s.hole<0?[]:[[s.hole,'pit']]],
 info:s=>['余粮 '+s.grain.length,'Sacks '+s.grain.length]}
}
levels.push(ice(1,16,[19,2,12,5],[3],false))
levels.push(ice(3,17,[2,11,9,18],[16,15],false))
levels.push(ice(2,19,[7,1,13,9],[10,18,0],false))
levels.push(ice(3,18,[0,1,2,9],[15,13,11,5],true))
levels.push(ice(0,16,[17,1,5,2],[8,18,13,19,9],true))
function lamps(on,cols,diagonal){
 const legal=cells.filter(k=>k%4<cols)
 const mask=legal.map(k=>legal.reduce((m,x)=>{
  let a=Math.abs(k%4-x%4),b=Math.abs((k>>2)-(x>>2))
  return (diagonal?a===b&&a<=1:a+b<=1)?m|(1<<x):m
 },0))
 function play(s,k){return s^mask[legal.indexOf(k)]}
 return {start:on.reduce(play,0),rule:diagonal?['点灯切换自身和四个斜邻。让所有灯熄灭。','Toggle a lamp and its diagonal neighbours. Put out every light.']:['点灯切换自身和上下左右。让所有灯熄灭。','Tap a lamp to toggle it and its four direct neighbours. Put out every light.'],
 legal:()=>legal,play,win:s=>s===0,paint:s=>legal.map(k=>[k,s&(1<<k)?'litLamp':'darkLamp',diagonal?.5:0,k]),
 info:s=>['余火 '+legal.filter(k=>s&(1<<k)).length,'Fires '+legal.filter(k=>s&(1<<k)).length],
 solve(s){
  let ans=null,last=0,q=s
  for(let i=0;i<1<<legal.length;i++){
   let m=i^(i>>1)
   if(i)q^=mask[31-Math.clz32(m^last)]
   last=m
   if(q===0){let a=legal.filter((k,j)=>m&(1<<j));if(!ans||a.length<ans.length)ans=a}
  }
  return ans
 }}
}
levels.push(lamps([4,13],2,false),lamps([2,5,13,18],3,false),lamps([3,5,9,12,15,16],4,false),lamps([2,4,6,9,10,15,18],4,true),lamps([0,3,4,6,7,10,12,13,15,17,18],4,false))
export function carts(p,walls,holes,boxes){
 return {start:{p,boxes},
 rule:['点邻格走或推车。把草车都推上泥坑，不能拉车。','Tap a neighbour to step or push. Cover the pits with carts. You cannot pull.'],
 legal:s=>walk(s.p).filter(k=>{
  if(walls.includes(k))return false
  if(!s.boxes.includes(k))return true
  let a=near(k,k-s.p)
  return a>=0&&!walls.includes(a)&&!s.boxes.includes(a)
 }),
 play:(s,k)=>({p:k,boxes:s.boxes.map(x=>x===k?near(k,k-s.p):x)}),
 win:s=>s.boxes.every(x=>holes.includes(x)),
 loss:s=>s.boxes.some(x=>!holes.includes(x)&&[1,-1].some(d=>near(x,d)<0||walls.includes(x+d))&&[4,-4].some(d=>near(x,d)<0||walls.includes(x+d))),
 paint:s=>[...walls.map(k=>[k,'rock']),...holes.map(k=>[k,'pit']),...s.boxes.map((k,j)=>[k,holes.includes(k)?'cartDone':'cart',0,j]),[s.p,'pawn6']],
 info:s=>['未填 '+s.boxes.filter(x=>!holes.includes(x)).length,'Pits '+s.boxes.filter(x=>!holes.includes(x)).length]}
}
levels.push(carts(1,[12,18,3],[2],[5]))
levels.push(carts(12,[18,19,1],[7,4],[10,5]))
levels.push(carts(18,[19,0,15],[11,16],[14,5]))
levels.push(carts(0,[4,18,19],[7,8],[9,5]))
levels.push(carts(17,[8,16,12],[9,18,15],[6,5,13]))
export function mercy(p,g,walls,post,debt=-1){
 function step(s,k){
  let x=near(s.g,s.p-k)
  if(x<0||walls.includes(x))x=s.g
  return {p:k,g:x,debt:x===s.debt?-1:s.debt}
 }
 return {start:{p,g,debt},rule:debt>=0?['曹操走，关羽反走，受阻停步。绿先取金环再归玉，红到旗。','Move red. Green mirrors unless blocked. Green takes the ring, then jade. Red to flag.']:['点红衣曹操的邻格，关羽反向走，受阻停步。红至旗，绿至玉。','Step with red Cao. Green Guan mirrors him unless blocked. Red to flag, green to jade.'],
 legal:s=>walk(s.p).filter(k=>!walls.includes(k)&&k!==s.g&&step(s,k).g!==k),
 play:step,win:s=>s.p===17&&s.g===post&&s.debt<0,
 paint:s=>[...(s.debt<0?[]:[[debt,'ring']]),[17,'flag'],[post,'seal'],...walls.map(k=>[k,'rock']),[s.g,'pawn1'],[s.p,'pawn0']],
 info:s=>s.debt>=0?['旧恩未报','Old debt']:s.g===post?['关羽已让路','Path clear']:['关羽挡关','Gate held']}
}
levels.push(mercy(0,18,[19,12,1],3))
levels.push(mercy(1,18,[9,13,2,3],0))
levels.push(mercy(2,18,[16,9,12,19,11],15))
levels.push(mercy(3,18,[7,4,10],8,11))
levels.push(mercy(1,18,[14,12,6],16,5))

// Loose timbers can be shoved into a current to make an otherwise impossible landing.
export function boom(p,goal,rescue,flow,rocks,logs){
 function transit(s,k){
  const j=s.logs.indexOf(k),to=near(k,k-s.p)
  if(j>=0&&(to<0||rocks.includes(to)||s.logs.includes(to)))return null
  let logs=j<0?s.logs:s.logs.with(j,to)
  const d=near(k,flow[k>>2])
  const land=d<0||rocks.includes(d)||logs.includes(d)?k:d
  return land===s.p&&j<0?null:{p:land,rescue:s.rescue.filter(x=>x!==land),logs}
 }
 const base=river(p,goal,rescue,flow,rocks)
 return {...base,start:{...base.start,logs},
  rule:['点邻格推浮木挡水，再借漂移取环。集齐到旗。','Step to push logs. Block the current, land on every ring, then reach the flag.'],
  legal:s=>walk(s.p).filter(k=>!rocks.includes(k)&&transit(s,k)),play:transit,
  paint:s=>base.paint(s).concat(s.logs.map((x,i)=>[x,'timber',0,i]))}
}
// The next unit takes command after a rescue. Both must reach their own posts.
export function relay(p,g,goal,post,men){
 return {start:{p,g,men,turn:0},
  rule:['亮圈领队，跳过一人救他并换将。红到旗、绿到玉，救齐后每步换将。','The halo moves. Leap to rescue and pass command. Deliver red to the flag and green to jade. Alternate after all rescues.'],
  legal(s){
   const a=s.turn?s.g:s.p,b=s.turn?s.p:s.g
   return walk(a).map(k=>s.men.includes(k)?near(k,k-a):k).filter(k=>k>=0&&k!==b&&!s.men.includes(k))
  },
  play(s,k){
   const a=s.turn?s.g:s.p,leap=!walk(a).includes(k)
   const men=leap?s.men.filter(x=>x!==(k+a)/2):s.men
   return {...s,[s.turn?'g':'p']:k,men,turn:leap||!men.length?1-s.turn:s.turn}
  },
  win:s=>!s.men.length&&s.p===goal&&s.g===post,
  paint:s=>[[goal,'flag'],[post,'seal'],...s.men.map(x=>[x,'pawn6',0,x]),[s.turn?s.g:s.p,'active'],[s.p,'pawn0'],[s.g,'pawn1']],
  info:s=>[(s.turn?'关羽':'曹操')+'　待救 '+s.men.length,(s.turn?'Guan':'Cao')+' / '+s.men.length]}
}
export function waves(p,first,second,barrage){
 const base=defence(p,3,first),reserve=defence(p,3,second).start.r
 return {...base,start:{...base.start,wave:1},
  rule:barrage?['两波追兵。底行换位，射同列最近者。倒数一时射穿全列。','Two waves. Move on the back row. Shoot nearest in file. On beat 1, pierce the whole file.']:['两波追兵。底行换位，点同列最近者放箭。重甲要两箭。','Two waves. Move on the back row. Shoot nearest in file. Heavy armour takes two hits.'],
  play(s,k){
   let next=base.play(s,k)
   if(barrage&&s.t===2&&k<16)next.r=next.r.map(([x,h,i])=>[x,h-Number(x%4===k%4&&x!==k+4),i]).filter(a=>a[1])
   if(!next.r.length&&s.wave===1)return {p:next.p,t:0,r:reserve,wave:2}
   return {...next,wave:s.wave}
  },
  info:s=>['第'+s.wave+'波　敌进 '+(3-s.t),'Wave '+s.wave+' / in '+(3-s.t)]}
}
// A lantern bearer can only reach neighbouring switches. Re-entering flips them again.
export function torch(p,lit,diagonal){
 const base=lamps([],3,diagonal),start={p,fire:lit.reduce((m,k)=>m|(1<<k),0)}
 return {start,rule:diagonal?['走到邻灯，切换它和斜邻。熄灭全寨。','Step to a neighbour and flip it and its diagonal neighbours. Douse the camp.']:['走到邻灯，切换它和上下左右。熄灭全寨。','Step to a neighbour and flip it and its direct neighbours. Douse the camp.'],
  legal:s=>walk(s.p).filter(k=>k%4!==3),play:(s,k)=>({p:k,fire:base.play(s.fire,k)}),
  win:s=>s.fire===0,paint:s=>base.paint(s.fire).concat([[s.p,'active']]),info:s=>base.info(s.fire),
  solve(s){
   // Compact visited states; the player may be in any of 15 cells.
   const queue=[s],parent=[-1],seen=new Set([s.fire*20+s.p])
   for(let i=0;i<queue.length;i++){
    if(!queue[i].fire){let path=[];for(;i>0;i=parent[i])path.push(queue[i].p);return path.reverse()}
    for(let k of this.legal(queue[i])){
     let v=this.play(queue[i],k),code=v.fire*20+k
     if(seen.has(code))continue
     seen.add(code);parent.push(i);queue.push(v)
    }
   }
   return null
  }}
}

levels[4]=boom(3,18,[10,6,7],[0,1,-1,1,0],[4,15,12],[14,2,11])
levels[8]=waves(18,[[10],[7,2],[6],[0,2],[1]],[[8,2],[4],[1,2],[3]],false)
levels[9]=waves(17,[[9,2],[6,2],[0],[2],[3,2]],[[8,2],[4,2],[0,2],[6,2],[2],[3,2]],true)
levels[13]=relay(5,7,18,3,[13,17,14,4])
levels[14]=relay(0,4,19,11,[12,15,6,13,10,9])
levels[33]=torch(8,[0,6,9,12,18],false)
levels[34]=torch(13,[0,2,14,16],true)


// The last ferry. Row arrows reverse every beat, including when the boat holds.
function tide(p,goal,rescue,rocks){
 const phases=[1,-1].map(d=>river(p,goal,rescue,[0,d,-d,d,0],rocks))
 return {start:{p,rescue,t:0},goal,
  rule:['每步水流反向。点船停一拍，或划到邻格随水漂。救齐再到旗。','Current reverses each beat. Tap boat to wait or step and drift. Rescue all, then flag.'],
  legal:s=>[s.p,...phases[s.t].legal(s)],
  play:(s,k)=>({...(k===s.p?s:phases[s.t].play(s,k)),t:1-s.t}),
  win:phases[0].win,paint:s=>phases[s.t].paint(s),info:phases[0].info}
}
// A loaded crossbow hits an entire file. Only redeployment reloads it.
function siegeBow(p,first,second){
 const base=waves(p,first,second,false),reserve=defence(p,3,second).start.r
 return {...base,start:{...base.start,loaded:false},
  rule:['换位蓄力。下一箭贯穿同列，原地再射只伤最近一骑。守两波。','Move to load a piercing shot. Repeat shots hit the nearest only. Hold two waves.'],
  play(s,k){
   let t=(s.t+1)%3
   let r=s.r.map(([x,h,i])=>[x+(t?0:4),h-Number(x===k||k<16&&s.loaded&&x%4===k%4),i]).filter(a=>a[1])
   if(!r.length&&s.wave===1)return {p:s.p,t:0,wave:2,r:reserve,loaded:false}
   return {p:k>=16?k:s.p,t,r,wave:s.wave,loaded:k>=16}
  },
  info:s=>[(s.loaded?'贯穿':'单射')+' '+s.wave+'波 · '+(3-s.t),(s.loaded?'Pierce':'Single')+' '+s.wave+' / '+(3-s.t)]}
}
// The rear guard follows into the square you leave; a wait holds both still.
function escort(p,g,goal,wall,starts,keys){
 const base=stealth(p,goal,wall,starts,keys)
 const loss=s=>base.loss(s)||base.loss({...s,p:s.g})
 return {...base,start:{...base.start,g},
  rule:['绿将跟入红将原位。点红将等候。两人都要避红叉，红取印到旗。','Green follows red. Tap red to wait. Both dodge crosses. Red takes seals to flag.'],
  legal:s=>base.legal(s).filter(k=>k!==s.g),
  play:(s,k)=>({...base.play(s,k),g:k===s.p?s.g:s.p}),
  win:s=>base.win(s)&&!loss(s),loss,
  paint:s=>base.paint(s).map(a=>a[1]==='pawn3'?[a[0],'pawn0']:a).concat([[s.g,'pawn1']])}
}
// One crank turns both jade joints by a quarter turn.
function twinSpan(seed){
 const base=bridge(1,18,[1,5,4,8,9,10,6,7,11,15,14,18],[2,13],seed)
 const linked=[5,7]
 const turn=s=>linked.reduce(base.play,s)
 return {...base,
  solve(s,allowTurn=true){
   let best=null
   for(let i=0;i<(allowTurn?4:1);i++,s=turn(s)){
    let rest=base.solve(s,linked)
    if(rest&&(!best||rest.length+i<best.length))best=Array(i).fill(linked[0]).concat(rest)
   }
   return best
  },
  rule:['从上方金钉接到下方金钉。转一处绿圈，两处同时顺转。','Connect the pins. Turning either green joint rotates both clockwise.'],
  paint:s=>base.paint(s).concat(linked.map(k=>[k,'active'])),
  play:(s,k)=>linked.includes(k)?linked.reduce(base.play,s):base.play(s,k)}
}
// Switch skaters after every slide. They can act as each other's brakes.
function skaters(p,g,wall,grain,goal,post){
 return {start:{p,g,grain,turn:0},
  rule:['亮圈轮流滑。借另一人刹停，停稳收粮。红到旗，绿到玉。','Slide the halo. Take turns. Brake against each other. Stop on sacks. Red to flag, green to jade.'],
  legal(s){
   const pos=s.turn?s.g:s.p,stop=s.turn?s.p:s.g
   return cross.map(d=>{
    let k=pos,x
    while((x=near(k,d))>=0&&!wall.includes(x)&&x!==stop)k=x
    return k
   }).filter(k=>k!==pos)
  },
  play:(s,k)=>({...s,[s.turn?'g':'p']:k,grain:s.grain.filter(x=>x!==k),turn:1-s.turn}),
  win:s=>!s.grain.length&&s.p===goal&&s.g===post,
  paint:s=>[[goal,'flag'],[post,'seal'],...wall.map(k=>[k,'rock']),...s.grain.map(k=>[k,'sack']),[s.p,'pawn0'],[s.g,'pawn1'],[s.turn?s.g:s.p,'active']],
  info:s=>[(s.turn?'关羽':'曹操')+'　余粮 '+s.grain.length,(s.turn?'Guan':'Cao')+' / '+s.grain.length]}
}



levels[52-5]=siegeBow(17,[[9,2],[5,2],[1,2],[7],[3,2],[2]],[[8,2],[4,2],[0,2],[6,2],[2],[3,2]])
levels[54-5]=escort(1,0,18,[10,5,15],[[1,3,1],[2,3,1],[3,1,1]],[7,14,4,12])
levels[55-5]=twinSpan(0)
levels[56-5]=skaters(0,3,[15,2,8],[12,6,13,14],17,18)

// Urgent rescues. A recovered guard can row for another stretch.
// The timer stops when the last swimmer is aboard. It never limits the return.
function lifeline(base,n,reverse=null){
 const engine=s=>reverse&&s.rescue.length%2?reverse:base
 return {...base,start:{...base.start,air:n},breath:n,
  rule:reverse?['每救一人水流掉头，续满气。气尽前漂上环，救齐再到旗。','Each rescue reverses flow and restores air. Land on rings before air runs out. Then flag.']:
   base.start.t!=null?['步步反潮。点船等潮也耗气。落环回满气，救齐再到旗。','Tide flips every turn. Tap boat to wait. Land on rings to refill air. Save all, then flag.']:
   base.start.logs?['推浮木挡流，落环回满气。别让人沉没，救齐再到旗。','Push logs to block flow. Land on rings before air runs out. Each rescue refills air. Then flag.']:
   ['划一格再随水漂。气尽前停上金环，救一人回满气。救齐再到旗。','Step and drift. Land on a ring before air expires. Each rescue refills air. Save all, then flag.'],
  info:s=>s.rescue.length?['待救 '+s.rescue.length+'　气息 '+s.air,'Left '+s.rescue.length+' · Air '+s.air]:['已救齐 · 到旗','To flag'],
  legal:s=>engine(s).legal(s),
  paint:s=>engine(s).paint(s),
  play(s,k){
   let next=engine(s).play(s,k)
   return {...next,air:next.rescue.length===0||next.rescue.length<s.rescue.length?n:s.air-1}
  },loss:s=>s.air<=0}
}
// Old stepping stones give way behind the jumper, cutting off approaches.
function rubble(base,weak){
 return {...base,start:{...base.start,sunk:0},weak,
  rule:['离开裂石，它就沉没。隔人跳救，或走一格。救齐后落旗。','Cracked stones sink as you leave. Walk or leap over a guard to rescue. Save all, then flag.'],
  legal:s=>base.legal(s).filter(k=>!(s.sunk&1<<k)),
  play:(s,k)=>({...base.play(s,k),sunk:s.sunk|(weak.includes(s.p)?1<<s.p:0)}),
  paint:s=>base.paint(s).concat(weak.map(k=>[k,s.sunk&1<<k?'pit':'crack']))}
}
// A long slide may cross thin ice safely. Resting there destroys its support.
function frost(base,weak){
 return {...base,start:{...base.start,tracks:0,drowned:false},weak,
  rule:['滑到尽头收粮。裂冰只能停一次，可滑过。集齐到旗。','Slide to a stop on sacks. Stop on each cracked tile only once. Crossing is safe. Then flag.'],
  play:(s,k)=>({...base.play(s,k),tracks:s.tracks|(weak.includes(k)?1<<k:0),drowned:!!(s.tracks&1<<k)}),
  loss:s=>s.drowned,win:s=>!s.drowned&&base.win(s),
  paint:s=>base.paint(s).concat(weak.map(k=>[k,s.tracks&1<<k?'thin':'crack']))}
}
// Guan's patience is spent only on a blocked mirror move, never on a step.
function honour(base,n){
 return {...base,start:{...base.start,favour:n},grace:n,
  rule:base.start.debt>=0?['红走绿反，绿受阻扣一情分，不可透支。绿取环归玉，红到旗。','Green mirrors red. Each blocked reply costs one favour. Green takes ring then jade. Red to flag.']:
   ['红走绿反，绿受阻扣一情分，不可透支。红到旗，绿到玉。','Green mirrors red. Each blocked reply costs one favour. Red to flag, green to jade.'],
  info:s=>['情分 '+s.favour+(s.debt>=0?' · 欠恩':''),'Favour '+s.favour+(s.debt>=0?' · Debt':'')],
  play(s,k){let v=base.play(s,k);return {...v,favour:s.favour-Number(s.g===v.g)}},
  loss:s=>s.favour<0,win:s=>s.favour>=0&&base.win(s)}
}

levels[1]=lifeline(levels[1],4)
levels[2]=lifeline(river(14,2,[17,12,18],[0,1,-1,1,0],[4,7,13]),4,river(14,2,[17,12,18],[0,-1,1,-1,0],[4,7,13]))
levels[3]=lifeline(boom(19,16,[6,17,11],[0,-1,1,-1,0],[5,13,4,7],[1,9]),6)
levels[51-5]=lifeline(tide(19,8,[0,11,17,9,3,14],[7,1,5,16]),5)
levels[11]=rubble(rescue(16,0,[17,9,6,4]),[5,7,10])
levels[12]=rubble(rescue(14,3,[11,6,8,5,2]),[7,12,16])
levels[26]=frost(ice(14,10,[6,1,12,17],[0,19]),[4,7,3,8,18])
levels[27]=frost(ice(7,14,[17,11,4,10],[19,12,0]),[18,16,1,3,2])
for(let [id,n] of [[45,3],[46,5],[48,8]])levels[id-5]=honour(levels[id-5],n)
