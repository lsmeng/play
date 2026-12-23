import {wards,launch,needsEscort,freight} from './game.mjs'
export function report(f,L){
 if(!f?.causes)return ''
 const c=f.causes,parts=[]
 function line(t,n){if(n)parts.push(t+' −'+n)}
 wards.forEach((name,i)=>{
 if(f.cold[i]>=3)line(L(name)+L('冻伤| cold'),c.frost)
 if(f.snow[i]>=4)line(L(name)+L('塌屋| collapse'),c.roof)
 })
 line(L('断粮|Hunger'),c.hunger)
 line(L('漏援|Missed flag'),c.flag)
 line(L('掉队|Stranded'),c.stranded)
 line(L('违约|Charter'),c.contract)
 line(L('漏白旗|Second flag'),c.second)
 const saved=Math.min(f.care,f.limit-f.before+f.damage)
 if(saved)parts.push(L('救回 |Care ')+'+'+saved)
 return parts.join('　')||L('全城平安|All safe')
}
const lines={
 pine:'M12 1 5 10H8L3 16H7L2 21H22L17 16H21L16 10H19ZM12 21V24',
 sled:'M3 7H19L17 15H5ZM8 15V19M15 15V19M3 19H18Q22 19 22 15M9 7V3H16V7',
 hospital:'M9 2H15V9H22V15H15V22H9V15H2V9H9Z',
 coal:'M2 15 7 6 14 3 21 9 22 16 14 21 6 20Z M7 6 13 10 21 9M13 10 10 17 14 21M10 17 2 15',
 food:'M12 22V6 M12 8Q7 4 12 1Q17 4 12 8 M12 15Q3 14 4 7Q10 8 12 15 M12 15Q21 14 20 7Q14 8 12 15M12 20Q6 21 4 15L12 20 20 15Q18 21 12 20',
 pop:'M12 3a4 4 0 1 0 .1 0 M5 21v-3a7 6 0 0 1 14 0v3M18 5a3 3 0 0 1 0 6M20 14l2 2v4M6 5a3 3 0 0 0 0 6M4 14l-2 2v4',
 clean:'M5 22Q1 20 2 16L8 10 14 16 8 22Z M11 13 19 5 M15 3 21 9 23 3 21 1Z',
 night:'M21 14A9.5 9.5 0 0 1 10 3 9.5 9.5 0 1 0 21 14ZM18 1v8M14 5h8',
 undo:'M3 10H15A6 6 0 0 1 15 22H11 M9 4 3 10 9 16',
 pause:'M7 4V20 M16 4V20',
 eye:'M1 12Q12 -4 23 12Q12 28 1 12ZM12 8a4 4 0 1 0 .1 0',
 flag:'M4 22V3L20 5 17 9 20 14 4 12',
 cold:'M12 1v22 M2 6l20 12M2 18 22 6 M9 3l3 3 3-3M9 21l3-3 3 3',
 snow:'M2 14 12 5 22 14M4 17h16M6 21h12',
 wind:'M1 10H16a4 4 0 1 0-4-4 M2 14H18a3 3 0 1 1-3 3 M1 18h8',
 fire:'M12 22C1 22 2 10 8 8L8 13Q13 7 11 1Q21 7 20 15Q20 22 12 22ZM9 21Q8 17 13 13Q17 19 14 21',
 mail:'M2 5H22V20H2Z M2 5 12 14 22 5',
 mark:'M12 1 23 12 12 23 1 12Z M6 14 12 6 18 14 M8 17V12M16 17V12M12 11v7'
}
export const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${lines[k]}" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/></svg>`
export const work=['煤 +2|Coal +2','居民 +2|Lives +2','粮 +3|Food +3','粮 +3|Food +3','最深积雪 −1|Deepest snow −1','煤 +2|Coal +2']
export const teach=['先点旗旁的医馆，再向左接通煤栈。|Light the flagged hospice, then link the coal yard on its left.','试从温室接到工场，再点炭窑。三夜不暖会冻伤。|Try Gardens, Works and Kilns. Three cold nights cost lives.','暴雪！点扫雪再点危楼。工场还能减一层，雪四层会塌。|Drifts! Clear a roof. Works trim one layer. Four causes collapse.','河面结冰！六街间的三条直路都能通行。|All three crossings are open on the ice.','最后一街点错？再点一次就能撤回。|Tap a lit ward to undo the route from there.','两处危楼。扫一处，工场减一层，仍有四层就会塌。|Clear one roof. Works trim one. Four still collapses.','冰层开裂，过河只能走木桥。|The ice is breaking. Cross by bridge only.','暴雪封城，今夜多吃一粮。|Blizzard. Spend one extra food tonight.']

const passengers=['炉工|Stokers','粮橇|Sled','病人|Patients','矿工|Miners','邮差|Couriers','守钟人|Ringers','伤员|Wounded','缆工|Riggers','夜哨|Scouts','伐木工|Loggers','俘虏|Captives','河工|Crew']
export function escortText(s,f,L){
 const q=s.escort,trip=f.trip,ward=i=>L(wards[i]),name=L(passengers[s.c])
 const needed=needsEscort(s),late=s.d>=3,loss=s.diff===0?4:10
 if(q){
  const gain=freight(s)
  const prize=(gain.food?L(' +1粮| +1 food'):'')+(gain.coal?' +'+gain.coal+L('煤| coal'):'')
  if(trip.arrived)return '✓ '+name+L('抵达| at ')+ward(q.to)+prize
  let where=name+L('从| · start ')+ward(q.at)+L('起火，经过| → ')+ward(q.to)
  if(trip.lost)return where+L('　逾期 −| · miss −')+loss+L(needed&&late?'人，败城！| lives, defeat!':'人| lives')
  return where+(trip.next.at!==q.at?L('　明夜从| · next from ')+ward(trip.next.at):L('　余两夜| · 2 nights'))
 }
 if(launch(s)&&(!s.c||s.done)){
  if(!trip.next)return L('选末站接人，随后两夜沿火路送到对岸|Pick a last stop. Escort across within two nights.')
  return L('明夜从|Next start ')+ward(trip.next.at)+L('起火，限两夜送| · escort ')+name+L('到| to ')+ward(trip.next.to)
 }
 if(needed&&late&&!s.done)return L('最后机会！完成现场，两夜内护送，否则败城|Last chance! Solve and escort within two nights or lose.')
 return ''
}
