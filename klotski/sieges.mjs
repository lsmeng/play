import {moves,key,apply} from './rules.mjs'
import book from './book.mjs'
export const chapterOf=i=>i>=50?i-50:Math.floor(i/5)
export const campaign=Array.from({length:10},(_,c)=>[0,1,2,3,4,5].map(j=>j<5?5*c+j:50+c)).flat()
export const orders=[
 ['火线','Burning pier','兵踩金环再出关。直线可连走两格，火尽则败。','Send a guard to the ring. Double slides allowed. Beat the fire.'],
 ['借潮','High tide','兵进箭头行，右侧空则漂一格。必须漂上双环。','Guards drift right if free on the arrow row. Drift onto both rings.'],
 ['合围','Encircled','合围前出关。兵每踩一处新金环，弩手争取八步。','Escape before time runs out. Each new ring reached by a guard buys 8 moves.'],
 ['跳滩','Leapfrog','兵横竖越过相邻小兵。必须跳上双环，走到不算。','Leap a guard over another guard. Both rings require a leap.'],
 ['避哨','Watch fires','兵踩金环。小兵不可落在红叉，每步巡灯右移。','Reach the ring with a guard. Guards cannot land on crosses, which move right every turn.'],
 ['架桥','Spanning','兵踏金环，关羽左端持续压住玉印，松手断桥。','Guard to gold. Keep the left end of Guan on jade or the bridge falls.'],
 ['凿冰','Glissade','小兵顺直线滑到头才停，停在双环上破冰。','Guards slide until blocked. Stop on both rings before leaving.'],
 ['孤灯','Last light','兵踩环熄灯，再踩会复燃。两灯全灭才可出关。','Guard landings toggle lamps. Extinguish both and keep them out.'],
 ['卸甲','Change guard','竖将与上下小兵换防。兵必须靠换防落到双环。','Slide a vertical general into a guard above or below. Swap guards onto both rings.'],
 ['横刀','An old debt','兵避红叉先取环，再让关羽左端触玉印。每步红叉右移。','Guard to gold first. Then left of Guan to jade. Guards avoid the cross which shifts right each turn.']
]
export function sentries(c,t){return c===4?[4+t%4,12+(t+2)%4]:c===9?[8+t%4]:[]}
function exits(p,c,t){
 const r=c===8?1:c===0?3:0,patrol=sentries(c,t),vacant=moves(p,r)
 if(c===3)for(let [i,k] of p.entries())if(i>=6)for(let j of [-4,4,-1,1]){
  const to=k+j*2
  if(p.slice(6).includes(k+j)&&to>=0&&to<20&&(Math.abs(j)===4||(k>>2)===(to>>2))&&
  p.every((v,x)=>x===i||!(([51,3,17,17,17,17,1,1,1,1][x]<<v)&(1<<to))))vacant.push([i,to])
 }
 if(c===6)return moves(p,3).filter(([i,k],_,a)=>{
  let d=k-p[i]
  if(i<6)return Math.abs(d)===1||Math.abs(d)===4
  return !a.some(([j,b])=>j===i&&b-p[i]===d*2)
 })
 return vacant.filter(([i,k])=>i<6||!patrol.includes(k))
}
function after(p,c,m,mask,points){
 let b=apply(p,m),i=m[0]
 if(c===1&&i>=6&&(b[i]>>2)===2&&b[i]%4<3&&moves(b).some(([j,x])=>j===i&&x===b[i]+1))b[i]++
 for(let [j,x] of points.entries()){
  let u=m[2]??i
  if((c===5||c===9)&&j===0){
   if(c===5)mask=b[1]===x?mask|1:mask&~1
   else if(u===1&&b[1]===x&&(mask&2))mask|=1
  }else if(u>=6&&b[u]===x){
   if(c===1&&b[i]===m[1]||c===3&&![2,8].includes(Math.abs(p[i]-b[i]))||c===8&&m.length!==4)continue
   if(c===7)mask^=1<<j
   else mask|=1<<j
  }
 }
 return [b,mask]
}
function deadline(mask){return 19+8*((mask&1)+(mask>>1))}
export function pathFrom(p,c,points,mask=0,t=0,cap=Infinity){
 let q=[[p,mask,-1,null,t]],seen=new Set(),goal=(1<<points.length)-1
 for(let n=0;n<q.length&&n<cap;n++){
  let [a,f,prev,via,time]=q[n]
  if(a[0]===13&&f===goal){
   let sol=[]
   while(n>0){sol.push(q[n][3]);n=q[n][2]}
   return sol.reverse()
  }
  if(c===2&&time>=deadline(f))continue
  for(let m of exits(a,c,time)){
   let [b,y]=after(a,c,m,f,points),state=key(b)*16+y*4+((c===4||c===9)?(time+1)%4:0)
   if(seen.has(state))continue
   seen.add(state);q.push([b,y,n,m,time+1])
  }
 }
 return null
}
export const setups=[
 [9,[6],18],[31,[10,9],30],[19,[1,7],25],[26,[19,11],31],[36,[7],38],
 [37,[8,5],36],[42,[11,9],33],[23,[9,12],31],[44,[2,7],30],[43,[9,8],44]
]
export function siege(c){
 let [id,points,n]=setups[c]
 return {story:c+50,p:book[id].p,points,n}
}
export class Siege{
 constructor({story,p,points,n,history=[],helped=false}){
  this.story=story;this.c=story-50;this.points=points;this.n=n
  this.init=this.p=p;this.helped=helped;this.id=-1;this.r=0;this.mask=0;this.history=[]
  this.limit=this.c===0||this.c===2
  for(let m of history)if(!this.go(m))throw Error('illegal siege move')
 }
 get budget(){return !this.limit?Infinity:this.c===2?deadline(this.mask):this.n+6}
 get jade(){return this.c===5||this.c===9}
 get complete(){return this.mask+1===1<<this.points.length}
 get rings(){
  const start=+this.jade
  return [this.points.slice(start).filter((k,i)=>this.mask&(1<<(i+start))).length,this.points.length-start]
 }
 preview(m){return after(this.p,this.c,m,this.mask,this.points)}
 get count(){return this.history.length}
 get result(){return this.p[0]===13&&this.complete?'win':this.count>=this.budget?'lose':''}
 get legal(){return this.result?[]:exits(this.p,this.c,this.count)}
 go(m){
  if(!this.legal.some(a=>''+a===''+m))return false
  ;[this.p,this.mask]=this.preview(m)
  this.history.push(m);return true
 }
 undo(){this.history.pop();Object.assign(this,new Siege(this.data()))}
 path(){return pathFrom(this.p,this.c,this.points,this.mask,this.count)}
 hint(){let path=this.path();return path&&(this.c===2||path.length+this.count<=this.budget)?path[0]:null}
 data(){return {p:this.init,story:this.story,points:this.points,n:this.n,history:this.history.slice(),helped:this.helped}}
}
