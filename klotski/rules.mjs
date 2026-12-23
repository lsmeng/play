// Top-left cell indices. Cao, Guan, four vertical generals, four infantry.
export const start=[1,9,0,3,8,11,13,14,16,19], w=[2,2,1,1,1,1,1,1,1,1],h=[2,1,2,2,2,2,1,1,1,1],bits=[51,3,17,17,17,17,1,1,1,1],dirs=[-4,4,-1,1]
export function fit(p,i,k){
 if(k<0||k%4+w[i]>4||k>=24-4*h[i])return false
 return !p.some((a,j)=>i!==j&&a>=0&&((bits[j]<<a)&(bits[i]<<k)))
}
export function moves(p,r=0){
 let m=[],occ=0
 for(let i=0;i<10;i++)occ|=bits[i]<<p[i]
 for(let i=0;i<10;i++){
  let a=p[i],x=a%4,b=occ^(bits[i]<<a)
  for(let d of dirs){
   for(let t=1;t<=(r===3?2:1);t++){
    let c=a+d*t
    if(c<0||c>=24-h[i]*4||d===1&&x+w[i]+t>4||d===-1&&x<t||(bits[i]<<c)&b)break
    m.push([i,c])
   }
  }
  if(r===2&&i>=6&&(x===0||x===3)&&!(b&(1<<(a^3))))m.push([i,a^3])
  if(r===1&&i>=2&&i<6)for(let j=6;j<10;j++){
   if(p[j]===a-4)m.push([i,a-4,j,a+4])
   if(p[j]===a+8)m.push([i,a+4,j,a])
  }
 }
 return m
}
export function apply(p,m){p=p.slice();for(let i=0;i<m.length;i+=2)p[m[i]]=m[i+1];return p}
export function key(p){
 return (p[0]*20+p[1])*2**40+
 ((1<<p[2])|(1<<p[3])|(1<<p[4])|(1<<p[5]))*1048576+
 ((1<<p[6])|(1<<p[7])|(1<<p[8])|(1<<p[9]))
}
export function solve(p,r=0){
 let q=[p],seen=new Set([key(p)]),from=[-1],via=[null]
 for(let n=0;n<q.length;n++){
  let a=q[n];if(a[0]===13){
   let path=[];while(n>0){path.push(via[n]);n=from[n]}
   return path.reverse()
  }
  for(let m of moves(a,r)){
   let b=apply(a,m),k=key(b);if(seen.has(k))continue
   seen.add(k);q.push(b);via.push(m);from.push(n)
  }
 }
 return null
}
