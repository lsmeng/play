import {inLane} from './corridor.mjs'
// Chapter-specific rules. Pure queries are shared by the HUD, the controller and tests.
export const rulesText=[
 '白帆湾|White Sails','单向桥|Drawbridge','盲降雷达|Radar','编队起飞|Tandem','热管|De-ice','防火线|Firebreak','静默|Sonar','横摇|Roll','救援工坊|Workshop','供电|Power','宽翼机|Wide load','撤离|Evacuation'
]
export const extraWords={
 rewind:'回卷|Rewind',noWire:'索已用尽|No wire',winding:'回卷中|Winching',wireFull:'拦阻索已就绪|Both ready',wireBusy:'等进场结束|Wait for trap',pump:'备用泵|Aux pump',
 bridge:'桥逆行|Reverse',silent:'声呐锁定|Detected',scan:'先识别|Scan first',pair:'等待僚机|Pair up',ice:'冻结|Frozen',blaze:'起火|Fire',wind:'横摇过大|High roll',power:'断电|No power',wide:'宽翼占用|Wide',closed:'已撤离|Sealed',hot:'冷却中|Cooling',fire:'甲板起火|Deck fire',alarm:'被发现，油量损失|Detected. Fuel penalty',hurt:'损伤|Damage',twin:'双机同步 +240|Tandem +240',bonus:'紧急接应 +320|Rescue +320',full:'请选择目标|Select a target',guide:'仅能为盘旋机引导|Select an orbiting plane',patch:'只能修受损机|Select damaged craft',anchor:'锁定服务|Locked',fix:'检修|Repair',eject:'复飞|Go around',shed:'弃载|Unload',quiet:'降噪|Baffle'
}
let between=(s,a,b)=>s.layout[a][0]<0!== (s.layout[b][0]<0)
export function init(s){
 let {l,w,plan}=s
 if(!l&&w)Object.assign(s,{wires:2,windUntil:0,aux:false})
 Object.assign(s,{cd:0,nextEvent:30-w*4,dir:1,shift:18-w*3,heat:'F',fire:[],fuse:0,noise:0,grid:0,twin:0,save:0,stage:0})
 for(let p of plan){
  if(l===0&&w>0){
   if(w===1&&[3,4,10,11].includes(p.i)){p.air=true;p.home=true;p.budget=40}
   if(w===2&&[5,6,7].includes(p.i)){p.air=true;p.home=true;p.budget=38;p.at=plan[5].at+(p.i-5)*4}
  }
  if(l===1){p.budget+=10;if(w===2&&p.i%4===1)p.a=false}
  if(l===2&&p.i%4!==0){p.air=p.mask=true;p.budget=p.i%3===1?26:45;p.home=p.i%3!==0}
  if(l===3){
   p.air=(p.i%3===2||p.i===plan.length-1&&p.i%3===0)
   p.home=p.air;p.paired=!p.air;p.budget=p.air?48:132
   if(p.i%3===1)p.at=plan[p.i-1].at+6+w*2
  }
  if(l===4&&!p.air){p.f=false;p.a=false;p.budget+=10}
  if(l===5&&p.i%3===0)p.home=p.air
  if(l===6&&w===2)p.at=Math.floor(p.at/14)*14
  if(l===7&&p.i%4!==0){p.air=true;p.home=true;p.budget=38-w*2}
  if(l===8&&p.i%3!==0){p.air=true;p.hurt=true;p.home=p.i%4!==1;p.budget=43}
  if(l===9&&p.i%3===1){p.air=false;p.home=false;p.f=true;p.a=true}
  if(l===10&&p.i%3!==1){p.type=2;p.wide=true;if(!p.air)p.f=true}
  if(l===11){
   s.seal='C'
   if(p.i>=plan.length-4){p.air=true;p.home=true;p.budget=38;p.at=plan[plan.length-5].at+15+11*(p.i-plan.length+4)}
  }
 }
}
function winchLock(s,k){
 if(s.windUntil>s.t&&(k==='R'||k==='E'&&!s.aux))return 'winding'
 if(s.wires===0&&k==='R')return 'noWire'
 return ''
}
export function rewind(s,aux,emit){
 if(s.wires==null||aux&&s.w!==2)return 'invalid'
 if(s.windUntil>s.t)return 'winding'
 if(s.wires===2)return 'wireFull'
 if(s.planes.some(q=>q.job?.kind==='land'))return 'wireBusy'
 if(aux){
  if(!s.spare)return 'empty'
  s.spare--;s.stats.spent=(s.stats.spent||0)+1
 }
 s.aux=aux;s.windUntil=s.t+(aux?4:9)
 s.orders++;emit(s,aux?'pump':'rewind');return ''
}
export function lock(s,p,k){
 if(s.wires!=null&&winchLock(s,k))return winchLock(s,k)
 if(s.clearAt>s.t&&inLane(k))return 'lifelineBusy'
 let a=p.loc
 switch(s.l){
 case 1:
  if(k!=='go'&&a!=='air'&&a!=='bay'&&between(s,a,k)&&((s.layout[k][0]>0?1:-1)!==s.dir))return 'bridge'
  break
 case 2:if(a==='air'&&p.mask)return 'scan';break
 case 3:if(k==='go'&&p.paired&&s.twin<=s.t&&!s.planes.some(q=>q!==p&&q.paired&&!q.job&&['C','D'].includes(q.loc)))return 'pair';break
 case 4:if(['A','F','C'].includes(k)&&s.heat!==k)return 'ice';break
 case 5:if(s.fire.includes(k)||k==='go'&&s.fire.includes(a))return 'blaze';break
 case 6:if(s.noise>=100||s.fuse>s.t)return 'silent';break
 case 7:if(a==='air'&&Math.abs(roll(s))>4)return 'wind';break
 case 8:if(p.hurt&&a!=='air'&&!['R','H','M'].includes(k))return 'repair';break
 case 9:if(k==='E'&&s.grid||['go','C','D'].includes(k)&&!s.grid)return 'power';break
 case 10:{
   let adjacent={F:'E',E:'F',C:'D',D:'C'}[k]
   if(adjacent&&s.planes.some(q=>q!==p&&(q.loc===adjacent||q.job?.to===adjacent)&&(q.wide||p.wide)))return 'wide'
  };break
 case 11:if(s.stage&&k===s.seal)return 'closed'
  if(s.stage>0&&a==='air'&&Math.abs(roll(s))>4)return 'wind'
  if(s.fire.includes(k)||k==='go'&&s.fire.includes(a))return 'blaze';break
 }
 return ''
}
export function special(s,p,emit,place){
 let {l,w,t}=s
 if(s.cd>t)return 'hot'
 switch(l){
 case 0:if(!p||p.loc!=='air'||p.job)return 'guide'
  if(!s.spare)return 'empty'
  s.stats.spent=(s.stats.spent||0)+1;s.spare--;p.due+=32;break
 case 1:s.dir*=-1;s.shift=t+15-w*2;s.cd=t+6+w;break
 case 2:if(!p?.mask)return 'guide'
  p.mask=false;s.cd=t+4+w*2
  if(p.due-t<12)p.due+=5
  break
 case 3:if(!p||!p.paired||p.job?.kind==='launch')return 'pair'
  if(!s.spare)return 'empty'
  s.stats.spent=(s.stats.spent||0)+1;s.spare--;p.paired=false;s.twin=0;break
 case 4:s.heat=place||['F','A','C'][(['F','A','C'].indexOf(s.heat)+1)%3];s.cd=t+2+w;break
 case 5:if(!s.fire.length)return 'empty'
  s.fire.splice(Math.max(0,s.fire.indexOf(place)),1);s.cd=t+6+w
  s.score+=45;if(!s.fire.length)s.nextEvent=t+29-w*6;break
 case 6:
  // Planning allows several orders before advance() resolves detection.
  if(s.noise>=100)return 'silent'
  s.noise=Math.max(0,s.noise-65);s.cd=t+19+w*3;break
 case 7:s.fuse=t+6;s.cd=t+28+w*3;break
 case 8:if(!p?.hurt||p.loc==='air'||p.job)return 'patch'
  p.hurt=false;p.home=true;s.score=Math.max(0,s.score-140);s.cd=t+9;break
 case 9:s.grid=1-s.grid;s.cd=t+8+w*4;break
 case 10:if(!p?.wide||p.job||['air','bay'].includes(p.loc))return 'full'
  p.job={kind:'fold',left:6,dur:6,to:p.loc};s.cd=t+8;break
 case 11:if(!s.stage){s.seal=s.seal==='C'?'H':'C';s.cd=t+1}
  else if(s.fire.length){s.fire.splice(Math.max(0,s.fire.indexOf(place)),1);s.cd=t+5}
  else{s.fuse=t+7;s.cd=t+14};break
 default:return 'invalid'
 }
 emit(s,'special',p);s.orders++;return ''
}
export function advance(s,emit){
 let {l,w,t}=s
 if(s.windUntil&&t>=s.windUntil){s.windUntil=0;s.wires=2;emit(s,'ready')}
 if(l===1&&t>=s.shift){s.dir*=-1;s.shift=t+18-3*w;emit(s,'switch')}
 if(l===3&&s.twin&&t>=s.twin){s.twin=0;let p=s.planes.find(q=>q.paired&&['C','D'].includes(q.loc)&&!q.job);if(p){p.paired=false;p.due=Math.min(p.due,t+9);emit(s,'latePair',p)}}
 if(l===4&&t>s.nextEvent){s.heat=['F','A','C'][Math.floor(t/17)%3];s.nextEvent=t+32-w*6;emit(s,'frost')}
 if(l===5&&t>=s.nextEvent){
  let chain=['E','F','R','H','A','C','D']
  let k=s.fire.length?(chain.indexOf(s.fire.at(-1))+1)%7:(Math.floor(t/7)+w)%7
  while(s.fire.includes(chain[k]))k=(k+1)%chain.length
  s.fire.push(chain[k]);emit(s,'fire',null,chain[k]);s.nextEvent=t+14-w*2
  if(s.fire.length>=4){s.end='lost';s.reason='fire'}
 }
 if(l===6){
  if(s.noise>=100){
   for(let p of s.planes)p.due-=12
   s.noise=23;s.fuse=t+6;emit(s,'alarm')
  }else s.noise=Math.max(0,s.noise-.089)
 }
 if(l===7&&w>0&&t%48===0)emit(s,'thunder')
 
 if(l===9&&w===2&&t%65===0){s.grid=0;s.cd=t+4;emit(s,'switch')}
 
 if(l===11){
  let stage=Math.floor((s.done+s.miss)*3/s.total)
  if(s.stage!==stage){s.stage=stage;emit(s,'switch');s.nextEvent=t+7}
  if(stage>=2&&t>s.nextEvent){
   let x=['F','A','R','E'].find(k=>!s.fire.includes(k));s.fire.push(x);emit(s,'fire',null,x)
   s.nextEvent=t+17-w*2
   if(s.fire.length>=4){s.end='lost';s.reason='fire'}
  }
 }
}
export function before(s,p,k,emit){
 if(s.wires!=null&&p.loc==='air'&&k==='R')s.wires--
 

 

 

 

 

 if(s.l===6)s.noise=Math.min(100,s.noise+(k==='go'?24:11)*(s.t%30<9+s.w*2?2:1))

 

 

 if(s.l===3&&k==='go'&&p.paired){
   if(s.twin>s.t){s.twin=0;s.score+=240;emit(s,'twin',p)}else s.twin=s.t+8
  }
}
export function blocked(s,k){
 if(s.wires!=null&&winchLock(s,k))return winchLock(s,k)
 if(s.clearAt>s.t&&inLane(k))return 'lifelineBusy'
 if(!s.layout[k])return ''
 if(s.l===11){
  if(s.stage&&k===s.seal)return 'closed'
  if(s.fire.includes(k))return 'blaze'
  if(s.stage&&k==='R'&&Math.abs(roll(s))>4)return 'wind'
 }
 
 if(s.l===9&&(k==='E'&&s.grid||['C','D'].includes(k)&&!s.grid))return 'power'
 
 if(k==='R'&&s.l===7&&Math.abs(roll(s))>4)return 'wind'
 
 if(s.l===5&&s.fire.includes(k))return 'blaze'
 if(s.l===4&&['A','F','C'].includes(k)&&s.heat!==k)return 'ice'
 
 return ''
}
const angleText=s=>{let a=roll(s);return (Math.abs(a)>4&&Math.abs(a)<=4.05?4.1*Math.sign(a):a).toFixed(1)}
export function duty(g,{s,T,label,box,key,hit,hi,red,fg,bg,ink,amber,h}){
 let {l,w,t}=s,p=s.planes.find(p=>p.i===g.sel),a='',b='',c=hi,wait=Math.max(0,Math.ceil(s.cd-t))
 if(l===0&&!w)return
 switch(l){
 case 0:{
  if(s.wires==null){a=T('引导 +32秒 / 1支援|Guide +32s / 1 assist');b=T('盘旋引导|Guide');break}
  const busy=s.windUntil>t,remain=Math.ceil(s.windUntil-t)
  a=busy?T(s.aux?'R 停用|R held':'R + E 停用|R + E held')+' '+remain+'s':T('拦阻索|Wires')+'   '+s.wires+'/2'
  c=busy||!s.wires?amber:hi;b=T('引导 +32s  −1|Guide +32s −1')
  key('rewind',g.windKey+T(' 回卷 9s 停 R/E| Winch 9s R/E'),23,212,218,!busy&&!s.wires?amber:ink,!busy&&!s.wires?bg:fg,T('回满两根索，暂停新的升降和回收|Refill both wires. Hold new lift and trap orders'),43)
  if(w===2)key('pump',T('备用泵 4s 仅停 R −1|Aux 4s R only −1'),23,260,218,ink,fg,T('消耗一次支援，回满两根索，升降照常|Spend an assist. Refill both wires without blocking lift'),43)
  break
 }
 case 1:a=(s.dir>0?T('向舰首  >>>|Bow  >>>'):T('向舰尾  <<<|Stern  <<<'))+'  '+Math.ceil(s.shift-t)+'s';b=T('换向|Reverse');break
 case 2:a=T('待识别|Unknown')+'  '+s.planes.filter(q=>q.mask).length;b=T('识别|Scan');break
 case 3:a=s.twin?Math.ceil(s.twin-t)+'s':T('双轨|Both rails');b=T('拆队 -1|Split -1');break
 case 4:a=s.heat+'   '+Math.ceil(s.nextEvent-t)+'s';b=T('蒸汽换路|Heat');break
 case 5:a=s.fire.length+'/4   '+Math.ceil(s.nextEvent-t)+'s';b=T('喷水|Foam');c=s.fire.length?amber:fg;break
 case 6:a=Math.floor(s.noise)+'%  '+T(t%30<9+w*2?'监听|Scan':'安全|Safe');b=T('降噪|Baffle');c=t%30<9+w*2?amber:hi;break
 case 7:a=angleText(s)+'°';b=T('压舵|Stabilize');c=Math.abs(roll(s))>4?amber:hi;break
 case 8:a=T('损伤|Damage')+' '+s.planes.filter(q=>q.hurt).length;b=T('弃载|Jettison');break
 case 9:a=T(s.grid?'弹射轨|Rails':'升降机|Lift');b=T('切电|Transfer');break
 case 10:a=T('宽翼|Wide')+' '+s.planes.filter(q=>q.wide).length;b=T('折翼|Fold');break
 case 11:a=s.stage?angleText(s)+'°  '+s.fire.length+'/4':T('将封|Seal')+' '+s.seal;b=T(!s.stage?'改封|Pick bay':s.fire.length?'喷水|Foam':'压舵|Steady');break
 }
 box(23,118,232,41,ink);label(T(rulesText[l])+'   '+a,34,139,16,c,700,'left',210)
 const dim=wait||!l&&(!p||p.loc!=='air'||p.job)
 key('special',(g.dutyKey||'Q')+'   '+b+(wait?'  '+wait+'s':''),23,161,185,dim?bg:hi,dim?fg:bg,T(g.info),46)
}

export function roll(s){return s.t<s.fuse?0:Math.sin(s.t*(.47+s.w*.041))*(8+2*s.w)+Math.sin(s.t*.18)*1.8}
