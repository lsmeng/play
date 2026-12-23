export const names=['河口旧街|First embers','漂冰滩|Ice crossing','修院病坊|The infirmary','盐穴下城|Hollow ground','黑邮局|Dead letters','三钟台|Three bells','北墙|North wall','缆索港|Cable port','无灯巷|Blackout','焦木场|Firebreak','围场外|Parley','泄洪闸|The thaw']
export const wards=['煤栈|Coal yard','医馆|Hospice','磨坊|Mill','温室|Gardens','工场|Works','炭窑|Kilns']
export const days=[8,8,8,8,8,8,8,8,9,9,9,9]
export const day=s=>days.slice(0,s.c).reduce((a,b)=>a+b,1)+s.d
export const rand=(n,k)=>{let x=Math.imul(n+7381,998243)+Math.imul(k+324,213417);x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);return ((x^(x>>>16))>>>0)/4294967296}
export const num=(s,k,n=6)=>Math.floor(n*rand(s.seed+day(s)*137,k))
export function start(seed=73,diff=1,c=0,mode=0){
 return {seed,diff,c,mode,d:0,coal:8,food:9,pop:100,cold:[0,0,1,0,1,0],snow:[0,0,0,1,0,0],path:[],clear:-1,escorted:0,wins:0,renown:0,letters:[],perks:[0,0,0,0,0],losses:0,record:[],status:'play'}
}
// Families who leave with salvage do not come back when the hospice heals.
export const homes=s=>100-s.letters.reduce((n,v)=>n+2*v,0)
export const allies=s=>s.c>0&&!s.single&&s.letters[s.c-1]===0
// Three visits, a different rule each time. On the other nights, the last hearth
// can shelter a street for two nights or supply the rest of the city.
export const mission=s=>s.c>0&&(s.d===0||s.d===3||s.d===days[s.c]-1)
export const required=s=>s.c?(s.diff===0?1:2):0
export const convoy=s=>s.c>0&&!mission(s)&&!cutOff(s)
export function weather(s){
 const early=!s.c&&s.d<2,phase=Math.floor(s.d/3)
 const ice=(s.c===1||s.c>1&&s.c<11&&[2,5].includes(s.d)||s.c===0&&s.d>=3&&s.d<6)
 let snow=Array(6).fill(0)
 for(let j=0;j<(early?1:2+Number(s.c>=1)+Number(s.c>=4&&s.c<11)+Number(s.d%3===2||s.diff===2)+Number(s.c>3&&s.c<11&&s.diff===2&&s.d%2===1));j++)snow[num(s,12+j)]++
 if(!s.c&&[2,5,7].includes(s.d)||s.c&&[2,5].includes(s.d)){
 // Two simultaneous drifts: a shovel alone cannot protect both roofs.
 let roof=num(s,47),other=(roof+3)%6
 snow[roof]=Math.max(snow[roof],s.c?3:4)
 snow[other]=Math.max(snow[other],s.c||s.d===2?3:4)
 }
 let flag=early?[1,4][s.d]:num(s,5),wind=early?-1:num(s,7)
 if(allies(s)&&s.c===5&&s.d%2===0)wind=-1
 if(allies(s)&&s.c===9)snow[snow.indexOf(Math.max(...snow))]--
 if(wind===flag)wind=(flag+1)%6
 const depot=num(s,90),other=(flag+1+num(s,91,5))%6
 return {depot,other,ice,snow,flag,wind,phase,storm:s.d===days[s.c]-1,bridge:s.mode===1&&s.d>1?num(s,80,3):s.c?num({...s,d:0},9,3):1}
}
export function near(a,b,w){
 return Math.abs(a-b)===1&&Math.floor(a/3)===Math.floor(b/3)||Math.abs(a-b)===3&&(w.ice||a%3===w.bridge)
}
// A supply interruption replaces the nightly delivery with recoverable heat.
export const cutOff=(s,d=s.d)=>d===2||d===5||d===days[s.c]-1
export const ember=s=>cutOff(s)?s.last?.path.at(-1)??-1:-1
export function tomorrow(s){
 if(s.d+1>=days[s.c])return null
 const t={...s,d:s.d+1}
 return {...weather(t),short:cutOff(t),fire:cutOff(t)?s.path.at(-1)??-1:-1}
}
export function cost(s,p=s.path,w=weather(s)){
 return p.length-Number(p[0]===ember(s))+Number(p.includes(w.wind))*effects(s).wind+(p.length===4?1:0)+(s.mode===1&&p.length>2&&s.d%3!==0?1:0)
}
export function select(s,i){
 if(s.status!=='play')return false
 let p=s.path,k=p.indexOf(i)
 if(k>=0){s.path=p.slice(0,k);return true}
 if(p.length>=4||p.length&&!near(p.at(-1),i,weather(s))||cost(s,[...p,i])>s.coal)return false
 p.push(i);return true
}
export const cadence=[0,5,3,2]
export const capacity=[3,3,3,3,2]
export function effects(s){
 return {heal:2+Math.min(3,s.perks[2])+Number(allies(s)&&s.c===3),
  clear:allies(s)&&s.c===4?2:1, fall:9-2*(s.perks[3]||0), freeze:(allies(s)&&s.c===7?3:4)-(s.perks[4]||0),
  wind:Number(!(allies(s)&&s.c===2))}
}
// An escort starts where a solved mission's heat line ends. The player picks
// the departure bank and can stage a transfer at a second hearth tomorrow.
export const needsEscort=s=>s.c>0&&s.diff>0&&s.escorted===0
export const launch=s=>s.d===3||s.c>0&&s.d===0
export function freight(s){
 return {food:Number(s.d<3||s.diff===2),coal:Number(s.d>=3)+(s.mode===1?2:0)}
}
export function escort(s,solved=s.done){
 const p=s.path,end=p.at(-1)
 if(s.escort){
  const {at,to,left}=s.escort,moving=p[0]===at
  if(moving&&p.includes(to))return {arrived:true}
  if(left===1)return {lost:true}
  return {next:{at:moving?end:at,to,left:left-1}}
 }
 if(launch(s)&&(!s.c||solved)&&p.length)
  return {next:{at:end,to:(end<3?3:0)+num(s,108,3),left:2}}
 return {}
}
// If even one affordable itinerary can meet both objectives, the contract
// stands. Failure at the separate mission never disables a charter.
const options=new Map()
export function excused(s,w=weather(s)){
 if(s.c<2)return false
 let key=[s.c,w.ice,w.bridge,w.flag,w.wind].join(':')
 let paths=options.get(key)
 if(!paths){
  paths=[]
  function visit(path){
   if(path.includes(w.flag)&&charter({...s,path}))paths.push(path)
   if(path.length<4)for(let i=0;i<6;i++)if(!path.includes(i)&&(!path.length||near(path.at(-1),i,w)))visit([...path,i])
  }
  visit([]);options.set(key,paths)
 }
 return !paths.some(p=>cost(s,p,w)<=s.coal)
}
export function forecast(s,ok=0,solved=s.done){
 const w=weather(s),p=s.path,hot=i=>+p.includes(i)
 const cold=s.cold.map((n,i)=>hot(i)||s.shelter?.[i]>0?0:Math.min(3,n+1))
 const shelter=cold.map((_,i)=>Math.max(0,(s.shelter?.[i]||0)-1))
 if(convoy(s)&&p.length&&p.at(-1)!==w.other)shelter[p.at(-1)]=2
 const snow=s.snow.map((n,i)=>i===s.clear?0:n+w.snow[i])
 if(hot(4)){let j=snow.indexOf(Math.max(...snow));snow[j]=Math.max(0,snow[j]-effects(s).clear)}
 const freeze=cold.filter(n=>n>=3).length,fall=snow.filter(n=>n>=4).length
 let coal=s.coal-cost(s)+2*hot(0)+2*hot(5)+Number(!cutOff(s))
 let food=s.food+3*hot(2)+3*hot(3)-3-(w.storm?1:0)
 if(allies(s)){
 if(s.c===1&&s.d%3===0)coal++
 if(s.c===6&&s.d%3===0)food+=2
 if(s.c===8&&s.d%2===0)coal++
 if(s.c===10&&s.d%2===1)food++
 if(s.c===11&&s.d%2===0)coal++
 }
 const trip=escort(s,solved)
 if(trip.arrived){const gain=freight(s);food+=gain.food;coal+=gain.coal}
 const bonus=charter(s)
 const waived=excused(s,w)
 const penalty=s.c>=2&&!bonus&&!waived?(w.storm?8:3):0
 const stranded=trip.lost?(s.diff===0?4:10):0
 if(s.c&&ok>0&&bonus){if([1,8,10].includes(s.c))food+=2;else coal++}
 if(s.c>=3&&s.d%2===1)food--
 if(s.d>=4&&s.d<7&&s.letters[s.single?0:s.c]===0)food--
 if(s.c>=5&&s.d%3===0)coal--
 if(s.c>=7&&w.storm&&s.diff===2)food--
 if(s.diff===0) {coal++;food++}
 if(s.diff===2&&s.d%2===0&&!cutOff(s)) {food--;coal--}
 if(convoy(s)&&p.at(-1)===w.other){coal+=2;food+=2}
 if(s.mode===2)food+=p.at(-1)===w.depot?2:-1
 if(s.mode===3&&hot(w.other))coal++
 if(s.perks[0]&&s.d%(cadence[s.perks[0]]||2)===0)coal++
 if(s.perks[1]&&s.d%(cadence[s.perks[1]]||2)===0)food++
 let trust=s.letters.filter(i=>i===0).length
 const heal=hot(1)*effects(s).heal,bad=ok<0?(w.storm?21:12)-Math.min(3,Math.floor(trust/3)):0
 const damage=freeze*effects(s).freeze+fall*effects(s).fall+Math.max(0,-food)*6+bad+penalty+stranded+(s.mode===3&&!hot(w.other)?2:0)
 const pop=Math.min(homes(s),s.pop+heal+(s.diff===0?1:0)-damage)
 const fx=effects(s)
 const causes={frost:fx.freeze,roof:fx.fall,hunger:Math.max(0,-food)*6,flag:bad,contract:penalty,stranded,second:s.mode===3&&!hot(w.other)?2:0}
 return {trip,waived,causes,before:s.pop,after:Math.max(0,pop),limit:homes(s),care:heal+Number(s.diff===0),shelter,snow,cold,pop,coal,food,fall,freeze,damage,heal,bad}
}
export function preview(s,solved=s.done){
 const w=weather(s)
 const ok=s.path.includes(w.flag)&&(s.c?!mission(s)||!!solved:!w.phase||s.path.length>=3)
 const f=forecast(s,ok?1:-1,solved)
 return {ok,f,pop:Math.max(0,f.pop),food:Math.max(0,Math.min(f.food,16)),coal:Math.max(2,Math.min(14,f.coal))}
}
export function night(s,solved){
 if(s.status!=='play'||!s.path.length)return
 const {ok,f,pop,food,coal}=preview(s,solved)
 delete s.sent;s.shelter=f.shelter
 if(f.trip.arrived)s.escorted=(s.escorted||0)+1
 if(f.trip.next)s.escort=f.trip.next;else delete s.escort
 if(mission(s)&&solved)s.calls=(s.calls||0)+1
 s.last={...f,ok,day:day(s),path:s.path}
 s.wins+=+!!ok;s.renown+=+!!ok;s.losses+=f.fall
 Object.assign(s,{pop,food,coal})
 s.cold=f.cold;s.snow=f.snow.map(n=>n>=4?0:n);s.path=[];s.clear=-1
 s.ruins=f.snow.map(n=>n>=4);s.d++
 if(s.pop<=0||(s.d>=6||s.d===4&&!s.escort)&&needsEscort(s))s.status='lost'
 else if(s.d===days[s.c])s.status=s.wins>=quota(s)&&(s.calls||0)>=required(s)?'won':'lost'
 else if(s.d===4)s.status='letter'
 return f
}
export const quota=s=>Math.min(days[s.c],3+s.diff+Number(s.c>=4&&s.diff>0)+(s.mode===3?2:0))
export function reply(s,i){
 const [grain,fuel,lives,stores,coal,price]=[
 [2,0,6,5,0,6],[1,2,8,7,0,5],[0,3,12,6,1,8],[4,0,9,2,4,4],
 [2,1,5,4,3,3],[1,1,4,0,6,4],[3,2,15,4,4,10],[3,0,10,6,2,7],
 [2,2,7,5,2,5],[0,4,11,1,6,6],[3,1,8,6,3,4],[1,0,9,7,0,7]][s.c]
 return i?{food:stores,coal,pop:-Math.min(price,s.pop-1)}:
 {food:-Math.min(grain,s.food),coal:-Math.min(fuel,Math.max(0,s.coal-2)),pop:Math.max(0,Math.min(lives,homes(s)-s.pop))}
}
export function answer(s,i){
 if(s.status!=='letter')return
 s.letters.push(i);s.status='play'
 for(const [k,n] of Object.entries(reply(s,i)))s[k]+=n
}
export function advance(s,i){
 if(s.status!=='won')return
 s.record.push([s.wins,s.pop,s.food,s.coal])
 if(s.c===11||s.single){s.status='end';return}
 s.perks[i]=Math.min(capacity[i],(s.perks[i]||0)+1)
 s.escorted=s.calls=s.d=s.wins=0;s.c++;s.status='play';s.coal=Math.max(5,s.coal);s.food=Math.max(5,s.food);s.pop=Math.min(homes(s),s.pop+5)
 s.snow=s.snow.map(n=>Math.max(0,n-2));s.cold=s.cold.map(n=>Math.max(0,n-1))
}

export const contracts=['','冰橇走两岸|Heat both banks','医馆先开门|Start at hospice','工场听地音|Heat the works','避开逆风口|Avoid wind','三钟齐鸣，恰好三街|Exactly 3 links','北墙两街|2 north wards','两座粮仓都开|Both food wards','暗行至多三街|Up to 3 links','炉火不进煤栈|Avoid coal yard','末站磨坊或温室|End on food','两岸各亮两街|2 on each bank']
export function charter(s){
 let p=s.path,n=p.filter(i=>i<3).length
 switch(s.c){
 case 1:return n>0&&n<p.length
 case 2:return p[0]===1
 case 3:return p.includes(4)
 case 4:return !p.includes(weather(s).wind)
 case 5:return p.length===3
 case 6:return n>=2
 case 7:return p.includes(2)&&p.includes(3)
 case 8:return p.length<=3
 case 9:return !p.includes(0)
 case 10:return [2,3].includes(p.at(-1))
 case 11:return n===2&&p.length===4
 default:return true
 }
}
