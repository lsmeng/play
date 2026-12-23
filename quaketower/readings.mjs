// Only call a spectral feature a second peak when it is a separate response band.
export function peaks(spec,T){
 const top=spec.reduce((a,b)=>b.max>a.max?b:a)
 const candidates=spec.filter((q,i)=>q.max>=top.max*.48&&q.max>spec[i-1]?.max&&q.max>=spec[i+1]?.max&&Math.abs(Math.log(q.T/top.T))>.31)
 const rank=q=>q.max*(Math.abs(Math.log(q.T/T))<.17?1.45:1)
 const second=candidates.sort((a,b)=>rank(b)-rank(a))[0]
 return second?[top,second]:[top]
}
export function margin(l,r){
 const items=[['层间角|Drift',r.peak/l.limit]]
 if(l.cap)items.push(['设备|Equip.',r.equip/l.cap])
 if(l.roofLimit)items.push(['塔顶|Roof',r.roof/l.roofLimit])
 if(l.travel)items.push(['行程|Gap',r.base/l.travel])
 return items.sort((a,b)=>b[1]-a[1])[0]
}
export function motionList(s,tr,btn){
 if(!s.forecast||s.forecast.length<2)return ''
 if(!s.inspect&&!s.lab)return '<div class="motions"><small>'+tr('叠图可试算所有波|Overlay previews all motions')+'</small>'+s.conditions.map((v,i)=>btn('wave'+i,'<b>'+String.fromCharCode(65+i)+'</b> M '+v.M+' <span>'+v.P+' s</span>',s.index===i?'chosen':'')).join('')+'</div>'
 return '<div class="motions"><small>'+tr('各波最紧指标 / 上限|Governing demand / limit')+'</small>'+
 s.forecast.map((r,i)=>{
  const [what,u]=margin(s.l,r)
  return btn('wave'+i,'<b>'+String.fromCharCode(65+i)+'</b> '+tr(what)+' <span>'+Math.ceil(u*100)+'%'+(r.hit>=0?tr(' 倒塌| Fail'):r.ok?' ✓':' ↑')+'</span>',(r.ok?'':'risk ')+(s.index===i?'chosen':''))
 }).join('')+'</div>'
}
