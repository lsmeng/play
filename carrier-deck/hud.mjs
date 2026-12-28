import {delay,taxi} from './traffic.mjs'
import {warning,forecast,eta} from './corridor.mjs'
import {keyName} from './routes.mjs'
import {extraWords} from './duty.mjs'
import {duration,by,crossing,at,contention,need,name,check,target,good,stations} from './sim.mjs'
const TOUCH=matchMedia('(pointer:coarse)').matches // 手机:字不小于 11 像素,提示不写键盘
export const words={approach:'救援机临近，清空斜跑道|Clear angled strip for rescue',waveOff:'复飞，延后 20 秒|Wave off, delayed 20s',lifelineBusy:'救援通道|Reserved',passSoon:'等救援机过|Wait for rescue',blockedLane:'跑道受阻，救援失败 +1 失联|Runway blocked. One loss',lifeline:'救援成功 +400　支援 +1|Rescue +400   Assist +1',fold:"折翼|Folding",...extraWords,
 E:'升降机|Lift',A:'挂弹|Arms',F:'加油|Fuel',H:'待机坪|Apron',R:'回收区|Trap',C:'弹射一|Cat I',D:'弹射二|Cat II',M:'检修|Repair',go:'放飞|Fire',aid:'支援|Assist',air:'盘旋|Orbit',bay:'机库|Hangar',home:'入库|Stow',
 raise:'升起|Rising',lower:'入库|Stowing',taxi:'拖行|Towing',land:'进场|Final',fuel:'加油|Fueling',arm:'挂弹|Arming',fix:'修复|Repair',launch:'弹射|Launch',perfect:'精准放飞 +90|Perfect +90',ready:'就绪|Ready',radio:'请求着舰|Inbound',away:'离舰|Airborne',safe:'已入库|Secured',caught:'拦阻成功|Trapped',queued:'已预约|Queued',cancel:'撤令|Cancel',reject:'预约取消|Order void',dry:'燃油耗尽|Fuel out',late:'超时撤离|Missed slot',accept:'接应|Accept',refuse:'转场|Divert',
 occupied:'机位已占|Occupied',traffic:'滑行道交叉|Crossing',busy:'作业中|Busy',debris:'清理跑道|Debris',empty:'支援用尽|No assists',entry:'先升起或降落|Use lift or trap',repair:'伤机需要先检修|Repair damaged craft first',invalid:'检查机位|Check bay',cat:'先上弹射轨|Move to rail',prep:'检查油弹或回库|Check stores or stow',bonus:'接应成功 +320|Rescue +320'}
