export const mod=(a,b=12)=>(a%b+b)%b
export const blocks=[[0,3,2,0],[1,5,2,0],[5,4,2,1],[3,5,2,0],[3,1,3,0],[1,4,2,0],[0,0,3,0],[0,4,2,1],[2,1,3,1],[1,1,2,1],[5,2,2,1]]
export function bounds(v,i){
 let [x,y,l,d]=blocks[i], f=d?x:y, lo=0,hi=6-l
 blocks.forEach(([a,b,n,e],j)=>{
  if(j===i)return
  for(let k=0;k<n;k++){
   let r=e?a:v[j]+k,t=e?v[j]+k:b
   if((d?r:t)!==f)continue
   let q=d?t:r
   if(q<v[i])lo=Math.max(lo,q+1)
   else hi=Math.min(hi,q-l)
  }
 })
 return [lo,hi]
}
export const mirrors=[[-2,-1],[-2,1],[0,1],[0,-1],[2,-1],[2,2]]
export function trace(v){
 let x=-3,y=-1,dx=1,dy=0,line=[[x,y]],hits=[]
 for(let j=0;j<80;j++){
  x+=dx;y+=dy
  if(Math.max(Math.abs(x),Math.abs(y))>=3){line.push([x,y]);break}
  let i=mirrors.findIndex(([a,b])=>x===a&&y===b)
  if(i>=0){line.push([x,y]);hits.push(i);let k=v[i]?-1:1;[dx,dy]=[dy*k,dx*k]}
 }
 return {line,hits,ok:x===3&&y===2&&hits.length===6}
}
export const poles=[1,3,5,7,9,11]
export const force=v=>v.reduce((n,b,i)=>n+poles[i]*(2*b-1),0)
export const tunes=[[0,2,1],[3,2,0,4],[1,3,4,2,0]]
export const gear=[[1,-1,0],[0,1,-1],[2,0,1]]
// cube local path - face normal, points in face coordinates
export const faces=[
 [[0,1,0],[1,0,0],[0,0,-1]], // top
 [[-1,0,0],[0,0,1],[0,1,0]], // left
 [[0,-1,0],[1,0,0],[0,0,1]], // bottom
 [[0,0,-1],[-1,0,0],[0,1,0]], // back
 [[1,0,0],[0,0,-1],[0,1,0]], // right
 [[0,0,1],[1,0,0],[0,1,0]]
]
export function fresh(i){
 return {i,v:[[9,2,7],[8,0,0],blocks.map(([x,y,l,d])=>d?y:x),[1,1,0,1,1,1],[1,1,1,1,0,1],[0,0],[1,10,1],[0,0,0,0],[0,1,0,0,0,1,1,0,0]][i],face:0,dead:null,won:false,moves:0,sel:-1}
}
export function solved({i,v,face}){
 return [()=>v.every(n=>!n),()=>v[0]===4&&v[1]===4,()=>v[0]===4,()=>trace(v).ok,()=>!force(v),()=>v[0]===tunes.length,()=>v.every(n=>!n),()=>false,()=>v.every(Boolean)][i]()
}
export function act(s,id,n=1){
 if(s.won)return false
 let {i,v}=s
 switch(i){
 case 0:
  v[id]=mod(v[id]+n)
  if(id<2)v[id+1]=mod(v[id+1]-n)
  break
 case 1:{
  let a=s.sel
  if(a<0){if(!v[id])return false;s.sel=id;return 'select'}
  s.sel=-1
  if(a===id)return 'select'
  let w=Math.min(v[a],[8,5,3][id]-v[id])
  if(!w)return false
  v[a]-=w;v[id]+=w;break
 }
 case 2:{
  let [a,b]=bounds(v,id),x=Math.max(a,Math.min(b,v[id]+n))
  if(x===v[id])return false
  v[id]=x;break
 }
 case 3:case 4:v[id]^=1;break
 case 5:
  if(tunes[v[0]][v[1]]!==id){v[1]=0;s.moves++;return 'mistake'}
  if(++v[1]===tunes[v[0]].length){v[0]++;v[1]=0}
  break
 case 6:v.forEach((x,j)=>v[j]=mod(x+gear[id][j]*n));break
 case 8:press(v,id);break

 }
 s.moves++
 s.won=solved(s)
 return s.won?'win':'move'
}
export function woodPath(v){
 let q=[[v,[]]],seen=new Set([v.join('')])
 for(let k=0;k<q.length;k++){
  let [a,p]=q[k]
  if(a[0]===4)return p
  for(let i=0;i<a.length;i++){
   let [lo,hi]=bounds(a,i)
   for(let x=lo;x<=hi;x++){
    let b=a.slice();b[i]=x
    if(seen.has(b.join('')))continue
    seen.add(b.join(''));q.push([b,p.concat([[i,x-a[i]]])])
   }
  }
 }
}
// Brass plungers toggle their own jade aperture plus orthogonal neighbours.
export function press(v,id){
 let row=Math.floor(id/3),col=id%3
 for(let j=0;j<9;j++)if(Math.abs(Math.floor(j/3)-row)+Math.abs(j%3-col)<=1)v[j]^=1
}
export function seals(v){
 for(let bits=1;bits<512;bits++){
  let b=v.slice(),list=[]
  for(let j=0;j<9;j++)if(bits>>j&1){press(b,j);list.push(j)}
  if(b.every(Boolean))return list
 }
 return []
}
