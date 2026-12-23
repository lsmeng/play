import {run,blank,motion,spectrum,period,model,rng} from './sim.mjs'
import {sound} from './sound.mjs'
const data=[
['松岭 · 岩台|Pine Ridge · Rock','找共振|Catch resonance','师父寄来山屋钥匙。信里只有一句话。先让它摇一次，再签你的名字。|My mentor left me a key and one line. Shake the lodge before you sign.','从前我觉得越结实越好。现在我会先看黄线离峰顶有多远。|I used to look at strength alone. Now I watch the gap to the peak.'],
['窑城 · 老街|Kiln Row · Old town','砌块换位|Masonry swap','旧邮局送回了师父的第一封退件。红砖看似厚重，却受不了太大的层间错动。|The post office returned his first letter. Thick brick tolerates little drift.','红砖墙只容许很小的错动。最贵的墙，也不一定比两层一起拉住更好。|A single expensive wall can lose to two tied floors.'],
['坡港 · 崖下|Cliffport · Talus','落石封锁|Rockfall','商店还开着。巡山员说，先挡住落石，施工车才能到坡下。|Shops are open. The crew needs a clear mountain road.','整层敞开的橱窗，成了变形最集中的地方。|The open storefront concentrated drift.'],
['云寺 · 山腰|Cloud Temple · Ridge','檐铃回声|Bell echoes','老匠人不让我在斗拱上随意打孔。他敲响檐铃，要我记住声音从哪层传来。|No drilling into the brackets. Listen for the floors in order.','屋檐层层挑出。保护古塔，也要给每一层分担变形。|Projecting eaves. Share drift between floors.'],
['河湾 · 谷地软土|Riverbend · Valley fill','走廊撤离|Clear the hall','今天是开学日。把孩子带到操场，然后去看看二层走廊。|First day back. Reach the yard, then inspect the corridor upstairs.','走廊的开口，让最先坏掉的楼层离开了地面。|Open corridors moved the failure upstairs.'],
['白湾 · 海崖|White Bay · Bluff','备用电源|Black start','电话响了。楼没倒，手术室却停了。师父说，这次别只盯住变形。|A call. The building stands, but surgery has stopped. Watch more than drift.','我第一次在验收单上写下两个峰值。楼层晃动的加速度，也会让设备停摆。|Two peaks on my sheet. Floor acceleration can interrupt care.'],
['沙洲 · 饱和砂|Sandbar · Wet sand','排水网|Drain network','海滩冒出砂水。液化风险需要专门调查，今天只把模型场排水沟接通。|Sand boils. Liquefaction needs a separate survey. Connect the model drains.','场地滤波和液化是两回事。这份合成波只做了滤波。|A site filter does not simulate liquefaction.'],
['峡库 · 坝肩|Gorge Dam · Abutment','量水校准|Gauge test','水坝旁的库房里，有师父留下的第一支地震笔。先用两个量筒校准水位计。|His first seismograph sits by the dam. Calibrate the gauge with two vessels.','支座把加速度降下来了。纸页和砖墙仍各有各的极限。|Bearings helped. The brickwork still needed attention.'],
['雪岭 · 风口|Snowline · Pass','盲扫信标|Beacon hunt','风雪掩住了山路。用接收机找回山顶的呼号，把地震记录送下去。|Find the ridge call sign in the storm. Get the record down.','信标有调谐点，结构也有自己的节拍。|Like a radio, a structure responds to particular frequencies.'],
['北岬 · 核电附属楼|North Cape · Utility annex','联锁灯阵|Relay grid','值班员送来一块教学灯板。点亮所有回路，别让设备层成为全楼的软肋。|A training board from the night shift. Light every circuit and brace the service floor.','这是教学灯阵，和真实核设施控制无关。层间限值与设备限值要分别检查。|Toy circuits only. Check drift and equipment separately.'],
['镜湖 · 深盆地|Mirror Lake · Deep basin','反向出题|Design the test','这次由我给同行出题。哪一道波在指定周期的谱值最高？不能只看地面峰值。|My turn to set the test. Which motion has the largest PSA at the marked period?','高楼看见了地面峰值里看不到的长周期能量。|The tower felt long periods hidden by PGA.'],
['海峡 · 跨海桥头|Strait · Bridgehead','合龙吊装|Close the span','桥头塔的最后一跨，交给你签字。支座的行程有限，长波还在海面下。|The final span needs your signature. Long waves can exhaust bearing travel.','我在师父的旧信背后画下两根线，寄给山屋的新学徒。下一个签名，留给她。|I sketched two curves on the letter and sent it to the new apprentice. The next signature is hers.'],
]
export const pages=data
const pad=n=>String(n).padStart(2,'0')
export function field(s,{tr,btn,draw,save,post,enter}){
 const i=s.i,D=data[i],m=s.mode||0,k=s.key,stages=3
 let p=s.save.field[k]??={stage:0,tries:0},def,anim
 let board=()=>'',challenge=()=>{},prompt='',hint='',R
 function reset(){
  let j=p.stage%3
  R=rng(11+i*107+j*334+m*78481)
  s.bell=null;anim=null;def={}
  let u=def
  if(i===0){
   const sp=spectrum(motion({...s.l,P:[s.l.P,.86,1.42][j],site:j===1?1:0}))
   let peak=sp.reduce((a,b)=>a.max>b.max?a:b),x=j===1?103:12,step=[6,4,2][j]
   prompt=['点图把黄针移到最高峰，再锁定。|Tap the highest peak and lock.','软土放大了哪些周期？|Which periods grow on soft soil?','换成长波，重新找峰。|A longer pulse. Find its peak.'][j]
   hint='看最高尖峰，黄针贴近峰顶。|Find the tallest spike.'
   anim=()=>{const el=document.querySelector('#needle');if(el)el.style.transform='translateX('+(sp[x].max/peak.max*70*Math.sin(s.clock*6.28/Math.max(.42,sp[x].T)))+'px)'}

   let X=i=>i/120*360,Y=a=>115-a.max/peak.max*102
   board=()=>'<svg viewBox="0 0 360 135" preserveAspectRatio="none" class="dial"><path d="M0 116 '+sp.map((a,i)=>'L'+X(i)+' '+Y(a)).join(' ')+' V116Z" fill="#9eddd52e" stroke="#abe1d7"/><path d="M'+X(x)+' 0v118" stroke="#ffdb53" stroke-width="3"/><circle cx="'+X(x)+'" cy="'+Y(sp[x])+'" r="5" fill="#ffdb53"/></svg><div class="row"><b>'+tr('周期 |T ') +sp[x].T.toFixed(2)+' s</b>'+tr('伪加速度 |PSA ')+sp[x].max.toFixed(2)+' g</div>'+row(['−','锁定|Lock','+'])
   challenge=a=>{if(a>=100){x=Math.max(0,Math.min(120,a-100));return}if(a===1)return Math.abs(x-sp.indexOf(peak))<=step/2?win():fail();x=Math.max(0,Math.min(120,x+step*(a-1)))}
  }
  if(i===1){
   let n=4+j+(m>1?1:0),target=Array.from({length:n},(_,i)=>i+1),order=target.slice(),picked=-1,left=n-1
   for(let a=n-1;a>0;a--){let b=~~(R()*a);[order[a],order[b]]=[order[b],order[a]]}
   if(j===1){target.reverse();order.reverse()}
   prompt='两两交换，复原编号。|Swap pairs to restore the target order.'
   hint='先让第一块归位，再从左往右换。|Fix the first tile then work right.'
   board=()=>'<div class="row">'+tr('目标|Target')+'　'+target.join(' ┆ ')+'<em> × '+left+'</em></div><div class="keys bricks">'+order.map((a,q)=>btn(':'+q,''+a,picked===q?'on':target[q]===a?'good':'')).join('')+'</div>'
   challenge=a=>{if(picked<0){picked=a;return}if(a!==picked){[order[picked],order[a]]=[order[a],order[picked]];left--}picked=-1;if(order.every((v,q)=>target[q]===v))win();else if(!left)fail()}
  }
  if(i===2){
   let path=Array.from({length:3+j},()=>~~(R()*5)),pos=2,time=-1,caught=0,speed=2.9-.45*j
   prompt='启动后点车道，挡住落石。|Start and tap lanes to catch rocks.'
   hint='黄条移到落石正下方。|Put the beam under each rock.'
   board=()=>'<div class="lanes plot">'+[0,1,2,3,4].map(a=>btn(':'+a,'<span>'+(a+1)+'</span>'+(a===path[caught]?'<i id="fall">◆</i>':''),pos===a?'catch':'')).join('')+'</div><div class="row">'+(time<0?btn(':5','▶ 启动|▶ Start'):'')+caught+' / '+path.length+'</div>'
   challenge=a=>{if(a===5)time=0;else pos=a}
   anim=d=>{if(time<0)return
    time+=d/speed
    if(time>=1){if(pos!==path[caught]){fail();draw();save();return}
     sound('build');time=0;if(++caught===path.length)win();draw();save();return}
    let f=document.querySelector('#fall');if(f)f.style.top=(time*time*72+3)+'%'
   }
  }
  if(i===3){
   let seq=Array.from({length:3+j+(m>1?1:0)},()=>~~(R()*5)),index=0,time=-.01,prev=-1
   prompt=j===2?'看塔檐闪光，倒序敲铃。|Watch the eaves. Repeat in reverse.':'播放后看塔檐，按顺序敲铃。|Play, watch the eaves, then repeat.'
   hint='重复的层号也要敲。|Repeat duplicate notes too.'
   board=()=>'<div class="keys bells">'+[0,1,2,3,4].map(a=>btn(':'+a,a+1+'F')).join('')+'</div><div class="row">'+btn(':5','▷ 播放|▷ Play')+'<em>'+index+' / '+seq.length+'</em></div>'
   challenge=a=>{if(a===5){time=0;s.bell=null;prev=-1;index=0;return}
    if(time>=0)return
    if(a!==seq[j===2?seq.length-index-1:index])return fail()
    sound('bell',a);if(++index===seq.length)win()
   }
   anim=d=>{if(time<0)return;time+=d
    let n=Math.floor(time/.84)
    if(n>=seq.length){time=-1;s.bell=null;draw();return}
    let bell=document.querySelectorAll('.bells button')[seq[n]]
    if(n!==prev){sound('bell',seq[n]);prev=n;window.game.view.choose(seq[n])}
    s.bell=time%.84<.57?seq[n]:null
    bell?.classList.toggle('on',time% .84<.57)
   }
  }
  if(i===4){
   let n=4+j,goal=n*n-1,path=[0],cells=Array.from({length:n*n},(_,a)=>R()<.42),a=0
   while(a<goal){a+=a%n===n-1||a<=goal-n&&R()<.5?n:1;cells[a]=false}
   prompt='点相邻格，避开断口。沿最短路到旗。|Tap adjacent squares. Reach ⚑ in the fewest steps.'
   hint='只能向右或向下，点走过的格退回。|Right or down. Retrace to undo.'
   board=()=>grid(n,cells.map((wall,a)=>path.includes(a)?(a===path.at(-1)?'◉':'·'):a===goal?'⚑':wall?'×':''),a=>path.includes(a)?'on':cells[a]?'haz':'')+'<small>'+ (path.length-1)+' / '+(n*2-2)+'</small>'
   challenge=a=>{if(path.includes(a)){path.length=path.indexOf(a)+1;return}
    let q=path.at(-1);if((q+n===a||q+1===a&&a%n)&&!cells[a])path.push(a)
    else post(hint)
    if(path.at(-1)===goal)win()
   }
  }
  if(i===5){
   let target=20+~~(R()*60),time=R()*3,x=0,tol=[13,9,6][j]
   prompt='指针进入黄区时合闸。|Close the switch inside the band.'
   hint='盯着黄区前缘，下一次再按。|Watch the leading edge.'
   board=()=>'<div class="plot switch"><b style="left:'+(target-tol)+'%;width:'+tol*2+'%"></b><i id="pin"></i></div>'+row(['ϟ 合闸|ϟ Switch'])
   anim=d=>{time+=d; x=50+48*Math.sin(time*(1.55+j*.37));let pin=document.querySelector('#pin');if(pin)pin.style.left=x+'%'}
   challenge=()=>Math.abs(x-target)<=tol?win():fail()
  }
  if(i===6){
   let n=3+j,dirs=['─','┌','│','┐','┘','└'],spin=[2,3,0,4,5,1],correct=[],tiles=[]
   for(let z=0;z<n;z++)for(let x=0;x<n;x++){
    let start=x===(z%2?n-1:0),end=x===(z%2?0:n-1)
    let a=start&&z?(z%2?4:5):end&&z<n-1?(z%2?1:3):0
    correct.push(a)
    for(let k=~~(R()*4);k>0;k--)a=spin[a]
    tiles.push(a)
   }
   prompt='点管道旋转。自左上向右，逐行折返接通。|Rotate pipes. Snake right from top left, then back each row.'
   hint='每行中间走水平管，两端转弯。|Keep the middle horizontal. Turn at row ends.'
   board=()=>'<small>→ IN</small>'+grid(n,tiles.map(a=>dirs[a]),a=>tiles[a]===correct[a]?'wet':'')+'<div style="text-align:'+(n%2?'right':'left')+'">OUT '+(n%2?'→':'←')+'</div>'
   challenge=a=>{tiles[a]=spin[tiles[a]];if(tiles.every((t,q)=>t===correct[q]))win()}
   if(tiles.every((v,q)=>v===correct[q]))tiles[1]=2
  }
  if(i===7){
   let [A,B,G]=[[3,5,4],[4,7,5],[5,8,1]][(j+m)%3],x=0,y=0
   prompt='灌满、倒空或互倒，任一筒留下 '+G+' L|Fill, empty or pour. Leave '+G+' L'
   hint='一直用小筒灌大筒。大筒满就放空。|Keep pouring the small into the large. Empty when full.'
   const jar=(letter,x,A)=>'<div class="jar" style="--fill:'+100*x/A+'%">'+letter+'　'+x+' / '+A+'</div>'
   board=()=>'<div class="row">'+jar('A',x,A)+jar('B',y,B)+'</div>'+row(['＋A','＋B','−A','−B','A→B','B→A'])
   challenge=a=>{let d=a===4?Math.min(x,B-y):a===5?-Math.min(y,A-x):0
    x=a===0?A:a===2?0:x-d;y=a===1?B:a===3?0:y+d
    if(x===G||y===G)win()
   }
  }
  if(i===8){
   let x=0,f=8+~~(R()*40),scale=8-j*2
   prompt='扫描到最强信号并锁定。|Scan for maximum signal and lock.'
   hint='先跨五格粗调，再逐格微调，找 100%。|Step by five, then by one to reach 100%.'
   board=()=>'<div class="row"><b>CH '+pad(x)+'</b><em>'+Math.round(100/(1+((x-f)/scale)**2))+'%</em></div><div class="signal">'+Array.from({length:42},(_,n)=>'<b style="height:'+((.24+.76*Math.abs(Math.sin((n+1)*(x+3))))*100/(1+((x-f)/scale)**2))+'%"></b>').join('')+'</div>'+row(['−5','−1','锁定|Lock','+1','+5'])
   challenge=a=>{if(a===2)return x===f?win():fail();x=Math.min(50,Math.max(0,x+[-5,-1,0,1,5][a]));sound('bell',4/(1+((x-f)/scale)**2))}
  }
  if(i===9){
   let n=3+(j===2?1:0),lamps=Array(n*n).fill(1)
   function flip(a){for(let b in lamps)if(Math.abs(a%n-b%n)+Math.abs(Math.floor(a/n)-Math.floor(b/n))<=1)lamps[b]^=1}
   let shuffled=lamps.map((_,a)=>a)
   for(let q=0;q<j+2;q++)flip(shuffled.splice(~~(R()*shuffled.length),1)[0])
   if(lamps.every(Boolean))flip(1)
   prompt='点一下翻转十字五格。让灯全亮。|Tap to toggle a cross. Light them all.'
   hint='从第二行开始，点灭灯正下方。|Start on row two. Press under dark cells.'
   board=()=>grid(n,lamps.map(t=>t?'●':'○'),a=>lamps[a]?'on':'')
   challenge=a=>{flip(a);if(lamps.every(Boolean))win()}
  }
  if(i===10){
   let periods=[.25,.8,s.l.T],T=periods[j],waves=[.31,.92,2.16].map((P,q)=>spectrum(motion({...s.l,P,site:q,seed:s.l.seed+m+j})))
   let ix=Math.round(Math.log(T*10)/Math.log(60)*120),ratings=waves.map(a=>a[ix].max),upper=Math.max(...waves.flat().map(q=>q.max))
   prompt=tr('黄线处哪条谱值最大？|Largest PSA at marker?')+'　T ≈ '+T+' s'
   hint='同一纵轴，看黄线处曲线高度。|Read all curves at yellow, using the shared scale.'
   board=()=>waves.map((a,q)=>btn(':'+q,'<b>ABC'.slice(0,3)+'ABC'[q]+'</b><svg viewBox="0 0 362 77"><path fill="#75c8c026" stroke="#abebe1" d="M0 76 '+a.map((p,k)=>'L'+3*k+' '+(76-p.max*73/upper)).join(' ')+'V76"/><path stroke="#ffdb53" stroke-width="3" d="M'+ix*3+' 0v77"/></svg>','wavechoice')).join('')
   challenge=a=>ratings[a]===Math.max(...ratings)?win():fail()
  }
  if(i===11){
   let x=0,y=0,hits=0,target=20+~~(R()*60),t=R()*4,dx=0,tol=[12,9,6][j]
   prompt='对准桥墩时落梁。连续完成两跨。|Drop over the pier. Land two spans.'
   hint='等梁的中心靠近虚线再放。|Release when centred on the stripe.'
   board=()=>'<div class="plot crane"><b style="left:'+target+'%"></b><i id="hook"></i></div><div class="row">'+btn(':0','↓ 落梁|↓ Drop')+'<em>'+hits+' / 2</em></div>'
   anim=d=>{t+=d
    if(!y)x=50+40*Math.sin(t*(1.16+.41*j))+(j===2?4*Math.cos(6*t):0)
    else {y+=d*1.95
     if(y>=1){if(Math.abs(x-target)>tol){fail()}else if(++hits>=2){win()}else{y=0;target=100-target;sound('build')}draw();save();return}}
    let hook=document.querySelector('#hook');if(hook){hook.style.left=x+'%';hook.style.top=(9+57*y*y)+'%'}
   }
   challenge=()=>{if(!y)y=.01}
  }
  p.seq=[]
 }
 function grid(n,items,classes=()=>''){return '<div class="grid" style="--n:'+n+'">'+items.map((v,a)=>btn(':'+a,v,classes(a))).join('')+'</div>'}
 function row(items){return '<div class="keys">'+items.map((t,j)=>btn(':'+j,t)).join('')+'</div>'}
 function win(){
  p.stage++;p.seq=[];sound('win')
  if(p.stage===stages){s.bell=null;window.game.view.choose(s.floor);enter()}
  else reset()
 }
 function fail(){p.tries++;sound('fail');post(tr('再试一次 · |Try again · ')+tr(hint));reset()}
 function action(a){
  if(a==='retry')reset()
  else if(a==='tip')post(hint)
  else if(a[0]===':'){
   if(a!==':start')p.seq.push(+a.slice(1))
   challenge(+a.slice(1))
  }else return false
  save();draw();return true
 }
 function html(){
  return '<section class="field"><div class="station">Q / '+pad(i+1)+'　'+tr(D[0])+'</div><p class="quote">'+tr(D[2])+'</p><div class="row"><h2>'+tr(D[1])+'</h2><em>'+pad(p.stage+1)+' / 03</em></div><p>'+tr(prompt)+'</p>'+board()+'<div class="row sub">'+btn('retry','↻ 重置|↻ Reset')+btn('tip','? 提示|? Hint')+btn('skip','跳过 · 去施工 →|Skip to build →')+'</div></section>'
 }
 if(p.stage<3){let hist=[2,3,5,11].includes(i)?[]:p.seq||[];reset();for(let a of hist){p.seq.push(a);challenge(a)}}
 return {html,action,tick:d=>anim?.(d)}
}
