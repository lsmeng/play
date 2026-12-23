// Generate a unique piece type per tile from a full walk. Other connected
// solutions are legal. Orientations follow the compass N E S W.
const steps=[-4,1,4,-1]
function go(i,d){
 if((d===1&&i%4===3)||(d===3&&i%4===0))return -1
 const n=i+steps[d]
 return n<0||n>=16?-1:n
}
export const ends=(type,rot)=>[rot,(rot+type)%4]
export function network(r){
 const path=[0]
 function visit(){
  let i=path.at(-1)
  if(path.length===16)return i%4===3
  const a=[0,1,2,3].map(d=>[go(i,d),r()]).sort((a,b)=>a[1]-b[1])
  for(const [n] of a){
   if(n<0||path.includes(n))continue
   path.push(n);if(visit())return true;path.pop()
  }
  return false
 }
 visit()
 const out=path.at(-1),type=[],rot=[]
 for(let [j,i] of path.entries()){
  const from=j?steps.indexOf(path[j-1]-i):3,to=j===15?1:steps.indexOf(path[j+1]-i)
  type[i]=Math.abs(from-to)===2?2:1;rot[i]=r()*4|0
 }
 return {out,type,rot}
}
export function flow(a){
 const live=[]
 let i=0,d=3
 while(i>=0&&!live.includes(i)){
  const dirs=ends(a.type[i],a.rot[i])
  if(!dirs.includes(d))break
  live.push(i)
  const out=dirs[0]===d?dirs[1]:dirs[0]
  if(i===a.out&&out===1)return {live,done:live.length===16}
  i=go(i,out);d=(out+2)%4
 }
 return {live,done:false}
}
