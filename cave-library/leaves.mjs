// Four restoration techniques. Coordinate space is the rubbing, not the nave.
import {rand,clamp} from './logic.mjs'
export const arts=['数墨|Count ink','覆灯|Cover','一笔|One stroke','错简|Slips']
export const rules=[
 '数字是每行每列连续墨格的段长。各段之间至少一格空。点格循环墨、留白、空。|Numbers give consecutive runs. Separate runs with blanks. Tap for ink, cross or empty.',
 '放灯照满空地，光走直线，石块挡光，灯不能互照。带数字的石块规定紧邻上下左右的灯数。|Light every open cell. Walls block rays. Lights cannot see each other. Numbers count lights touching wall edges.',
 '从朱印出发，不重走，填满所有空地。按序通过数字，最后停在青印。点上一步可退。|Start at red. Visit every space once, crossing numbers in order. End on jade. Tap the previous step to backtrack.',
 '把错位的画片拼回原图。点选一块画片，再点下方方向标循环移动整行或整列。无法旋转单块。|Recover the picture. Pick a tile, then select an arrow below to slide its row or column. No single-piece turns.'
]
export const extraRules=['列数的是连续白格，行仍数墨格。|Column clues count gaps. Row clues count ink.','光只沿对角线传播。石块的数字仍数上下左右。|Light travels diagonally only. Wall counts still use edges.','像马走日，横二竖一或横一竖二，可越过空洞。|Knight jumps only. Move two across and one up or down, or vice versa. Jump over holes.','移动一行，下一行会反向移动。列也一样，末行列与首行列相邻。|The next row or column shifts in reverse. Edges wrap.']
export const techniques=[0,1,2,3,1,0,2,3,1,3,2,0]
const around=(s,k)=>[k-1,k+1,k-s.w,k+s.w].filter(i=>valid(s,k,i))
export const valid=(s,k,i)=>i>=0&&i<s.w*s.h&&Math.abs(k%s.w-i%s.w)+Math.abs(Math.floor(k/s.w)-Math.floor(i/s.w))===1
export function runs(a){return a.map(x=>+(x===1)).join('').split('0').filter(Boolean).map(v=>v.length).join(' ')||'0'}
export function clues(s,a){
 return Array.from({length:s.h+s.w},(_,i)=>runs(i<s.h?a.slice(i*s.w,(i+1)*s.w):a.filter((_,k)=>k%s.w===i-s.h).map(q=>s.n>=4?+(q!==1):q)))}
function ray(s,i){
 let seen=[]
 if(s.n>=4){
 for(let dx of [-1,1])for(let dy of [-1,1]){
 let x=i%s.w+dx,y=Math.floor(i/s.w)+dy
 while(x>=0&&x<s.w&&y>=0&&y<s.h&&!s.walls.includes(y*s.w+x)){seen.push(y*s.w+x);x+=dx;y+=dy}}
 return seen}
 for(let a of [-1,1,-s.w,s.w])for(let k=i+a;valid(s,k-a,k)&&!s.walls.includes(k);k+=a)seen.push(k)
 return seen}
function lights(s){
 let lits=s.cells.map(()=>0),bad=[]
 s.cells.forEach((v,i)=>{if(v===1){lits[i]++;for(let j of ray(s,i)){lits[j]++;if(s.cells[j]===1)bad.push(i)}}})
 let unmet=s.walls.filter(i=>s.tags[i]!=null&&s.tags[i]!==around(s,i).filter(j=>s.cells[j]===1).length)
 s.unmet=unmet;s.bad=bad;s.lit=lits
 return !bad.length&&!unmet.length&&lits.every((n,i)=>n||s.walls.includes(i))}
