import {X,Z,K,near,cells,dist,layout,send,melody} from './garden.mjs'
// The extra commissions are permanent seals. Each checks the current work again.
export const echo=[
 ['曲水|Meander','双桥下的鱼路拐四次|Turn the koi route four times under two bridges','回纹|Returning wave','双桥鱼路长十五格以上，沿途靠三盏灯|At least 15 cells, two bridges and three nearby lamps'],
 ['山门|Mountain gate','过三石岸，并让水穿洞|Touch three rocky banks and run through a cave','九曲|Nine bends','引泉绕六弯，两个落差的上沿置灯|Six turns and lamps just before two drops'],
 ['回旋|Whorl','收双花，并借树左转|Collect both blooms and turn left at a tree','冰舞|Ice dance','收双花，一路转六次以上|Both blooms with at least six turns'],
 ['半月|Crescent','守住内湖亭，湖面恰为十二格|Keep the hall in a twelve-cell lagoon','双璧|Twin jade','另围一湖，隔岸相望，两湖各有一亭|Two separate sheltered lakes with a hall each'],
 ['折雨|Rain chain','雨水经两处不同墙角入缸|Two different deflectors feeding the cistern','四水|Four streams','同时接入四亭，缸边有芭蕉|Four simultaneous feeds with plantain next to the cistern'],
 ['影壁|Screen','夜摄灯树，窗下横墙长五格，两头折角|Night lamp view, five-cell window wall with two returns','画中画|Nested frame','夜摄灯树，树后再留一扇对景窗|Night lamp view and another window behind the tree'],
 ['和鸣|Counterpoint','把四音次序整个倒过来|Play the four notes in reverse','留白|Silence','只留两端原音，中间两列都空|Keep both outer notes, rest both middle columns'],
 ['顺水|Drift','依次采橙环的北、东、南三莲后靠埠|Pick north, east, south in order and dock','穿梭|Shuttle','采三莲，经过三块不同的桥板|Dock with three lotus via three bridge cells'],
 ['一线天|Thread','两洞之间有三次转角|Three turns between two caves','伏流|Submerged','让廊穿三洞，又跨三格水|Thread three caves and cross three water cells'],
 ['萤阵|Fireflies','无闲灯成阵，灯路转五弯|Use every lamp with five bends','一线香|Incense','最少八盏灯连通两环，只用八盏|Connect both rings in exactly eight lamps, none spare'],
 ['星图|Sky chart','保留两环石，恰有七峰|Keep both marked rocks and form seven peaks','雨痕|Rain marks','恰有五峰，雨天让其中两峰入水|Five peaks in rain, exactly two wet'],
 ['故园|Old friends','旧亭带来旧树，穿洞过桥|Graft a tree with the hall and pass cave and bridge','灯归|Last light','旧亭夜引三灯过桥，路穿双洞|Night route with three lamps, two caves and a bridge']
]
export const bends=p=>p.filter((i,k)=>k>0&&k<p.length-1&&(X(p[k-1])==X(i))!=(X(i)==X(p[k+1]))).length
export function pools(g){
 let left=new Set(cells.filter(i=>g.a[i].w)),result=[]
 while(left.size){let part=new Set([left.values().next().value])
 for(let i of part){left.delete(i);for(let j of near(i))if(left.has(j))part.add(j)}
 if(![...part].some(i=>near(i).length<4))result.push([...part])
 }
 return result
}
export function extra(g,l=layout(g),r=send(g,l)){
 const p=r.path,{a,id}=g,{one:o,two:b}=r,road=new Set(p),t=i=>a[i]?.t,caves=p.filter(i=>t(i)=='r'&&a[i].v>=2),touch=j=>road.has(j)||near(j).some(i=>road.has(i)),lamps=l.of('l').filter(touch),turn=bends(p)
 switch(id){
 case 0:return [b&&turn>=4,b&&p.length>=15&&lamps.length>=3]
 case 1:return [b&&caves.length>0,o&&turn>=6&&p.filter((i,j)=>t(i)=='l'&&[2,5,8].includes(Z(i))&&Z(p[j+1])>Z(i)).length>=2]
 case 2:{
 let line=p.filter((i,k)=>i!=p[k-1])
 return [b&&line.some((i,j)=>j>0&&t(2*i-line[j-1])=='t'),b&&bends(line)>=6]}
 case 3:{
 let h=pools(g);return [b&&h.find(x=>x.includes(84))?.length==12,o&&h.filter(x=>x.some(i=>t(i)=='h')).length>=2]}
 case 4:return [o&&l.walls.filter(i=>road.has(i)).length>=2,o&&p.filter(i=>i==84).length>=4&&near(84).some(i=>t(i)=='t'&&a[i].v==3)]
 case 5:return [b&&[4,5,6,7,8].every(x=>t(K(x,7))=='b')&&[4,8].every(x=>t(K(x,8))=='b'),b&&[1,2].some(z=>l.windows.includes(K(6,z)))]
 case 6:{let m=melody(g)
 return [m.every((n,i)=>n==g.score[3-i]),m[0]==g.score[0]&&m[3]==g.score[3]&&m[1]==1&&m[2]==1]}
 case 7:return [o&&g.boat?.lotus.join()==[55,87,111].join(),b&&l.bridges.filter(i=>road.has(i)).length>=3]
 case 8:return [o&&bends(p.slice(p.indexOf(caves[0]),p.indexOf(caves.at(-1))+1))>=3,o&&caves.length>=3&&l.bridges.filter(i=>road.has(i)).length>=3]
 case 9:return [b&&turn>=5,o&&l.of('l').length==8&&p.length==8]
 case 10:return [o&&p.length==7,o&&g.weather==1&&p.length==5&&p.filter(i=>a[i].w).length==2]
 case 11:return [b&&l.of('t').some(i=>a[i].old),b&&g.time==2&&lamps.length>=3&&caves.length>=2]
 }
}
// Discoveries work in any garden. Each corresponds to a generated detail.
export const finds=[
 ['水榭|Water pavilion','亭下开池|Water under a hall'],['梅坞|Blossom yard','三花相邻|Three adjacent bloom trees'],['蕉雨|Plantain rain','雨落芭蕉|Rain on plantain'],['石门|Stone gate','游廊穿山|Gallery through a cave'],['月映|Moon reflection','夜灯入水|Set a lantern on water at night'],['夹景|Framed','两窗隔水相望|Windows facing across water'],['听松|Pines','松间有亭|A hall next to a pine'],['冬渡|Winter crossing','雪中有桥|A bridge in snowfall'],['四时|Seasons','在同一园历四季|Visit four seasons in a garden'],['俯仰|Two views','俯瞰、步行各拍一张|Photograph on foot and from above'],['移花|Graft','旧树移入新宅|Graft an old tree'],['九曲|Winding','一条游廊拐三弯|Three turns in a gallery']
]
export function discover(g,l){
 const t=v=>l.of('t').filter(i=>g.a[i].v==v),a=g.a
 return [l.halls.some(i=>a[i].w),t(1).some(i=>near(i).filter(j=>t(1).includes(j)).length>=2),g.weather==1&&!!t(3).length,l.chains.some(p=>p.some(i=>a[i].t=='r')),g.time==2&&l.of('l').some(i=>a[i].w),l.windows.some(i=>l.windows.some(j=>X(j)==X(i)&&Z(j)>Z(i)+1&&cells.some(k=>X(k)==X(i)&&k>i&&k<j&&a[k].w))),l.halls.some(i=>near(i).some(j=>t(0).includes(j))),g.weather==2&&l.bridges.length>0,g.seen?.length==4,new Set(g.album.map(o=>o.walk)).size==2,l.of('t').some(i=>a[i].old),l.chains.some(p=>bends(p)>=3)]
}
