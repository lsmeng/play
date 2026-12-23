// The port and the two objects on a watch share one saved transmission.
// Pure rules: no DOM, wall clock, renderer, or randomness in input handling.
export const sites=[]
export const N=(n,f)=>Array.from({length:n},(_,j)=>f(j))
export const wrap=(j,n=3)=>(j%n+n)%n
export const pick=(s,a)=>a[wrap(s.signal,a.length)]
export const directions=['北|North','东|East','南|South','西|West']
export const copy=s=>JSON.parse(JSON.stringify({...s,log:undefined}))
// Breadth first hints on the actual state, including configurations reached by mistakes.
export function solve(s,rule){
 let todo=[[copy(s),[]]],seen=new Set()
 for(let [b,p] of todo){
  let key=JSON.stringify(b.v)
  if(seen.has(key))continue
  seen.add(key)
  if(seen.size>16000)break
  for(let id of rule.buttons(b)){
   let c=copy(b),o=rule.move(c,id)
   if(o==='win')return [...p,[id]]
   if(o&&o!=='mistake'&&o!=='spill'&&!seen.has(JSON.stringify(c.v)))todo.push([c,[...p,[id]]])
  }
 }
}
export function install(P,records,count){
 sites.forEach((r,j)=>{
  const i=30+j
  count[i]=2
  records[i]=[r.title,'',r.help,r.tip,r.end]
  P[i]={...r,init(s){s.signal=0;r.start(s)},path:s=>r.guide?r.guide(s):solve(s,r),name:(s,j,L)=>L(r.label(s,j)),prompt:(s,L)=>L(r.goal(s)),status:(s,L)=>r.meter(s,L)}
 })
}
// Numbers are the physical readings used to set up the next board. Name
// the measurement, and tell the keeper what it actually changes.
export const outputs=[
 ['供电环数|Rings','星钉码|Star code'],['左壶水位|Left head','管端数|Ends'],['门闩位|Bolt','锁轮码|Disc code'],['上镜行号|Mirror row','灯数|Lights'],['白极序号和|White index sum','空心锭号|Ingot no.'],
 ['尾音|Last note','梭槽数|Slots'],['左轮初值|Left start','日期码|Date code'],['独子位|Last peg','原扣数|Knots'],['原亮灯数|Initial lights','末蹄位|Final cell'],['出口格|Exit cell','末面号|Last face']
]
const effects=[
 ['航道定礁|Reef','浮标换序|Buoys'],['每拍排水|Drain','潮向|Surge'],['红灯相位|Sweep','闸位|Pins'],['正片图案|Print','负片图案|Negative'],['排队起点|Queue','银锭排位|Queue'],
 ['钟谱移调|Tune','倒谱移调|Reverse'],['金环偏移|Offset','金环偏移|Offset'],['绳长分布|Ropes','绳长分布|Ropes'],['亮灯时刻|Light on','巡更起点|Patrol'],['灯序偏移|Lamps','灯序偏移|Lamps']
]
export function transmission(ch,k,n,L){
 return L(outputs[ch][k])+' '+n+'　→　'+L(effects[ch][k])
}
export function pulse(s){
 let {v,i}=s
 return [
  ()=>v.filter(x=>x===0).length,()=>v[0],()=>v[0],()=>s.layout[1][1]+3,()=>v.reduce((a,x,j)=>a+(x>0?j+1:0),0),
  ()=>s.tunes.at(-1).at(-1)+1,()=>s.initialSignal,()=>s.faces.at(-1)+1,()=>s.initialSignal,
  ()=>s.keys.reduce((a,b)=>a+b,0),()=>s.pipes.filter(x=>(x&(x-1))===0).length,()=>s.extract?4+s.v.at(-1):s.v.flat().length,()=>v.filter(Boolean).length,()=>s.fake+1,()=>v.length,
  ()=>v[0]+v[1],()=>v.indexOf(1)+1,()=>s.w*s.h,()=>v.at(-1)+1,()=>s.end+1
 ][i]()
}
export function itinerary(ch,pair,signal=0){
 const [a,b]=pair,k=wrap(signal,2)
 const levels=[[1,2+k],[0,1+k],[1,k],[2,1+k],[2,1+k],[0,k],[1,1+k],[1,1+k],[2,1+k],[1,k]]
 let [ak,bk]=levels[ch]
 return [...(ch?[]:[[0,0]]),[a,ak],[30+ch,0],[b,bk],[30+ch,1],...([3,6,9].includes(ch)?[[20+ch,1]]:[])]
}
// I. Oil launch. Each pulse drives it to the nearest breakwater. A blackout
// removes the brakes on the three numbered buoys in the return passage.
export const bearing=(s,j)=>{
 let [pos]=s.v,trail=[],w=6
 for(;;){
  let x=pos%w+[0,1,0,-1][j],y=Math.floor(pos/w)+[-1,0,1,0][j]
  pos=y*w+x
  if(x<0||x>=w||y<0||y>=w||s.rocks.includes(pos))return trail
  trail.push(pos)
  if(!s.k&&s.buoys.includes(pos))return trail
 }
}
// A clamped float is sinking at the mouth of the pump intake. Dead
// directions do not move the tide. Time is measured in valid sailings.
export const buoyCell=27, sinkAfter=8
export const remaining=s=>s.k&&s.i===30&&!s.salvaged?Math.max(0,sinkAfter-s.moves):0
sites[0]={
 title:'引航灯|Pilot Light',
 middle:"全站断电。最后一束光打在连星仪背面，铅封下有人在求救。|Blackout. The beam falls on the back of the Star Loom. A distress call.",
 help:'船直行到堤岸或暗礁。浮标只在通电时能刹船。|Sail to the shore or a reef. Buoys stop you only before the blackout.',
 tip:'想好下一次从哪一列出发。金环是码头。|Think one stop ahead. The gold ring is the pier.',
 end:'船舱里没人。湿漉漉的座椅上放着两张一模一样的值班牌。|No crew. Two identical badges on a dripping seat.',
 start(s){
  s.rocks=s.k?[2,7,10,15,18,22,26,29]:[2,7,10,15,18,22,26,29,33-s.signal]
  s.buoys=s.k?pick(s,[[24,9,17],[14,27,6],[17,24,14]]):[13,4]
  s.v=[31,0,0];s.dock=5;s.salvaged=false
 },
 buttons:s=>[0,1,2,3],label:(s,j)=>directions[j],
 goal:s=>s.v[1]===s.buoys.length?'航灯齐了。把船停进右上方的金环。|All lit. Dock in the gold ring at top right.':remaining(s)?'停电！浮标不停车。依次穿标。可绕航穿过红救生圈，抢回泵房泄水轮。|Blackout! Cross buoys in order without stopping. Optional: sail over the life ring for a drain wheel.':s.k?'停电了！备用灯刹不住船。按序穿过浮标，借礁石停车。|Blackout! No brakes at buoys. Cross in order. Reefs stop you.':
 s.v[2]?'捞到了！瓶里是近岸航图。继续点亮浮标。|A shortcut chart! Now light the buoys.':
 s.v[1]?'左舷有求救瓶！绕去捞瓶，可换一条较短的返航线。|Distress bottle to port! Detour to chart a shorter return route.':
 '点四边箭头引船。沿亮线依次点亮浮标，遇标会停。|Tap rim arrows. Follow lit lines to the buoys in order. Each stops you.',
 meter:(s,L)=>L('航灯　|Buoys　')+s.v[1]+' / '+s.buoys.length+(!s.k&&s.v[2]?L('　航图 ✓|   Chart ✓'):''),
 move(s,j){
  let road=bearing(s,j)
  if(!road.length)return
  if(remaining(s)&&road.includes(buoyCell))s.salvaged=true
  for(let x of road){
   if(x===s.buoys[s.v[1]])s.v[1]++
   if(!s.k&&x===12)s.v[2]=1
  }
  s.v[0]=road.at(-1)
  return s.v[1]===s.buoys.length&&s.v[0]===s.dock?'win':'move'
 },
 send:s=>s.v[2]?21:20
}
// II. After the second pulse the return tide reverses the bypass.
// Legacy saves finish their original sequence; a reset starts the new tide.
export const tideSide=s=>s.crossflow&&s.v[3]>=2?-1:1
export function forecast(s,id){
 const rise=s.rain[s.v[3]]
 if(!rise)return []
 return rise.map((n,j)=>Math.max(0,s.v[j]-(id===j?s.power:s.k&&wrap(id+tideSide(s))===j?2:0))+n)
}
export const overflow=(s,j)=>forecast(s,j).some(x=>x>6)
sites[1]={
 title:'逆潮泵|Backwash',
 help:'大字是本拍涨水，小字是下拍。红叉表示这一抽会漫堤。|Large numbers rise now, small ones next. A cross means this stroke would flood.',
 tip:'回泵第三拍起改抽左邻。第三或第四拍后，三井都不超四格即可提前退潮。|The bypass reverses on beat 3. Finish early on beat 3 or 4 with all wells at four or less.',
 middle:'水底露出一张支管图。接通半数管道就能蓄压，带回泵房抢在大潮前排险。|A bypass plan surfaces. Prime the pump at half flow to beat the flood.',
 end:'潮退后露出两只阀柄。隔了整整两臂，一个人够不着。|The water reveals two levers too far apart for one keeper.',
 start(s){
  s.crossflow=true
  s.rain=(s.k?[[2,3,2],[2,3,1],[1,3,2],[3,1,2],[3,2,1]]:[[1,1,2],[3,1,0],[0,3,2]]).map((a,t)=>N(3,j=>a[wrap(j+(s.k?(s.signal===5?0:(t%2)):s.signal-4))]))
  s.valve=!!s.watch?.valve;s.v=s.k?[4,3,5,0]:[3,4,3,0];s.power=s.k?(s.watch?.boost?5:4):s.signal||4
 },buttons:()=>[0,1,2],label:(s,j)=>j===99?'泄水|Vent':['左井|Left','中井|Middle','右井|Right'][j].split('|').map(x=>x+' → '+forecast(s,j).join(' · ')).join('|'),
 goal(s){
  if(s.spill)return '漫堤了。撤回这拍，若全是叉，再退一拍。|Overflow! Undo. If all are crossed, undo again.'
  if(!s.k)return '点井抽四格，再按大字涨水。勿超六格。小字看下拍，避开红叉。|Drain four, then add large numbers. Max six. Small numbers are next. Avoid crosses.'
  let right=tideSide(s)>0
  return '抽 '+s.power+' 格，'+(right?'右':'左')+'邻减二，首尾相接。勿超六。'+(s.crossflow?(right?'第三拍转向。':'全井不超四可早退。'):'')+'|Drain '+s.power+' plus 2 to the '+(right?'right':'left')+' (wrap). Max 6.'+(s.crossflow?(right?' Reverses on beat 3.':' All ≤4 to end early.'):'')
 },
 meter:(s,L)=>L('潮拍　|Surge　')+s.v[3]+' / '+s.rain.length+'　'+s.v.slice(0,3).join(' · '),
 move(s,j){
  if(!s.rain[s.v[3]]||s.spill)return
  if(j===99){
   if(!s.valve)return
   s.valve=false
   for(let z=0;z<3;z++)s.v[z]=Math.max(0,s.v[z]-2)
   return 'move'
  }
  if(![0,1,2].includes(j))return
  const next=forecast(s,j)
  s.v.splice(0,3,...next)
  if(next.some(x=>x>6)){s.spill=true;return 'spill'}
  s.v[3]++
  return s.v[3]===s.rain.length||s.crossflow&&s.k&&s.v[3]>=3&&Math.max(...next)<=4?'win':'move'
 },send:s=>s.v[0]+s.v[2]
}
// III. The visitor checks two lanes one beat ahead. Slip or sidestep.
// A heavy load must use the lever under each hatch before going on.
export function watchman(s,t=s.v[2]){
 if(s.v[4]===2)return Array(7).fill(3)
 return N(7,x=>wrap((x*3+Math.floor(x/2)+[0,2,1,3,0,1][t%6]+s.signal),4))
}
sites[2]={
 title:'门外人|The Visitor',
 help:'红叉预告下一眼。移动和等待各走一拍，摇铃不走拍。|Red marks the next sweep. Moving or waiting costs a beat. Ringing costs none.',
 tip:'红灯只管落脚点。绕开来客，也可以等灯移开。|Only the landing matters. Change lanes or let the light pass.',
 middle:'脚步停了。门缝里塞进一枚锁轮，上面刻着「别把我留在外面」。|Footsteps stop. A disc slides under the door. “Do not leave me outside.”',
 end:'我把木闩推到底。另一面，传来一模一样的落闩声。|I shoot the bolt. On the other side, the same bolt falls.',
 start(s){s.v=[0,1,0,0,+(s.k&&s.signal===6)];s.hatches=s.k?[[2,wrap(s.signal)],[4,wrap(s.signal+1)]]:[]},
 buttons:s=>s.v[4]===1?[0,1,2,3,4]:[0,1,2,3],label:(s,j)=>['上移|Up','向右|Right','下移|Down',watchman(s)[s.v[0]]===s.v[1]?'等待会被发现|Waiting is unsafe':'等一拍|Wait','摇铃|Ring'][j],
 goal:s=>s.spill?'来客发现了你。撤回一步，换条路。|Spotted! Undo and slip away.':s.v[4]===2?'来客转身了。这一步安全，踩环或前进！|He turned away! One safe move.':s.v[4]===1?'踩两枚铜环再到右端。避开红灯，摇铃可换一步安全。|Touch both rings then exit right. Avoid red. Ring once for a safe move.':s.k?'运轮到右端。依次踩两枚铜环，避开红灯。|Carry the disc right via both rings. Avoid red.':'门外有人！把木闩送到右端，别落在红灯上。沙漏能等一拍。|Get the bolt to the right. Avoid red. The hourglass waits a beat.',
 meter:(s,L)=>L('走廊　|Passage　')+s.v[0]+' / 6'+(s.k?L('　闸　|   Pins ')+s.v[3]+' / 2':''),
 move(s,j){
  if(s.spill)return
  if(j===4){if(s.v[4]!==1)return;s.v[4]=2;return 'move'}
  let [x,y,t,k]=s.v
  if(j===1)x++;else if(j!==3)y+=j-1
  if(y<0||y>2||x>6||x>(s.hatches[k]?.[0]??6))return
  if(watchman(s)[x]===y){s.spill=true;return 'spill'}
  if(s.hatches[k]?.join()===x+','+y)k++
  s.v=[x,y,(t+1)%6,k,s.v[4]===1?1:0]
  return x===6?'win':'move'
 },send:s=>s.v[1]+1
}
// IV. Optical masks share an aperture. Two crossed filters transmit light again.
export const masks=[0x3810,0x4442,0x8621,0xc084,0x0518,0x2086,0x1480,0x89a0]
export const printMask=s=>s.v.reduce((a,x,j)=>!x?a:s.k?a^masks[j]:a|masks[j],0)
const bits=x=>x.toString(2).split('1').length-1
sites[3]={
 title:'暗箱|Afterimage',
 help:'小窗里的四乘四孔位与大窗对应。再点一次抽回遮片。|The miniature patterns map to the big window. Tap again to retract.',
 tip:'先找只有一张片能盖住的孔。反相时同孔叠两片会抵消。|Start with a unique hole. In negative mode a pair of masks cancels.',
 middle:'投影里有两个人。从墙边取下灯阵，试着把他们的影子分开。|Two figures. Take the lamp array off the wall to split their shadows.',
 end:'一张辞呈，压在两个人的影子下。落款是母亲。|A resignation under both shadows. Mother signed it.',
 start(s){
  s.v=N(s.k?8:6,()=>0)
  s.pattern=pick(s,s.k?[[2,4,5,7],[0,1,3,4,6],[0,1,2,5,7]]:[[0,1,4],[0,3,5],[1,2,3]])
   .reduce((a,j)=>s.k?a^masks[j]:a|masks[j],0)
 },buttons:s=>s.v.map((_,j)=>j),label:(_,j)=>'遮片 '+(j+1)+'|Mask '+(j+1),
 goal:s=>s.k?'负片反相。让金圈内全暗、圈外全亮。两层重合会透光。|Black out only the gold rings. Double overlap transmits light.':'点两侧遮片，遮暗所有金圈，别遮住圈外的光。|Tap masks on either side. Shade only the gold rings.',
 meter:(s,L)=>L('吻合　|Match　')+(16-bits(s.pattern^printMask(s)))+' / 16',
 move(s,j){s.v[j]^=1;return printMask(s)===s.pattern?'win':'move'},send:s=>bits(printMask(s))
}
// V. Every crossing needs a hand on the tiller. The hollow ingot can
// occupy the second seat, travelling on its own on the return.
export const load=s=>s.weights.reduce((a,w,j)=>a+(s.v[1]>>j&1?w:0),0)
sites[4]={
 title:'吃水线|Draft',
 help:'点岸上的牌登艇，再点船。艇在对岸，必须带一枚牌把船送回来。|Select tokens on this bank and tap the boat. Return with a token.',
 tip:'让轻的来回接人。空心银只算一格，末班也要送过岸。|One light passenger can ferry the others. The ingot weighs one and must cross too.',
 middle:'最后一班压得太深。秤台上有一锭空心银，能用它把空船送回来。|The last boat rides too low. A hollow ingot on the scales can return it.',
 end:'他们全上了岸。船底还贴着一张从未撕过的回程票。|Everyone reached shore. An unused return ticket is stuck to the keel.',
 start(s){s.weights=s.k?[2,3,4,5,1]:[1,2,3,4];s.v=[0,0,0];s.max=s.k?6:5;s.weights.push(...s.weights.splice(0,wrap(s.signal,s.weights.length)))},
 buttons:s=>[...s.weights.keys(),9],
 label:(s,j)=>j===9?'开船|Sail':'载重 '+s.weights[j]+'|Load '+s.weights[j],
 goal:s=>s.k?'空心银重一格。每航最多两枚、总重六格。把全部送到右岸。|Silver weighs one. Ferry all right, two per trip, six weight max.':'点牌上艇，点船横渡。每趟一至两枚，最多五格重，全送到右岸。|Pick one or two tokens, then tap the boat. Ferry all right. Five weight max.',
 meter:(s,L)=>L('吃水　|Draft　')+load(s)+' / '+s.max+L('　到岸　|   Safe ')+bits(s.v[0]),
 move(s,j){
  let [bank,crew,side]=s.v
  if(j===9){
   if(!crew||load(s)>s.max)return
   s.v=[bank^crew,0,1-side]
   return s.v[0]===(1<<s.weights.length)-1?'win':'move'
  }
  if((bank>>j&1)!==side||bits(crew^1<<j)>2)return
  s.v[1]^=1<<j;return 'move'
 },send:s=>s.moves
}
// VI. A two-part musical score. The clock barrel supplies one hand,
// the keeper has to strike the empty beats of the other. No sound required.
export function echo(s,n=s.v[0]){
 let j=s.k?s.score.length-1-n:n
 return s.score[j]
}
sites[5]={
 title:'隔岸应钟|Counterpoint',
 help:'滚筒自己敲金点，只补玉色缺口。敲早了也可以等下一圈。|Gold notes play themselves. Fill only jade holes. You can wait for another turn.',
 tip:'看金针和亮起的那一列。左低右高，中间是和声。|Watch the needle and lit column. Low left, high right, chord in the middle.',
 middle:'梭子卡在两句之间。让两队换岸，听听反过来会唱什么。|A shuttle sticks between verses. Swap banks and hear the song in reverse.',
 end:'倒着听完，这段旋律才完整。母亲一直在和三年前的我合奏。|Backwards it is whole. Mother was playing a duet with me three years ago.',
 start(s){
  s.score=N(s.k?10:8,j=>wrap([0,2,1,1,0,1,2,0,2,1][j]+s.signal))
  s.v=[0];s.beat=0;s.clock=0;s.period=.93
 },
 label:(_,j)=>['低钟|Low','和声|Chord','高钟|High'][j],
 goal:s=>s.k?'梭子换岸，金针倒走。等金针扫到空圈那一列，敲对应的钟（上左、下右）。|The needle runs backwards. Strike the bell as it reaches the empty ring.':'金针扫到空圈那一列时，从上到下对应左、中、右钟。错过可以等下一圈。|When the needle crosses the hollow ring, tap that row’s bell. It loops.',
 meter:(s,L)=>L('应答　|Answer　')+s.v[0]+' / '+s.score.length,
 move(s,j){
  if(s.beat!==s.v[0])return
  if(j!==echo(s))return 'mistake'
  return ++s.v[0]===s.score.length?'win':'move'
 },
 guide:s=>N(s.score.length-s.v[0],j=>[echo(s,s.v[0]+j)]),
 send:s=>s.score.reduce((a,b)=>a+b,0)
}
// VII. Command tape. A key translates today's valve immediately and the
// other one after a delay. A notch only opens when both valves agree.
export function advance(s,[a,b],id,old){
 return [wrap(a+id-1,5),wrap(b+(s.k?-1:1)*(old-1),5)]
}
sites[6]={
 title:'隔年闸|Time Lock',
 help:'金针响应现在的手，玉针照着下方的录音带动作。按圆点等待。|Gold moves now. Jade follows the tape below. Use the dot to wait.',
 tip:'先把玉针未来需要的动作录进去，再让金针就位。首尾相通。|Record jade’s move first, then steer gold. The rails wrap.',
 middle:'两只手同时留下水印。翻出移字盘上被撕掉的那一天。|Two wet prints appear. Find the missing date.',
 end:'三年前那一刻，是我在另一边推了第二把闸。|I was the second pair of hands three years ago.',
 start(s){
  s.v=[2,2,0,...N(s.k?3:2,()=>1)]
  s.pins=(s.k?[[2,4],[0,2],[3,3]]:[[1,2],[2,4],[0,3]]).map(([a,b])=>[wrap(a+s.signal,5),b])
 },buttons:()=>[0,1,2],label:(_,j)=>['左|Left','等|Wait','右|Right'][j],
 goal:s=>s.k?'玉针慢三拍且反向。让两针同时压进各自的环，连开三闸。|Jade is three beats late and reversed. Put both pins in their rings.':'金针听令，玉针慢两拍。让两针同时进入各自的环。圆点等一拍。|Jade echoes gold two beats later. Reach both rings at once. Dot waits.',
 meter:(s,L)=>L('开闸　|Gates　')+s.v[2]+' / 3　'+s.v.slice(3).map(j=>'←·→'[j]).join('  '),
 move(s,j){
  let [x,y,k,a,...t]=s.v,[p,q]=advance(s,[x,y],j,a)
  if(p===s.pins[k][0]&&q===s.pins[k][1])k++
  s.v=[p,q,k,...t,j]
  return k===3?'win':'move'
 },send:s=>s.v[0]+s.v[1]
}
// VIII. Consume one rope at a time. Adjacent cuts on a davit make
// the second line run an extra notch. Bad lists can be undone in one tap.
export function drop(s,j){
 let n=s.lines[j],side=j%2
 return n+(s.k&&s.v[3]===side?1:0)
}
sites[7]={
 title:'断索|Davit',
 help:'数字是缆长。两艇落差超过三格或降过水面就会翻船。|Numbers give lengths. Do not pass the water or let the gap exceed three.',
 tip:'先用短绳留下余量。注意可用绳长之和与下方的余量。|Use short ropes for headroom. Compare remaining rope with depth.',
 middle:'吊臂发出断裂声。绳结会卡死滑轮，先清掉缆扣。|A davit cracks. Clear the knots before they jam the winch.',
 end:'艇从两面落到同一片海里。一个座位还留着体温。|Both boats touch the same sea. One seat is still warm.',
 start(s){
  s.lines=pick(s,s.k?[[1,3,3,2,2,1,3,3],[2,1,1,3,3,3,3,2],[3,2,3,3,1,3,2,1]]:
       [[4,1,2,4,3,2,1,3],[1,4,4,2,3,3,2,1],[4,4,3,2,1,1,2,3]])
  s.reserve=!s.k
  s.v=[0,0,0,-1];s.depth=s.k?10:9
 },
 buttons:()=>N(8,j=>j),label:(s,j)=>'放下 '+drop(s,j)+' 格|Drop '+drop(s,j),
 goal:s=>s.spill?'吊艇失衡或放过头了。撤回最后一刀。|Unbalanced or too low. Undo the last cut.':s.k?'连割同侧多降一格。两艇各降十格，落差不超三。|Consecutive cuts on one side add one. Drop both ten. Max gap three.':s.reserve?'各降九格，落差不超三。每艇留一根缆，长缆要借落差。|Lower both nine. Keep one line per side. Gap at most three.':'两边各降九格，落差不超三。|Lower both nine. Max gap three.',
 meter:(s,L)=>L('距水　|Depth　')+[s.depth-s.v[0],s.depth-s.v[1]].join(' / '),
 move(s,j){
  if(s.spill||s.v[2]>>j&1)return
  s.v[j%2]+=drop(s,j);s.v[2]|=1<<j;s.v[3]=j%2
  let [x,y,k]=s.v
  if(Math.abs(x-y)>3||s.reserve&&((k&85)===85||(k&170)===170)||x>s.depth||y>s.depth||k===255&&Math.min(x,y)<s.depth){s.spill=true;return 'spill'}
  return x===s.depth&&y===s.depth?'win':'move'
 },send:s=>s.v[3]+s.moves
}
// IX. Interview the voices at the door. The lamp is dark before first light.
// On patrol a runner can travel exactly one pier per minute, in either direction.
export const voices=['报务员|Radio','引水员|Pilot','守门人|Keeper','摆渡人|Ferryman']
const minute=x=>String(x).padStart(2,'0')
export function claim(s,j){
 let [a,b]=s.calls[j]
 return !s.k?'「我在零点 '+a+' 分看见了灯。」|“I saw the lamp at 00:'+minute(a)+'.”':
 '「零点 '+a+' 分，我在 '+b+' 号码头。」|“At 00:'+minute(a)+' I was at pier '+b+'.”'
}
sites[8]={
 title:'第四声敲门|Four Knocks',
 help:'问完四个人才能指认。点四扇传声窗逐个询问。找出不可能的证词，选中来客后按红钮。|Hear all four first. Select the impossible witness and press red.',
 tip:'第一次亮灯以前看不见灯。巡更时，从起点向两边走，距离不能超过分钟数。|No light before switch-on. A patrol can cover at most one pier per minute.',
 middle:'坏掉的报时器响了四次。最后一个来客坚持说巡更马会给他作证。|Four knocks. The last voice asks for the night patrol’s record.',
 end:'门缝下滑进半张报单。第一行写着「艇已靠岸」。|Half a telegram slides under the door. “The boat made port.”',
 start(s){
  s.v=[-1,0];s.bad=wrap(s.signal+1,4)
  s.origin=s.k?wrap(s.signal,5)+4:3+s.signal
  s.calls=N(4,j=>s.k?[j+1,s.origin+(j%2?-1:1)*(j+1+(j===s.bad?2:0))]:[s.origin+(j===s.bad?-2:[2,1,4,0][j]),0])
 },
 label:(_,j)=>j===4?'揭穿|Accuse':voices[j],
 goal:s=>s.spill?'他说的有可能。撤回指认，核对时间。|Possible. Undo the accusation and check the time.':s.v[0]<0?'点窗问完四人，再选说谎的人，按红钮。|Interview all four. Select the liar and press red.':claim(s,s.v[0]),
 meter:(s,L)=>(s.k?L('零点从 |Start at ')+s.origin+L(' 号码头，每分一站|, one pier/min'):L('首次亮灯　|Light on　')+'00:'+minute(s.origin))+'　'+bits(s.v[1])+'/4',
 move(s,j){
  if(s.spill)return
  if(j!==4){s.v=[j,s.v[1]|1<<j];return 'move'}
  if(s.v[1]!==15)return
  if(s.v[0]===s.bad)return 'win'
  s.spill=true;return 'spill'
 },
 guide(s){
  let list=N(4,j=>j).filter(j=>!(s.v[1]>>j&1)&&j!==s.bad)
  return [...list,s.bad,4].map(j=>[j])
 },send:s=>s.bad+1
}
// X. Spring launcher. One 120 Hz integrator for the ball, the lift
// stroke and the rebound. The payload continues to fall after a miss.
import {ball,spin,R} from './gravity.js'
export const angleOf=(j,k)=>(j-2)*(k&&Math.abs(j-2)===2?.234:.178)
export const sensor=j=>[-1.68,-.87,0,.87,1.68][j]
// The return springs kick harder at the two ends, banking off the wall.
// Translate both the contact plane and the rest position by the carriage offset.
export function carriage(s,n=s.v[1]){
 if(!s.rail||n>=s.seq.length)return 0
 const target=s.seq[n]-2
 if(Math.abs(target)===2)return s.k?0:Math.sign(target)
 if(!target)return n%2?1:-1
 return s.k?Math.sign(target):-Math.sign(target)
}
function reseat(s){
 s.base=carriage(s)*.84
 s.shot=ball(s.base,-1.4+R);s.air=s.lift=0
}
export function launch(s,dt=1/120){
 let b=s.shot
 if(!s.air||s.won)return
 let a=angleOf(s.v[0],s.k),nx=Math.sin(a),ny=Math.cos(a)
 // A motor pushes the rubber-faced bat 7 cm, then retracts.
 let speed=s.air<=2?4.83:0
 s.lift=speed?s.lift+speed*dt:Math.max(0,s.lift-.006)
 s.air++
 b.v-=9*dt;b.x+=b.u*dt;b.y+=b.v*dt
 let d=nx*(b.x-(s.base||0))+ny*(b.y+1.4)-s.lift
 if(d<R&&speed){
  let impulse=1.806*(speed-b.u*nx-b.v*ny)
  b.u+=impulse*nx;b.v+=impulse*ny
  b.x+=(R-d)*nx;b.y+=(R-d)*ny
  b.wz=-4.6*nx;b.bumps++
 }
 spin(b,dt)
 if(Math.abs(b.x)>2.19-R){b.x=Math.sign(b.x)*(2.19-R);b.u*=-.81;b.wz+=b.v*.23;b.bumps++}
 if(b.y>1.96-R){
  b.y=1.96-R;b.v*=-.57;b.bumps++
  if(Math.abs(b.x-sensor(s.seq[s.v[1]]))<.374){
   s.v[1]++;s.spark=true
   if(s.v[1]===s.seq.length){s.won=true;return 'win'}
   return 'hit'
  }
 }
 if(b.y< -1.47){
  reseat(s)
  return 'return'
 }
}
sites[9]={
 title:'归港弹床|Homebound',
 help:'五枚弹键改变撞击角。瞄准上方亮孔。弹珠会从底部重新落座。|The five keys change impact angle. Aim for the lit port. Wait for the ball to reseat.',
 tip:'斜角越大飞得越远。第二程暗号从右边读。|Wider angles carry farther. Read the return code from the right.',
 middle:'珠子敲醒了六面匣。只有把它翻过每一道棱，才能让两个我同时开门。|The cube stirs. Roll over each edge to let us open the door together.',
 end:'我听到自己的钥匙落在门外。海水正沿着楼梯一级一级退下去。|I hear my keys on the other side. The sea recedes one stair at a time.',
 start(s){
  s.v=[2,0];s.rail=true
  s.seq=N(s.k?5:3,j=>wrap([1,3,2,0,4][j]+s.signal,5))
  reseat(s)
 },
 label:(s,j)=>'弹板 '+(j+1)+'|Bat '+(j+1),
 goal:s=>s.k?'回航反接。看珠子与亮孔的偏差。两端强弹键可借墙反弹。|Reversed keys. Aim from the ball. Outer keys bank off the walls.':'从珠子瞄准亮孔。中键直上，左右键各偏一格、两格。|Aim from the ball. Centre goes straight. Side keys shift one or two lanes.',
 meter:(s,L)=>L('港灯　|Lamps　')+s.v[1]+' / '+s.seq.length+(s.air?L('　飞行中|   In flight'):L('　起点 |   Start ')+(3+carriage(s))),
 move(s,j){if(s.air)return;s.v[0]=s.k?4-j:j;s.air=1;s.spark=false;return 'move'},
 guide:s=>s.seq.slice(s.v[1]).map((j,n)=>{
  const angle=j-carriage(s,s.v[1]+n)
  return [s.k?4-angle:angle]
 }),send:s=>s.seq[0]
}
