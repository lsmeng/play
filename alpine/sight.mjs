// 换山以后头 30 秒的看点:杉影谷飞越火车,玄岩岭穿岩拱。这里只有位置和跳台,画面在 sights.mjs
export function sight(m,fly){
 if(m.i===1){
  const d=160,x=m.center(d),floor=m.base(x,d),deck=floor+(fly?25:6.8)
  m.sight={kind:'train',d,x,deck,top:deck+4,marks:[d]}
  if(fly)return
  const r={d:122,x:m.gates[0].x,w:8.4,l:16,rise:3.3,kick:16.5,over:m.sight}
  const rampAt=(x,d)=>{
   if(d>r.d||d<=r.d-r.l)return 0
   let off=Math.abs(x-r.x)
   return off<r.w+1?r.rise*((d-r.d+r.l)/r.l)**1.55*Math.max(0,Math.min(1,r.w+1-off)):0
  }
  const ease=t=>t*t*(3-2*t)
  Object.assign(m,{ramps:[r],rampAt,ground:(x,d)=>m.base(x,d)+rampAt(x,d),aim:d=>r.x*ease(Math.max(0,Math.min(1,d/100)))})
 }
 if(m.i===2)m.sight={kind:'arch',marks:[118,300,520,770]}
}
