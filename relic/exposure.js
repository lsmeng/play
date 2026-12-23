// Quarter turns of the witness cage. Lamp rays travel straight down the Z axis.
export const axes=[[0,1,2],[2,1,0],[0,2,1]]
export function quarter([x,y,z],j){return [[-z,y,x],[z,y,-x],[x,z,-y],[x,-z,y],[-y,x,z],[y,-x,z]][j]}
export const turn=(v,j)=>v.map(a=>quarter(a,j))
export function cast(v){
 let a=Array(25).fill(0)
 for(let [x,y,z] of v)a[(2-y)*5+x+2]++
 return a
}
export const match=(s,v=s.v)=>cast(v).every((x,j)=>s.film[j]===x)
export function solve(s){
 let seen=new Set(),q=[[s.v,[]]]
 for(let [v,p] of q){
  if(match(s,v))return p
  let id=v.flat().join()
  if(seen.has(id))continue
  seen.add(id)
  for(let j=0;j<6;j++)q.push([turn(v,j),p.concat([[j]])])
 }
}
export function initialise(s,r,k){
 let v=[[0,0,0]]
 while(v.length<9+(s.i-20)+k*3){
  let p=v[Math.floor(r()*v.length)].slice();p[Math.floor(r()*3)]+=r()>.5?1:-1
  if(p.every(n=>Math.abs(n)<=2)&&!v.some(x=>String(p)===String(x)))v.push(p)
 }
 s.v=v;s.orient=[[1,0,0],[0,1,0],[0,0,1]]
 for(let attempt=0;attempt<60;attempt++){
  let a=v
  for(let j=0;j<6+k%2;j++)a=turn(a,Math.floor(r()*6))
  s.film=cast(a)
  if(solve(s).length>=2+k%2)return
 }
 s.film=cast(turn(v,1))
}
export const exposure={
 init:initialise,path:solve,
 move(s,j){s.v=turn(s.v,j);s.orient=turn(s.orient,j);return match(s)?'win':'move'},
 status:(s,L)=>L('吻合 |Aligned ')+cast(s.v).filter((x,j)=>x===s.film[j]&&x).length+' / '+s.film.filter(Boolean).length,
 name:(s,j,L)=>L(['左转|Left','右转|Right','上翻|Up','下翻|Down','逆转|CCW','顺转|CW'][j])
}
