// Results in everyday words. The engineering figures stay one tap away.
import {cost,levels} from './sim.mjs'
import {legal} from './routes.mjs'
import {orders} from './briefs.mjs'
export const uses=['','柱子加粗，稍微硬一点。|Thicker columns. A little stiffer.','交叉拉住，又轻又硬。|Crossed ties. Light and stiff.','一整面墙，最硬也最贵。|A solid wall. Stiffest and priciest.','像减震器，把晃动吃掉。|Soaks up the shaking like a car shock absorber.','整栋楼垫在软底座上。|Sets the whole building on soft pads.']
const share=(v,lim)=>Math.max(v>lim?101:0,v<=lim?Math.min(100,Math.round(v/lim*100)):Math.round(v/lim*100))
export function needs(s,r){
 const {l,p}=s,all=s.phase==='report'&&s.checked?s.checked:[r],most=f=>Math.max(...all.map(f)),a=[['楼层歪斜|Floors bending',share(most(q=>q.peak),l.limit)]]
 if(l.roofLimit)a.push(['塔顶摆动|Roof sway',share(most(q=>q.roof),l.roofLimit)])
 if(l.cap)a.push([l.mount?(l.id===5?'手术室晃动|Surgery shaking':'接收机晃动|Receiver shaking'):'仪器晃动|Equipment shaking',share(most(q=>q.equip),l.cap)])
 if(p.iso)a.push(['底座滑动|Base sliding',share(most(q=>q.base),l.travel)])
 return a
}
export function gauges(s,{tr,btn}){
 const edit=s.phase==='edit',r=edit?s.old||s.baseline:s.r
 if(s.phase==='run')return '<aside class="right easy bare">'+btn('expert','专业数据|Data')+'</aside>'
 return '<aside class="right easy"><b>'+tr(edit?(s.old?'上次试震|Last test':'没加固时|As it stands'):'这次试震|This test')+'</b>'+
  needs(s,r).map(([name,v])=>'<div class="need '+(v>100?'red':'')+'"><span>'+tr(name)+'</span><b>'+(r.failed>=0&&name.startsWith('楼层')?tr('塌了|Fell'):v+'%')+'</b><i><u style="width:'+Math.min(100,v/1.5)+'%"></u></i></div>').join('')+
  '<small>'+tr('不过竖线就合格|Stay left of the line to pass')+'</small>'+btn('expert','专业数据|Data')+'</aside>'
}
export function blame(s){
 const {r,l}=s
 if(r.failed>=0)return l.weak===r.failed+1?'这层墙太少，歪斜都挤在这里。|Too few walls here, so the bending piles up on this floor.':'它歪过了头。加固它，再看看上下两层。|It bent too far. Brace it, then watch its neighbours.'
 if(r.single&&!r.ok)return '另一场地震没过。点「切换波」看看。|It fails another quake. Switch motion to see.'
 if(r.base>l.travel)return '底座滑过了缝。|The base slid past its gap.'
 if(r.peak>l.limit)return '楼没塌，但歪过了线。|Still up, but it bent past the line.'
 if(r.roof>l.roofLimit)return '塔顶摆得太远。|The roof swayed too far.'
 return '楼没事，里面的东西晃坏了。|The building is fine. What is inside it is not.'
}
export function verdict(s,{tr,bid,story,star}){
 const {r,p,l}=s,n=(r.failed>=0?r.failed:r.crit)+1
 const over=Math.max(...needs(s,r).map(q=>q[1]))
 const head=r.ok?'站住了|It held':r.failed>=0?'楼塌了|It fell':'还不行|Not yet'
 const next=!s.mode&&levels[l.id+1]
 return '<aside class="left result easy"><h2 class="'+(r.ok?'':'red')+'">'+tr(head)+'</h2><p class="lead">'+
  (r.ok?tr('保住了 '+l.people+' 人|'+l.people+' people safe'):r.failed>=0?tr('先断的是第 |Floor ')+n+tr(' 层| broke first'):tr('歪得最厉害的是第 |Floor ')+n+tr(' 层| bent the most'))+'</p>'+
  '<p>'+(r.ok?tr('花了 '+cost(p)+' 万，预算 '+l.budget+' 万|Spent '+cost(p)+' of '+l.budget)+(star?tr('，很省| · Thrifty'):''):tr(blame(s))+(r.failed<0&&over>100?tr(' 超了 | Over by ')+(over-100)+'%':''))+'</p>'+
  (r.ok&&story?'<small>'+tr(story)+'</small>':'')+(r.ok&&next?'<small class="ahead">'+tr('下一站 |Next: ')+tr(next.name)+tr('。|. ')+tr(orders[l.id+1]).split(/　| · /).at(-1)+'</small>':'')+(r.ok?bid:'')+'</aside>'
}
export function nudge(s,tr,parts){
 const {l,p,i,old}=s,spent=cost(p)
 if(s.batch>1)return tr('整段一起装。|Fits every floor you picked.')
 if(!i&&!s.mode){
  if(!old&&!spent)return tr('先试震，看哪层歪得最厉害。|Shake it first. See which floor bends most.')
  if(!spent)return tr('第 '+(old.crit+1)+' 层歪得最厉害，给它装斜撑。|Floor '+(old.crit+1)+' bent the most. Brace it.')
  return tr('装好了，再试震。|Now shake it again.')
 }
 if(!spent)return tr(orders[i])
 const q=old||s.baseline,j=q.failed>=0?q.failed:q.crit
 return tr('上次最弱的是第 |Weakest last time: floor ')+(j+1)+tr(' 层。|.')
}
