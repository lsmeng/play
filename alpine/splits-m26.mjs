// 一趟分四段,和上一次最好的那趟逐段比:差几秒、差在哪一段、为什么。只比竞速
export const PARTS=4
export const edge=(m,k)=>m.len*k/PARTS
export function timeAt(run,d){
 let a=run.trace
 if(!a?.length)return null
 let i=a.findIndex(r=>r[1]>=d)
 if(i<0){let z=a.at(-1);return run.end!==undefined&&d<=(run.d??0)+1?run.end:d-z[1]<8?(a.length-1)/12+(d-z[1])/Math.max(8,z[6]):null}
 if(!i)return 0
 let p=a[i-1][1],q=a[i][1];return (i-1+(q>p?(d-p)/(q-p):0))/12
}
// 旧纪录没记罚时在哪儿:照着旗门重新数一遍
function pensOf(m,run){
 if(run.pens)return run.pens
 let out=[];for(let g of m.gates){
  let i=run.trace.findIndex(r=>r[1]>=g.d);if(i<1)continue
  let a=run.trace[i-1],b=run.trace[i],f=(g.d-a[1])/Math.max(.01,b[1]-a[1])
  if(Math.abs(a[0]+(b[0]-a[0])*f-g.x)>=g.w)out.push([g.d,3,'miss'])
 }
 return out
}
export function compare(m,cur,ref){
 if(!ref?.trace?.length||!cur.trace?.length)return null
 let P=pensOf(m,ref),segs=[],sum=0
 ref={...ref};if(ref.total&&ref.end===undefined){let pen=ref.pens?P.reduce((s,a)=>s+a[1],0):Math.round(ref.total-(ref.trace.length-1)/12);ref.end=ref.total-pen;ref.d=m.len}
 for(let k=0;k<PARTS;k++){
  let a=edge(m,k),b=edge(m,k+1),stop=Math.min(b,cur.d);if(stop-a<25)break
  let c0=timeAt(cur,a),c1=timeAt(cur,stop),r0=timeAt(ref,a),r1=timeAt(ref,stop);if(r1===null||c1===null)break
  let hit=(L)=>L.filter(q=>q[0]>=a&&(q[0]<b||k===PARTS-1)&&q[0]<=stop+.6),mine=hit(cur.pens),his=hit(P),add=L=>L.reduce((s,q)=>s+q[1],0)
  let dt=c1-c0-(r1-r0)+add(mine)-add(his),n=t=>mine.filter(q=>q[2]===t).length-his.filter(q=>q[2]===t).length
  sum+=dt;segs.push({k,dt,miss:n('miss'),fall:mine.filter(q=>q[2]!=='miss').length-his.filter(q=>q[2]!=='miss').length,part:stop<b-1})
 }
 return segs.length?{segs,sum}:null
}
