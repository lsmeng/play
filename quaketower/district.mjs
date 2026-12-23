// Optional cross-site orders. Only full, certified main-line tests enter the ledger.
// The last accepted bid can change, while a previously issued seal remains earned.
import {levels,cost} from './sim.mjs'
export const districts=[
 ['山城修缮|Hillside',14,4,1,'旧街只调来一套阻尼器。木屋还有更便宜的做法吗？|Just one damper. Can the lodge cost less?'],
 ['开学日|School day',23,2,3,'古塔少一副斜撑。手术室能搬到楼下吗？|One brace short at the pagoda. Can surgery move down?'],
 ['沿岸通航|Coastline',40,3,0,'墙板船停航。旅馆得换一种做法，档案馆还要留缝。|No wall delivery. Rework the hotel and mind the archive gap.'],
 ['全城亮灯|Power grid',70,4,10,'桥头塔可调支座，把一部分阻尼器匀给镜湖。|Tune the spire bearings to free dampers for the plaza.']
]
export function tally(save,d){
 const [,budget,part,stock]=districts[d]
 const rows=Array.from({length:3},(_,j)=>{
  const i=d*3+j,p=save.bids?.[i]
  return {i,p,fee:p?cost(p):0,used:p?p.b.filter(v=>v===part).length:0}
 })
 const count=rows.filter(a=>a.p).length,fee=rows.reduce((n,a)=>n+a.fee,0),used=rows.reduce((n,a)=>n+a.used,0)
 return {rows,fee,used,count,ok:count===3&&fee<=budget&&used<=stock}
}
export function sign(save,i,p){
 const d=Math.floor(i/3)
 ;(save.bids??={})[i]=p
 if(tally(save,d).ok)(save.seals??={})[d]=true
}
export function ledger(save,d,tr,btn,parts){
 const {rows,fee,used,count,ok}=tally(save,d)
 const [name,budget,part,stock,hint]=districts[d]
 const sum=(x,y)=>'<b class="'+(x>y?'red':'')+'">'+x+' / '+y+'</b>'
 return '<div class="district"><div class="row">'+districts.map(([label],j)=>btn('zone'+j,(save.seals?.[j]?'✓ ':'')+tr(label),j===d?'on':'')).join('')+'</div>'+
 '<p>'+tr('三站共用一笔钱和一批材料。每站以最近通过的来信方案报价，重验可换价。三站同时达标即盖章，已得章保留。|Three sites share funds and stock. Each latest passing Letter replaces its bid. Meet both caps together for a permanent seal.')+'</p>'+
 '<div class="row"><strong>'+tr(name)+'</strong>'+tr('总价 / 万 |Cost ')+sum(fee,budget)+tr(parts[part])+sum(used,stock)+'</div>'+
 rows.map(({i,p,fee,used})=>'<div class="row bid"><b>'+tr(levels[i].name)+'</b><small>'+(p?fee+tr(' 万 · | ×10k · ')+tr(parts[part])+' × '+used:tr('待验收|Open'))+'</small>'+btn('bid'+i,p?'改价|Refit':'去施工|Build')+'</div>').join('')+
 '<p>'+(ok?tr('✓ 三站联保通过|✓ District certified'):count+' / 3　'+tr(hint))+'</p></div>'
}
