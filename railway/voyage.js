// Each chart is a directed sequence of nine services, read in four seasonal orders.
export const charts=[
 ['开往学校的海','School crossing','0124',0,0,'01p 12c 01p 14p 24c 12p 01c 24p 14c',
 '白浦学校复课了。先铺白浦到椿岛的贴水轨，签一列客车，再把学童送过海。期末要靠自动闭塞应付放学潮。',
 'Reopen the school railway. Build low rail from Shore, hire a passenger train, then carry the children home. Fit signals for graduation.',
 '放学潮','School rush',[0,0,20,-14,15,4,0]],
 ["碎冰渔市", "Ice fleet", "01246", 0, 1, "12c 24c 14p 06c 01p 12p 14c 01c 06c", "早市发来急电。每条货线一次添冰能保鲜三单，给西边的盐津留好周转金。", "Each replenishment chills three shipments on one line. Save funds for Salt.", "金枪鱼拍卖", "Tuna auction", [21, -6, -39, 0, -14, 0, 24]],
 ["追潮乐队", "Beach festival", "01234", 280, 0, "23p 34p 14p 01c 12p 24c 14c 01p 23p", "海滩巡演要赶潮。每第三班是特快，把该线的发车间隔调至三秒。", "Every third festival train needs three-second headways.", "末场散场", "Final encore", [-29, 32, 0, 36, 28, 0, 0]],
 ["山巅来信", "Summit mail", "01456", 230, 1, "56c 05p 06c 01p 15c 14p 45c 06p 05c", "山区诊所的药快用完了。凡是途经青峦及季末的列车都要走高架。", "All Ridge trains and season finales require viaducts.", "雪线补给", "Summit supply", [0, 24, 0, 0, -27, 38, -15]],
 ["灯节双班", "Lantern shift", "12345", 144, 2, "12p 14c 23p 34p 45c 24c 15p 23c 34c", "海灯节挤满游客。双班单要求同线客货都在运营，并开通自动闭塞。", "Paired orders need both service types and automatic signals.", "万灯齐明", "Ten thousand lights", [0, -17, 24, -28, 24, 1, 0]],
 ["风暴锚地", "Storm refuge", "012356", 54, 3, "01p 06c 12c 23p 56c 05c 15p 06p 12c", "风眼扑向港区。暴风中首要保住第六与第九条救援通道，必须升为高架。", "Storm season. Elevate services six and nine before launch.", "破风救援", "Eye of the storm", [24, 40, -4, 30, 0, -26, 20]],
 ["荒港复苏", "Famine port", "012456", 188, 0, "06c 56p 45c 24p 12c 01p 14c 05p 15c", "断粮的码头发来求助。储备单要求第二站备满四十，开车扣二十八。可花钱调粮。", "Stock 40 units at the second station. Reserves consume 28 at departure.", "开仓放粮", "Grain relief", [-18, -18, -24, 0, 26, 40, -26]],
 ["海峡接力", "The interchange", "012345", 96, 1, "01p 14c 34p 23p 12c 24c 45p 15c 05p", "本岛的邮件要交给下一班。接力单必须等邻接线路有列车正在行驶。", "Relay orders need a moving train on another line sharing either station.", "子夜交接", "Midnight relay", [7, 34, 20, -36, -8, 26, 0]],
 ["空城回迁", "Homeward convoy", "0123456", 115, 2, "34p 23c 12p 01p 06c 56p 45c 14p 24p", "流离的居民踏上归途。回迁单要开通闭塞、备两列指定车型。每线只有三个班位。", "Convoys require two matching services and signals. Keep one slot for a different train.", "最后的渡船", "Last ferry", [22, -24, -19, 18, -18, 32, 9]],
 ["海上长明", "Everlasting light", "0123456", 62, 0, "01c 12p 23p 34c 45p 56p 06c 15p 24c", "最后一座灯塔熄灭前，让七岛都长成港城。四季最后的联运单会检查所有岛屿。", "Restore all seven ports before the last light goes out. Each finale tests the whole network.", "灯塔重燃", "Rekindling", [-14, 31, -5, 34, 29, -19, -14]]
]
export const seasons=[[0,1,2,3,4,5,6,7,8],[1,3,6,7,2,5,8,4,0],[6,5,0,3,1,8,4,2,7],[5,2,8,4,6,3,7,1,0]]
export const seasonNames=[['开航','Departure'],['旺季','Peak season'],['逆流','Undertow'],['归港','Homecoming']]
export function commission(level,day=0,hard=false){
 const idx=level-9
 return {idx,day,hard,n:0,done:0,loaded:0,active:false,deadline:0,fast:0,medals:0,upgrade:[0,0,0],end:day?9:36,reward:false}
}
export function task(s,n=s.v.n){
 let v=s.v,c=charts[v.idx],a=Math.floor(n/9),i=n%9
 let code=c[5].split(' ')[seasons[a][(i+v.day)%9]]
 let id=code.slice(0,2),kind=+(code[2]==='c')
 let need=(kind?14:20)*([2,3,3,4,3,4,4,3,5][i]+(a===3?1:0)+(v.hard?1:0))
 let rule=i===8?'signal':''
 // Limited orders reserve rolling stock on individual routes.
 if(v.idx===1&&kind)rule='ice'
 if(v.idx===2&&i%3===2)rule='gap'
 if(v.idx===3&&(id.includes('5')||i===8))rule='high'
 if(v.idx===4&&(i%2===1||i===8))rule='pair'
 if(v.idx===5&&(i===8||i===5))rule='high'
 if(v.idx===6&&i%3===2)rule='stock'
 if(v.idx===7&&(i===8||i%2===1))rule='relay'
 if(v.idx===8&&(i===8||!kind))rule='convoy'
 if(v.idx===9)rule=['ice','pair','gap','stock','high','convoy','relay','signal','fleet'][i]
 return {id,kind,need,rule,i,a}
}
export function check(s,t=task(s)){
 let l=s.lines.find(l=>l.id===t.id)
 if(!l)return 'rail'
 if(!l.trains.some(x=>x.kind===t.kind&&!x.hold))return 'train'
 if(t.rule==='signal'&&!l.signal)return 'signal'
 if(t.rule==='ice'&&!(l.ice>0))return 'ice'
 if(t.rule==='gap'&&l.interval!==3)return 'gap'
 if(t.rule==='high'&&!l.high)return 'high'
 if(t.rule==='pair'&&(!l.signal||!l.trains.some(x=>x.kind!==t.kind&&!x.hold)))return !l.signal?'signal':t.kind?'p':'c'
 if(t.rule==='stock'&&s.nodes[l.b].stock[t.kind]<40)return 'stock'
 if(t.rule==='relay'&&!s.lines.some(q=>!q.broken&&q.id!==t.id&&(t.id.includes(q.id[0])||t.id.includes(q.id[1]))&&q.trains.some(x=>x.run)))return 'relay'
 if(t.rule==='convoy'){
  if(!l.signal)return 'signal'
  if(l.trains.filter(x=>x.kind===t.kind&&!x.hold).length<2)return 'extra'
 }
 if(t.rule==='fleet'&&s.nodes.filter(n=>n.traffic>=128).length<7)return 'fleet'
 if(l.broken)return 'repair'
 return ''
}
export function launch(s,fast){
 let v=s.v,t=task(s)
 if(v.reward||v.active||check(s,t))return false
 let l=s.lines.find(q=>q.id===t.id)
 if(t.rule==='ice')l.ice--
 if(t.rule==='stock')s.nodes[l.b].stock[t.kind]-=28
 v.active=true;v.done=0;v.loaded=0;v.fast=+fast
 v.deadline=s.time+(fast?94:260)*(v.hard?.88:1)*(t.i===8?1.55:1)
 return true
}
export function tally(s,l,t){
 let v=s.v
 if(!v.active)return
 let job=task(s)
 if(job.id!==l.id||job.kind!==t.kind)return
 v.done+=t.load
 if(v.done<job.need)return
 if(v.fast){v.medals++;s.cash+=380}
 v.active=false;v.n++
 if(v.n===v.end)s.result=1
 else if(v.n%9===0)v.reward=true
}
export function learn(s,k){
 let v=s.v
 if(!v?.reward||![0,1,2].includes(k))return
 v.upgrade[k]++;v.reward=false
}

// Line fittings and emergency stock consume the same budget as track.
export function supply(s,k){
 let v=s.v
 if(!v||v.active||v.reward||s.result)return false
 let t=task(s),l=s.lines.find(q=>q.id===t.id)
 if(!l||check(s,t)!==k)return false
 if(k==='ice'&&s.cash>=65){l.ice=3;s.cash-=65;return true}
 if(k==='stock'&&s.cash>=90){s.nodes[l.b].stock[t.kind]=62;s.cash-=90;return true}
 return false
}