export function slide(s,k,d,single=false){
 let a=s.cells.slice(),b=s.cells.map((_,j)=>j).filter(i=>d%2?i%s.w===k%s.w:Math.floor(i/s.w)===Math.floor(k/s.w))
 b.forEach((v,j)=>s.cells[b[(j+(d<2?-1:1)+b.length)%b.length]]=a[v])
 if(s.n>=4&&!single){
 let j=d%2?(k%s.w+1)%s.w:((Math.floor(k/s.w)+1)%s.h)*s.w
 slide(s,j,(d+2)%4,true)}
}
export function linkable(s,i,j){
 if(s.n<4||s.type!==2)return valid(s,i,j)
 let x=Math.abs(i%s.w-j%s.w),y=Math.abs(Math.floor(i/s.w)-Math.floor(j/s.w))
 return j>=0&&j<s.cells.length&&x*y===2
}
export function leaf(l,n){
 let type=techniques[l],r=rand(997*l+121*n+17),I=m=>Math.floor(r()*m),tier=Math.floor(l/4)
 let w=type===3?3+tier:5+tier,h=type===3?3+tier:4+tier
 let a=Array.from({length:w*h},(_,i)=>i)
 let s={l,n,w,h,type,turns:0,chosen:0,walls:[],tags:{},cells:a.map(()=>0),moves:[],clear:false}
 if(type===0){
 let goal=a.map(()=>+(r()<.52))
 if(n===0)for(let k of a)goal[k]=goal[Math.floor(k/w)*w+Math.min(k%w,w-1-k%w)]
 if(n===1)goal.fill(1,w,2*w)
 s.clues=clues(s,goal)
 }else if(type===1){
 s.walls=a.filter(()=>r()<.24+n*.024)
 let order=a.map(k=>[r(),k]).sort((a,b)=>a[0]-b[0])
 for(let [,i] of order)if(!s.walls.includes(i)&&!ray(s,i).some(j=>s.cells[j]))s.cells[i]=1
 for(let i of s.walls)if(n>0&&r()<.6+n*.1)s.tags[i]=around(s,i).filter(j=>s.cells[j]===1).length
 s.cells.fill(0);lights(s)
 }else if(type===2){
 let best=[]
 for(let j=0;j<140;j++){
 let path=[I(w*h)]
 while(path.length<w*h-2){
 let cand=a.filter(i=>linkable(s,path.at(-1),i)&&!path.includes(i))
 if(!cand.length)break
 path.push(cand[I(cand.length)])}
 if(path.length>best.length)best=path}
 s.walls=a.filter(k=>!best.includes(k));s.path=[best[0]];s.end=best.at(-1);s.chosen=best[0]
 let marks=n+tier+(n>=4?5:0);for(let i=0;i<marks;i++)s.tags[best[Math.floor(best.length*(i+1)/(marks+1))]]=i+1
 }else{
 s.cells=a
 for(let i=0;i<3+tier*3+n*2;i++){let k=I(w*h),d=(i%2)+I(2)*2;slide(s,k,d)}
 if(s.cells.every((v,i)=>v===i))slide(s,0,2)
 }
 return s
}
export function restore(s,k,d=-1){
 if(s.clear||s.walls.includes(k))return
 s.chosen=k
 if(s.type===0||s.type===1){
 s.cells[k]=(s.cells[k]+1)%3
 s.clear=s.type===0?clues(s,s.cells).every((v,i)=>v===s.clues[i]):lights(s)
 }else if(s.type===2){
 let p=s.path
 if(k===p.at(-2)){p.pop();s.turns++;return}
 if(p.includes(k)||!linkable(s,k,p.at(-1)))return
 if(k===s.end&&p.length+s.walls.length+1!==s.cells.length)return
 if(s.tags[k]&&s.tags[k]!==1+p.filter(i=>s.tags[i]).length)return
 p.push(k);s.clear=k===s.end
 }else{
 if(d<0)return
 slide(s,k,d);s.moves.push([k,d]);s.clear=s.cells.every((v,i)=>i===v)}
 s.turns++
}
export function undo(s){
 if(s.type===2&&s.path.length>1){s.path.pop();s.chosen=s.path.at(-1)}
 if(s.type===3&&s.moves.length){let [i,d]=s.moves.pop();slide(s,i,(d+2)%4)}
}
export function inspect(s){
 let {cells:a,type:t}=s
 return t===0?clues(s,a).filter((v,i)=>v===s.clues[i]).length+' / '+(s.w+s.h):
 t===1?s.lit.filter(Boolean).length+' / '+(a.length-s.walls.length):
 t===2?s.path.length+' / '+(a.length-s.walls.length):
 a.filter((v,i)=>v===i).length+' / '+a.length
}
