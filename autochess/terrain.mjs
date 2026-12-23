// Heights in board units. The renderer, move graph and attack checks share this relief.
export function elevation(c,w,p){
 const x=p%7,y=(p/7)|0,edge=Math.abs(x-3),outer=w%2?3:2
 switch(c){
 case 1:return y===2?-.21:.05
 case 2:return .09*(w%2?6-x:x)-.22
 case 3:return edge===3?.17:edge===2?.04:-.08
 case 4:return y===2?-.105:0
 case 5:return .13*edge+(y<=1?.09:0)-.17
 case 6:return [.39,.16,.03,-.14][3-edge]+(y%2)*.045
 case 7:return .089*(3-y)
 case 8:{
  const row=[.22,.56,.94,.58,.26,.02][y]
  return edge===outer?row:edge>=2||edge===1&&outer===2?row*.43-.08:-.16
 }
 case 9:return (x<2||x>4)?.17:-.06
 case 10:return .10*(4-y)+(edge>1?.19:0)-.16
 case 11:return .14*(3-Math.max(edge,Math.abs(2-y)))-.09
 default:return 0
 }
}
export function linked(cfg,p,q){
 const c=cfg.c
 if(c===4)return !(Math.floor(p/7)===2&&Math.floor(q/7)===2)
 if(c===8)return Math.abs(elevation(c,cfg.w,p)-elevation(c,cfg.w,q))<.46
 return true
}
export const elevationMap=(c,w)=>Array.from({length:42},(_,p)=>elevation(c,w,p))
