// 玄岩岭:同一条道,每趟换一个目标。0 点亮岩拱;1 接流星;2 抢在灯灭前;3 和影子抢灯。之后 1、2、3 轮着来。
// 只用原有的岩拱、灯、流星和影子;不改滑行规则,也不加减时间
import {timeAt} from './splits-m26.mjs'
import {random} from './physics-m26.mjs'
export const turnOf=n=>n<4?n:1+(n-1)%3
export const LATE=5.5
// 熄灯时刻:正常滑刚好赶得上,摔一跤会丢掉最后一两道
const dies=(d,fly)=>fly?1.6+d/50:2.1+d/39.5
export function turnSetup(p,mode,ghost){
 let m=p.m,marks=m.sight.marks,t={mode,n:0,all:marks.length,marks:marks.map(d=>({d,state:0})),stars:[]}
 if(mode===3&&!ghost)mode=t.mode=1
 if(mode===1){
  // 落点在两道门之间,偏到弯外一侧;第五颗是大火球
  let rnd=random(91+m.i),g=m.gates
  for(let k=0;k<g.length-2;k+=k<8?1:2){
   if(k===7)continue
   let a=g[k],b=g[k+1],f=.5,d=a.d+(b.d-a.d)*f,side=k%2?1:-1,big=k===6
   if(m.ramps?.some(r=>d>r.d-22&&d<r.d+66))continue
   t.stars.push({d,x:(a.x+b.x)/2+(big?0:side*(3.4+rnd()*2.4)),big,side,got:0,at:0})
  }
  t.all=t.stars.length
 }
 if(mode===2)for(let a of t.marks)a.dies=dies(a.d,p.fly)
 if(mode===3){t.ghost=ghost;t.lead=true;for(let a of t.marks)a.dies=timeAt(ghost,a.d)??1e9}
 t.best=0;p.turn=t
}
// 每个物理步跑一次;返回这一步发生的事
export function turnStep(p){
 let t=p.turn,say='';if(!t)return ''
 for(let s of t.stars){
  if(!s.at&&s.d-p.d<p.v*2.1){s.at=p.t;if(s.big)say='fireball'}
  if(!s.got&&p.d>=s.d){
   if(Math.abs(p.x-s.x)<(s.big?6.5:4.2)+(p.fly?4:0)&&(p.fly||p.h<4)){s.got=p.t;t.n++;p.got+=s.big?20:6;if(p.race)p.score+=s.big?200:60;say=s.big?'bigstar':'star'}else s.got=-1
  }
 }
 if(t.mode===3)t.lead=(timeAt(t.ghost,p.d)??1e9)>=p.t   // 此刻谁在前:前面那道拱先亮谁的颜色
 for(let [k,a] of t.marks.entries()){
  if(t.mode<2||a.state)continue
  let here=p.d>=a.d
  if(t.mode===2){
   if(here){a.state=1;a.left=a.dies-p.t;t.n++;t.last=a;say='beat'}
   else if(p.t>a.dies){a.state=2;t.last=a;say='dark'}
   else if(!t.warned&&k>2&&a.d-p.d<150&&a.dies-p.t<LATE){t.warned=1;say='hurry'}
  }else if(here||p.t>=a.dies){a.state=here&&p.t<a.dies?1:2;a.left=a.dies-p.t;t.last=a;if(a.state===1)t.n++;say=a.state===1?'first':'second'}
 }
 if(t.mode===0)t.n=p.seen
 return say
}
