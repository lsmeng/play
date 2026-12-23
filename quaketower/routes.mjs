import {levels,run,motion,blank,cost,model,period} from './sim.mjs'
import {specs} from './commissions.mjs'
export const routes=[
 ['来信|Letters','城市来信 · 现场可选，按各站条件改造。|Optional fieldwork. Meet each city brief.'],
 ['无墙开放日|Open house','保留视野，禁墙、斜撑和支座。|No walls, braces or bearings.'],
 ['精密仪器|Instruments','支座无法进场。保护敏感仪器，留意楼面加速度。|No bearings. Limit floor acceleration.'],
 ['半数库存|Rationing','禁支座，各工法有库存上限。|No bearings. Limited stock per treatment.'],
 ['错层车库|Garage','禁支座。架空层只许梁柱和阻尼。|No bearings. Frames or dampers only on the open floor.'],
 ['无电工地|Masonry','只有梁柱和墙，调刚度避开谱峰。|Only frames and walls. Detune by stiffness.'],
 ['隔震缝|Base gap','必须装支座。验收还要看行程。|Bearings required. Check clearance.'],
 ['双波会审|Two motions','同一方案连验两条合成波。分别独立计算。|One plan must pass two independent motions.'],
 ['加层改造|Extension','屋顶增建两层。允许四种分层工法，不得隔震。|Two more floors. No base isolation.'],
 ['三地联审|Three sites','同一设计放在基岩、软土、深盆地。三条记录独立验收。|One design across rock, soil and basin. Three independent checks.']
]
export function mission(i,mode){
 let l={...levels[i],mode,stock:Infinity,travel:.6}
 if(!mode){
  if(i===1)l.stock=1
  if(i===3)l.roofLimit=.16
  if(i===5)l.mount=1
  if(i===8){l.mount=6;l.cap=.18}
  if(i===2)l.limit=.79
  if(i===4){l.cap=.66;l.budget=8}
  if(i===7)l.travel=.50
  if(i===9)l.travel=.55
  return l
 }
 l.seed+=mode*173
 l.P=+(l.T*[1,1.17,.75,.91,1.18,.87,.78,1.28,1.24,.88][mode]).toFixed(2)
 if(mode===3)l.stock=Math.max(1,Math.ceil(l.n/4))
 if(mode===4)l.weak=Math.ceil(l.n*.55)
 if(mode===8){l.n+=2;l.T*=l.n/(l.n-2)}
 if(mode===9)l.site=0
 if(mode===6&&l.id>=10){l.site=0;l.P=1.12}
 if(mode===6){l.R+=28;l.site=0}
 Object.assign(l,specs[mode*12+i])
 return l
}
export function waves(l){
 if(!l.mode&&!l.lab){
  if(l.id===6)return [l,{...l,site:0}]
  if(l.id===8)return [l,{...l,seed:l.seed+60}]
  if(l.id===10)return [l,{...l,seed:l.seed+60},{...l,P:1.35}]
  if(l.id===11)return [l,{...l,seed:l.seed+34,P:+(l.P*.65).toFixed(2)},{...l,seed:l.seed+60}]
 }
 return l.mode===7?[l,{...l,seed:l.seed+77,P:+(l.P*.57).toFixed(2)}]:l.mode===9?[0,1,2].map(site=>({...l,site})):[l]
}
export function legal(l,p,f,j){
 if(!j||j===5&&p.iso||j!==5&&p.b[f]===j)return true
 if(!l.mode&&!l.lab){
  if(l.id===1&&![1,3].includes(j))return false
  if(l.id===2&&!f&&[2,3].includes(j))return false
  if(l.id===3&&[3,5].includes(j))return false
  if(l.id===4&&j===2)return false
  if(l.id===6&&j===5)return false
  if(l.id===9&&f===3&&j===3)return false
 }
 if(l.mode===1&&[2,3].includes(j)||l.mode===4&&l.weak===f+1&&[2,3].includes(j))return false
 if(l.mode===5&&![1,3].includes(j)||j===5&&[1,2,3,4,8].includes(l.mode))return false
 return j===5||p.b.filter(v=>v===j).length<l.stock
}
export const reason=(l,r)=>r.failed>=0?'collapse':r.base>l.travel?'travel':r.peak>l.limit?'drift':r.roof>l.roofLimit?'roof':l.cap&&r.equip>l.cap?'equipment':'pass'