export const tr=(v,en)=>{let a=(words[v]||v||'').split('|');return a[+en]||a[0]}
export const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
const colors=['#edf2ef','#112025','#d62820','#78ebcb','#efbc4b']
export function hud(cv,g,world){
 const c=cv.getContext('2d'),s=g.s,en=g.cfg.en,T=v=>tr(v,en),W=1440,h=cv.height*W/cv.width,small=window.innerWidth<950||window.innerHeight<500
 c.setTransform(cv.width/W,0,0,cv.width/W,0,0);c.clearRect(0,0,W,h)
 const ui=g.buttons=[],red=g.cfg.cb?'#0f67c1':colors[2],fg=colors[0],bg=colors[1],hi=g.cfg.cb?'#ffdb26':colors[3],amber=colors[4],ink='#0b171be8',fs=small?1.18:1
 function box(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
 function line(a,b,col,w=2){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}
 function label(str,x,y,size=18,col=fg,b=700,align='left',max=1000){
  c.font=b+' '+Math.max(size*fs,TOUCH?11*W/cv.clientWidth:0)+'px Arial,"Noto Sans CJK SC",sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(str,x,y,max)
 }
 function hit(k,x,y,w,h,tip){ui.push({k,x,y,w,h,tip})}
 function key(k,str,x,y,w,col=ink,text=fg,tip='',ht=47){
  const hover=g.over===k
  box(x,y,w,ht,hover?fg:col);label(str,x+w/2,y+ht/2,18,hover?bg:text,700,'center',w-12)
  hit(k,x,y,w,ht,tip)
 }
 const tutor=!s.l&&!s.w&&!s.m&&g.cfg.tutor
 // The opening watch starts nearly bare. Panels arrive with the things they describe.
 const stage=!g.first?3:s.t<24?0:s.t<46?1:s.t<62?2:3
 const risk=k=>warning(s)&&(k==='R'||k==='C'||k==='H')
 const needs=p=>{
  if(p.mask)return T('待识别|Unscanned')
  if(p.hurt)return T('受损 · 检修|Damaged')
  if(p.home)return T('回库|Return')
  if(!p.f&&!p.a)return T('缺油、弹|Fuel & arms')
  if(!p.a)return T('缺弹|Needs arms')
  if(!p.f)return T('缺油|Needs fuel')
  return T(p.paired?'双机待飞|Pair':'待飞|Sortie')
 }
 let p=by(s,g.sel),reco=p?(p.job?targetAfter(p):target(p)):'',close=g.cam===1
 const advise=k=>k==='C'&&(warning(s)||at(s,'C')||g.blocked?.('C'))&&!at(s,'D')&&!g.blocked?.('D')?'D':k
 reco=advise(reco)
 let pt=k=>world.project(s.layout[k],W,h)
 let t=s.t,y=h-115,safe=g.cfg.large?1.25:1
 let shade=c.createLinearGradient(0,0,0,125);shade.addColorStop(0,'#061319de');shade.addColorStop(1,'#06131900');box(0,0,W,125,shade)
 box(23,20,42,42,hi);label(String(s.l+1).padStart(2,'0'),44,41,23,bg,900,'center')
 label(T(g.title),78,41,23,fg,800,'left',163)
 label((s.w+1)+'/3',251,42,18);label(clock(t),314,42,21)
 label(T('归队|Clear')+'  '+s.done+'/'+s.total,415,42,20)
 if(stage||s.miss)label(T('失联|Lost')+'  '+s.miss+'/'+(s.m===2?1:3),565,42,20,s.miss?amber:fg)
 if(stage>1||s.score)label('×'+s.chain+'   '+s.score,713,42,22,hi)
 if(stage>2)key('cam',T(close?'俯视|Top':'甲板|Deck'),913,18,94,ink,fg,TOUCH?'':keyName(g.cfg,11))
 if(stage>2)key('speed',g.rush?'» 4×':g.speed+'×',1012,18,72,ink,fg,TOUCH?'':keyName(g.cfg,12))
 if(stage>2)key('freeze',T(g.freeze?'继续|Run':'计划|Plan'),1089,18,103,g.freeze?amber:ink,g.freeze?bg:fg,TOUCH?T('暂停下令|Pause to plan'):keyName(g.cfg,10)+T(' 暂停下令| to plan'))
 if(stage>2)key('help','?',1197,18,53)
 key('pause',T('暂停|Pause'),1255,18,100,ink,fg,'Esc')
 key('sound',g.cfg.vol?'♪':'∅',1360,18,54)
 let next=s.plan[0],incoming=next?T('下一架|Next')+'  '+T(next.air?'air':'bay')+'   '+Math.ceil(next.at-t)+'s':T('最后一批|Final wave')
 if(stage>1){box(23,75,222,37,ink);label(incoming,34,94,16,fg,600,'left',199)}
 if(s.offer){
  const risk=contention(s),cargo=s.contract===1
  const path=cargo?'E → A → C/D':s.contract===2?'2 × R → E':'R → E'
  const share=risk?T('  共用 |  Shares ')+risk.k+' / '+name(risk.i)+(risk.at?' +'+Math.ceil(risk.at)+'s':''):T('  20s 内无共用预报|  No overlap forecast 20s')
  box(948,71,466,66,ink);label(path+share,957,121,14,fg,700,'left',241)
  label(T(['断油机|Mayday','急送物资|Cargo','双机求救|Two inbound'][s.contract])+'  '+Math.ceil(s.offer-t)+'s   +'+[320,480,700][s.contract],957,91,17,amber,800,'left',202)
  key('accept',T('accept'),1203,80,96,hi,bg,T(['接一架 29 秒低油机|Trap in 29s','45 秒内挂弹放飞|Arm and fire in 45s','29 和 41 秒内接两机|Trap both in 29 and 41s'][s.contract]));key('refuse',T('refuse'),1305,80,103,bg)
 }
 if(g.extra)g.extra({s,T,label,box,key,hit,hi,red,fg,bg,ink,amber,h})
 if(tutor&&!close&&p&&!p.job&&s.layout[p.loc]&&s.layout[reco]&&!risk(reco)&&!check(s,p,reco)){
  const a=pt(p.loc),b=pt(reco)
  c.setLineDash([14,8]);c.lineDashOffset=-t*20;line(a,b,hi,3);c.setLineDash([])
 }
 let keys=stations.filter(k=>k!=='M'||s.l===8)
 for(let [j,k] of keys.entries()){
  if(g.lift)break // the first hand-fired launch is shown clean
  let q=at(s,k),[u,v]=pt(k),[x,z]=s.layout[k]
  let w=small?131:113,ht=small?55:39
  let yy=v+(z>=0?42:-42-ht)
  if(k==='R')yy-=23
  if(close){u=720+(j-(keys.length-1)/2)*153;yy=y-130;w=141;ht=50}
  yy=Math.max(151,Math.min(y-126,yy))
  const hover=g.over===k,lock=g.blocked?.(k)
  const err=p&&!p.job?check(s,p,k):''
  const allowed=p&&!p.job&&!err
  const active=tutor&&!p?.queue&&(k===reco||reco==='C'&&k==='D')&&!risk(k)&&!lock&&(!p?.job?allowed:!q)
  const queued=k===p?.queue
  if(stage<2&&!active&&!queued&&!q&&!(stage&&allowed))continue
  const warn=risk(k)||['bridge','traffic'].includes(err)
  const fill=hover?fg:active?hi:queued?'#254f50':lock?'#243038f5':ink
  const type=hover||active?bg:lock||warn?amber:allowed||queued?hi:fg
  const tag=lock?T(lock):err==='bridge'?T('逆行|Wrong way'):queued?T('预约|Queued'):q&&q!==p?name(q.i)+' '+T('占用|busy'):T(k)
  if(!close){
   line([u,yy+(z>=0?0:ht)],[u,v+(z>=0?23:-23)],active?hi:fg,1.6)
   if(q){if(q.loc===k&&!q.job?.path)hit('p'+q.i,u-44,v-31,88,62);if(q===p&&!q.job?.path&&q.job?.kind!=='launch'){c.strokeStyle=hi;c.lineWidth=3;c.beginPath();c.ellipse(u,v,49,30,0,0,Math.PI*2);c.stroke()}}
  }
  box(u-w/2,yy,w,ht,fill)
  if(!hover&&!active&&(allowed||queued)){
   c.strokeStyle=type;c.lineWidth=queued?3:1.5;c.strokeRect(u-w/2+.75,yy+.75,w-1.5,ht-1.5)
  }
  label(k+'  '+tag,u,yy+ht*.5,16,type,800,'center',w-9)
  const block=err==='traffic'?crossing(s,p,k):null
  const hint=block?T('等 |Wait for ')+name(block.i)+' '+T(block.job.kind)+' '+Math.ceil(block.job.left)+'s':T(k)+(q?'  '+name(q.i):'')+(err&&err!=='invalid'?' · '+T(err):'')
  hit(k,u-w/2,yy,w,ht,hint)
  if(q?.job){box(u-w/2,yy+ht-3,w,4,bg);box(u-w/2,yy+ht-3,w*(1-q.job.left/q.job.dur),amber)}
  
 }
 if(!close){
  for(let q of s.planes){
   let a=g.airPos?.[q.i]
   if(!a)continue
   let [u,v]=world.project(a,W,h)
   if(u<36||v<125||v>y-98||u>W-36)continue
   let alert=q.due-t<17&&!q.mask&&!['launch','land','lower'].includes(q.job?.kind)
   if(q===p&&(q.job?.path||q.job?.kind==='launch')){
    c.strokeStyle=hi;c.lineWidth=2;c.beginPath();c.ellipse(u,v,52,28,0,0,Math.PI*2);c.stroke()
   }
   if(q.job?.kind==='taxi'){
    c.setLineDash([8,6]);c.beginPath();c.moveTo(u,v)
    for(let n=1;n<=20;n++){
     let [x,z]=taxi(s.layout,q.loc,q.job.to,1-(1-n/20)*q.job.left/q.job.dur)
     c.lineTo(...world.project([x,z],W,h))
    }
    c.strokeStyle=amber;c.lineWidth=2;c.stroke();c.setLineDash([])
   }
   box(u-24,v-13,48,26,alert?red:q===p?hi:ink)
   label(name(q.i),u,v+1,15,q===p&&!alert?bg:fg,900,'center',44)
   hit('p'+q.i,u-37,v-22,74,44)
  }
 }
 if(warning(s)||s.clearAt>t||s.wave>t){
  const warn=warning(s),obstacle=forecast(s),failed=s.wave>t
  const tone=failed||obstacle&&warn?amber:hi
  const left=Math.ceil((warn?s.relief[0]:failed?s.wave:s.clearAt)-t)
  if(!close){
   const a=pt('R'),b=pt('C'),e=pt('E')
   const slope=(b[1]-a[1])/(b[0]-a[0])
   c.setLineDash([23,11]);c.lineDashOffset=-t*26
   for(let d of [-18,18])line([e[0]-67,a[1]+d+(e[0]-67-a[0])*slope],[b[0]+183,b[1]+d+183*slope],tone,2.5)
   c.setLineDash([])
  }
  let x=1014
  box(x,141,400,80,ink)
  label(T(warn?'救援机  /  禁穿斜跑道 · 受阻失联|Rescue  /  Crossing = loss':failed?'受阻  /  失联 +1|Blocked  /  One loss':'救援中  /  +400 分  +1 支援|Rescue  /  +400 & assist')+'   '+left+'s',x+15,162,17,tone,800,'left',370)
  if(warn){
   // Who will be in the way when it gets here, counting planes already moving.
   let msg=T(eta(s)<8?'净空 · 新移机会等它过|Clear. New moves will wait':'斜跑道净空|Strip clear')
   if(obstacle){
    const out=clearing(s,obstacle),spare=eta(s)-out,who=name(obstacle.i)
    msg=who+(obstacle.job?.left>=eta(s)?T(' 到时会挡道| will block it'):!isFinite(out)?T(' 占道| on strip'):
     spare>0?T(' 占道，| on strip, ')+Math.ceil(spare)+T('s 内挪走|s to move'):T(' 来不及挪，点复飞| too late, delay it'))
   }
   label(msg,x+15,199,16,fg,600,'left',187)
   key('waveOff',T('复飞 +20s  −1支援|Delay 20s  −1 assist'),x+208,180,183,bg,fg,'',38)
  }else label(T(failed?'下一次留出跑道|Keep the strip free next time':'R、C 和横穿暂停，可尝试 D|8s pass, use D if clear'),x+15,199,16,fg)
 }
 let tip=g.notice?.until>g.clock?g.notice.txt:''
 let help=''
 if(p){
  let dest=p.job?.to||p.loc
  let next=p.job&&['fuel','arm','fix','taxi','raise','land'].includes(p.job.kind)?targetAfter(p):reco
  let rec=advise(next)
  let show=p.queue||rec
  help=(p.queue?T('预约|Queued')+'  ':T('下一步|Next')+'  ')+T(show)
  if(!p.job&&!p.queue&&check(s,p,reco))help+=' / '+T(check(s,p,reco))
  if(p.job&&!p.queue&&p.job.kind==='taxi')help=T('前往 |To ')+dest+'  ·  '+Math.ceil(p.job.left)+'s  /  '+help
  if(!tutor&&!p.queue)help=needs(p)+(p.job?'  ·  '+(p.job.kind==='taxi'?dest+'  ':'')+Math.ceil(p.job.left)+'s':'')
  if(p.mask)help=T('先按 Q 雷达识别|Scan with Q first').replace('Q',g.dutyKey)
  if(p.job&&['launch','lower'].includes(p.job.kind))help=T('完成倒计时|Finishing')+' '+Math.ceil(p.job.left)+'s'
  if(p.queue&&!p.job)help+='  '+T(check(s,p,p.queue))
  const request=p.queue||(tutor?reco:g.over)
  if(!p.job&&request&&check(s,p,request)==='traffic'){
   const q=crossing(s,p,request)
   help=request+'   '+T('等 |Wait for ')+name(q.i)+' '+T(q.job.kind)+'  '+Math.ceil(q.job.left)+'s'
  }
  box(25,y-62,509,51,ink)
  label(name(p.i)+'  '+T(p.job?.kind||p.loc),40,y-36,19,fg,800,'left',172)
  if(stage)label(help,222,y-36,17,hi,700,'left',294)
  else if(p.job){box(222,y-41,290,8,'#506467');box(222,y-41,290*(1-p.job.left/p.job.dur),8,hi)}
  if(stage>1||p.due-t<20)key('aid',T('aid')+'  '+s.spare,544,y-62,123,bg,fg,T('延时24秒，当前作业加急|+24s and rush current job'),51)
  if(p.queue)key('cancel',T('cancel'),676,y-62,111,ink,fg,'',51)
  if(reco==='go'&&!p.job){
   box(966,y-62,247,51,ink);box(983,y-41,208,8,'#506467');box(983,y-41,208*(s.perk===2?1.85:1.18)/4,8,hi)
   box(981+208*((t+p.i*.83)%4)/4,y-52,5,30,fg)
   key('go',T('go')+(good(s,p)?' +90':''),1219,y-62,195,good(s,p)?hi:bg,good(s,p)?bg:fg,T('指针进亮段放飞加分|Fire in the highlighted zone for bonus'),51)
  }
 }else{box(25,y-62,380,51,ink);label(T('等候呼号，可加速|Stand by or speed up')+'    '+incoming,39,y-36,16,fg,600,'left',350)}
 let list=s.planes,showFuture=list.length<=5&&stage>1,ww=Math.min(276,(showFuture?940:1392)/Math.max(1,list.length))
 box(0,y-2,W,118,'#07161bf2')
 for(let [j,q] of list.entries()){
  const x=24+j*ww,sel=q===p,col=sel?fg:bg,black=sel?bg:fg,left=Math.max(0,Math.ceil(q.due-t))
  const current=q.job?.kind||q.loc,done=['land','launch','lower'].includes(current)
  const urgent=!q.mask&&!done&&left<17,air=q.loc==='air'
  const tone=urgent?red:done?hi:air?amber:hi
  const next=q.queue||advise(q.job?targetAfter(q):target(q))
  const final=['launch','lower'].includes(current)
  box(x,y+10,ww-6,92,col)
  
  if(ww>165){
   box(x+11,y+16,28,28,sel?bg:'#274047')
   label(j+1,x+25,y+31,16,fg,800,'center')
  }
  const ox=ww>165?47:12
  label((q.paired?'»':q.extra?'+':'')+name(q.i),x+ox,y+32,24,black,900,'left',Math.max(29,ww-ox-87))
  label(q.mask?'?':(done?Math.ceil(q.job.left):left)+'s',x+ww-17,y+33,21,urgent?red:black,800,'right',ww<140?40:64)
  const status=(q.wide?T('宽翼 |Wide '):'')+T(current)
  const route=!tutor&&!q.queue&&!final?needs(q):q.mask?T('雷达识别|Scan'):final?T('完成中|Finishing'):(q.queue?T('预约 |Queue '):'')+(['go','lower'].includes(next)?T(next):next+' '+T(next))
  label(status+'  →  '+route,x+14,y+71,17,black,700,'left',ww-30)
  box(x+6,y+98,(ww-12)*Math.min(1,(done?q.job.left/q.job.dur:q.mask?0:left/q.budget)),4,tone)
  hit('p'+q.i,x,y,ww-6,111)
 }
 if(showFuture){
  const x=979,width=430
  const future=s.plan.filter(q=>q.at-t<=60)
  label(T('航管预报  /  60 秒|Traffic  /  60s'),x,y+24,17,fg,800)
  label(T('▼ 回收|▼ Trap'),x+width-159,y+24,16,amber,700)
  label(T('▲ 升机|▲ Lift'),x+width,y+24,16,hi,700,'right')
  if(!future.length)label(T('本分钟无来机|Clear for 60s'),x,y+70,17,fg)
  const cell=Math.min(109,width/Math.max(1,future.length))
  for(const [j,a] of future.entries()){
   const u=x+cell*j,color=a.air?amber:hi
   box(u,y+46,cell-5,53,'#1a3038')
   label((a.air?'▼ ':'▲ ')+name(a.i),u+6,y+60,16,color,800,'left',cell-14)
   label('+'+Math.ceil(a.at-t)+'s',u+6,y+86,17,fg,700,'left',cell-14)
  }
 }
 if(p&&tutor){
  let txt=p.i===0?(p.loc==='bay'&&!p.job?'点甲板左下 E 升起 101|Tap deck lift E at lower left for 101':p.job?.kind==='launch'?'101 号离舰，下一架要落|101 is away. One more coming in':p.loc==='C'||p.loc==='D'?'指针进入亮段时点放飞|Hit Fire while the needle is in the green':['C','D'].includes(p.job?.to)?'正往弹射器去|On its way to the catapult':p.f||p.job?.kind==='fuel'?'点 C 或 D，去弹射器|Tap C or D for a catapult':p.job?'点 F 加油，不用等它停稳|Tap F for fuel. No need to wait':'点 F 加油|Tap F for fuel'):p.home?'点 E 入库|Tap E to send it below':p.extra?'急件要挂弹，再上轨放飞|Arm express cargo and launch':p.i<4?'下方选机，再点 F 加油、A 挂弹|Pick below. F fuel, A arms before launch':p.i<7?'冲突时点 H 让路，支援可延时|Use H as a buffer. Assist buys time':'用计划暂停下令，抢救低油机|Plan orders to save low fuel flights'
  if(p.home&&p.job?.to==='E')txt='正在入库，跑道空出来了|Going below. The strip is free'
  if(p.home&&p.job?.kind==='land')txt='点 E，落稳就送回机库|Tap E to send it below after landing'
  if(p.loc==='air'&&!p.job)txt='它的油在掉，点 R 让它降落|It is burning fuel. Tap R to land it'
  if(warning(s)&&!p.home&&p.i===0&&txt.startsWith('点 C'))txt='救援临近，改走 D|Rescue near, use D'
  if(p.queue)txt='已预约，轮到它会自己去|Booked. It goes as soon as it can'
  tip=tip||T(txt)
 }
 if(s.offer&&!tip){
  tip=T(['接一架低油机，29 秒|One inbound, 29s','45 秒内挂弹并放飞一架货机|Arm and launch cargo in 45s','两架返航机，29 秒和 41 秒|Two inbound, 29s and 41s'][s.contract])
 }
 if(!g.freeze&&g.toast&&g.toast.until>g.clock){
  let f=g.toast,v=(f.until-g.clock)/1930
  c.globalAlpha=Math.min(1,v*4)
  let x=1144,y=h-(close?327:239)-22*(1-v)
  box(x,y,268,44,ink);label(f.txt,x+134,y+22,17,hi,800,'center',251);c.globalAlpha=1
 }
 let hover=ui.find(b=>b.k===g.over)
 let urgent=s.planes.filter(q=>!q.mask&&q.due-t<=15&&!['land','launch','lower'].includes(q.job?.kind)).sort((a,b)=>a.due-b.due)[0]
 if(urgent){
  let text=name(urgent.i)+'   '+T(urgent.loc==='air'?'低油警报|LOW FUEL':'临近超时|URGENT')+'   '+Math.ceil(urgent.due-t)+'s'
  box(568,132,300,37,red);label(text,718,151,17,fg,800,'center')
  hit('p'+urgent.i,568,132,300,37)
 }
 if(stage>1&&hover?.tip&&performance.now()-g.hoverAt>450)tip=hover.tip
 if(tip){let len=Math.min(s.offer?440:620,Math.max(175,tip.length*(en?11:21)*safe+51));box(720-len/2,79,len,46,ink);label(tip,720,102,18*safe,fg,700,'center',len-15)}
}
// Shortest time in which a plane parked at (or arriving on) the strip can be off it.
function clearing(s,p){
 const at={...p,loc:p.job?.to||p.loc,job:null}
 let best=at.loc==='C'?3.4:Infinity
 for(const to of ['H','D','F','A','E','M']){
  if(to==='M'&&s.l!==8||check(s,at,to))continue
  const d=duration(s,at.loc,to)
  best=Math.min(best,delay(s,{...at,job:{kind:'taxi',to,left:d,dur:d}}))
 }
 return best+(p.job?.left||0)
}
export function targetAfter(p){
 let a={...p,loc:p.job.to,job:null}
 if(a.loc==='E'&&a.home)return 'lower'
 if(a.loc==='F')a.f=true
 if(a.loc==='A')a.a=true
 if(a.loc==='M')a.hurt=false
 return target(a)
}
