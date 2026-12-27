import {incidents} from "./incident.js"
import {harbor} from './harbor.js'
import {sites,launch,pulse,itinerary,transmission,remaining} from './watch.js'
import {alarm} from './sound.js'
import {fragments} from './traces.js'
import {inquiry} from './testimony.js'
import {cast} from './exposure.js'
import {roll,route,cell,gate} from './gravity.js'
import {threadPipe,fitLock,flow,restore,P,build,play,order,chapter,nights,count,deposition,describe,suggest} from './night.js'
import {music,volume,awaken} from './sound.js'
import {lines,hand,dim} from './first.js'
import {audio,audioTrack,bell,click,action} from './sound.js'
import {decorate} from "./icons.js"
import {palette} from "./shop.js"
import {setScene,lens,cabinet,site} from "./studio.js"
import * as T from 'three'
import {model,V,PI,tau,fq,G} from './instruments.js'
import {fresh,act,mod,trace,tunes,force,bounds,woodPath,blocks} from './rules.js'
import {records,parts,endings} from './cases.js'
for(let [j,clue] of Object.entries(fragments))P[j].clue=clue
const $=q=>document.querySelector(q),canvas=$('canvas'),dlg=$('dialog'),params=new URLSearchParams(location.search),test=params.has('qa')
const empty=()=>({last:0,done:{},states:{},ends:[],sealed:{},mode:0,quality:0,volume:.8})
let slots=[empty(),empty(),empty()],slot=0,legacy=null
try{let state=JSON.parse(localStorage.getItem('relicWatch'));if(state){slots=state.slots;slot=state.slot}
 else{
  legacy=JSON.parse(localStorage.getItem('relicFull'))
  for(let [n,b] of (legacy?.slots||[]).entries()){
   for(let k of ['quality','en','contrast','large','calm','alt','off','volume'])if(k in b)slots[n][k]=b[k]
  }
 }}catch{}
let db=slots[slot]
db.en??=!!window.startEnglish
// 头一回来的人不看标题页,直接上手。玩到一半刷新也直接回到手上这件。
if(!legacy&&!slots.some(a=>a.started))db.first=true
let mute=params.get('mute')==='1'||db.off
document.addEventListener('pointerdown',e=>{audio(!mute);if(e.target.closest('button'))click()})
const L=a=>a.split('|')[+db.en]??a.split('|')[0],pad=n=>String(n).padStart(2,0)
let s,i,view,target=new T.Quaternion(),zoom=1,z=1,t=0,d=[],lost=false,level=0,mouse=null,flash=-1,flashEnd=0,replay=0,start=0,wonAt=-10,notice=0
function save(){
 if(db.mode===3)db.dailyState=s
 else{
  db.last=s.first?0:i;db.active=!!s.watch;if(s.watch){db.watch=s;db.logbook??={};db.logbook[s.watch.ch]=s}else db.states[i]=s;db.cleared??={}
  if(s.won&&!s.watch){
   db.cleared[i]=Math.max(db.cleared[i]||0,s.k+1)
   db.layers??={};db.layers[i+'.'+s.k]=true
   if(s.badge){
    db.medals??={};db.medals[i+'.'+s.k]=(db.medals[i+'.'+s.k]||0)|s.badge
   }
  }
 }
 try{localStorage.setItem('relicWatch',JSON.stringify({slots,slot}));lost=false}catch{lost=true}
}
const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<750
const r=new T.WebGPURenderer({canvas,forceWebGL:params.get('gl')==='1',antialias:true})
// Keep the last committed move available if a GPU reset invalidates the canvas.
let unavailable=false
function graphicsLost(){
 if(unavailable)return
 unavailable=true
 let panel=$('#load')||document.createElement('div')
 panel.id='load';panel.textContent=L('图形设备中断|Graphics interrupted')
 let retry=document.createElement('button')
 retry.textContent=L('重新载入上次存档|Reload last save')
 retry.onclick=()=>{let url=new URL(location.href);url.searchParams.set('gl','1');location.replace(url)}
 panel.append(retry)
 if(dlg.open)dlg.close()
 document.body.append(panel)
}
r.onDeviceLost=graphicsLost
try{await r.init()}catch(e){graphicsLost();throw e}
let scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.2,80),root=new T.Group()
scene.add(root)
await palette()
const room=cabinet(scene),desk=setScene(scene,r,mobile),render=lens(r,mobile)
const events=incidents(scene)
let ox=0,oy=0,vw=0,vh=0
let tall=false,travel=null,impact=-1,kick=0,stats
function sharp(){let o=Math.min(db.quality===1?.68:devicePixelRatio,(mobile?1.5:2),Math.sqrt((db.quality===2?39e5:mobile?9e5:29e5)/(innerWidth*innerHeight)));r.setPixelRatio(db.quality===1||mobile?/*ps+*/(self.__ps?v=>__ps.ratio(v):Number)(/*ps-*/o/*ps+*/)/*ps-*/:crisp.ratio(o))}
crisp.on(sharp)
function resize(){
 let w=innerWidth,h=innerHeight;tall=w/h<1.13
 sharp()
 r.setSize(w,h);cam.position.set(0,(i===1||i===5)?2.15:-3,11.6);cam.lookAt(0,0,0)
 frameCam(1)
 cam.updateProjectionMatrix();if(s)ui()
}
resize();window.addEventListener('resize',resize)
// 头一件摆在正中,灯亮以后让到右边,给标题腾地方
function frameCam(k){
 let w=innerWidth,h=innerHeight,mid=s?.first&&!cover&&i===0&&t<wonAt+.7
 let x=tall||mid?0:-.146,y=tall?(mid?.09:.15):mid?.045:0
 if(k<1&&Math.abs(x-ox)+Math.abs(y-oy)<1e-4&&vw===w&&vh===h)return
 ox+=(x-ox)*k;oy+=(y-oy)*k;vw=w;vh=h;cam.setViewOffset(w,h,ox*w,oy*h,w,h)
}
function orient(f){
 let q=new T.Quaternion().setFromEuler(new T.Euler([-.058,0,-.08,-.237,-.044,0,-.11,0,-.065][i]??-.075,[-.15,0,.088,.068,.227,0,-.2,0,.09][i]??.065,.02))
 if(i>=30)q.setFromEuler(new T.Euler(i===30?.254:.092,-.088,.012))
 else if(i>=20)q.setFromEuler(new T.Euler(.06,-.075,0))
 if(i===11)q.setFromEuler(new T.Euler(.31,-.17,0))
 if(i===1||i===5)q.setFromEuler(new T.Euler(0,-.16,0))
 if(i===7)q.setFromEuler(new T.Euler(.24,-.34,.018)).multiply(fq[s.faces[f??(!s.v[0]?2:!s.v[1]?3:s.face)]].clone().invert())
 target.copy(q)
}
function rebuild(){
 root.traverse(a=>{a.dispatchEvent({type:'dispose'});a.geometry?.dispose();if(a.material&&!a.material.shared){a.material.map?.dispose();a.material.dispose()}})
 root.clear();view=i>=30?harbor(root,s):model(root,s);desk.userData.shadow.needsUpdate=true
}
function shift(ch=0,step=0,signal=0,wire=0,boost=false,valve=ch===1&&!!db.salvaged){
 let pair=order.slice(ch*2,ch*2+2),[j,k]=itinerary(ch,pair,wire)[step]
 const first=db.first===true&&!ch&&step<3
 if(first&&step===1){j=6;k=0}
 let b=build(j,k)
 if(first){
  b.first=true
  // 转左边一只,另一只跟着回来。读数按原来那块星盘的 3 送进港口,后面的航道不变。
  if(j===6){b.v=[9,3,0];b.initialSignal=3}
 }
 if(db.first===2&&!ch&&step===3)b.guide=true
 b.watch={ch,step,signal,wire,boost,valve}
 if(j>=30){
  b.signal=signal;sites[ch].start(b)
 }else if(j===9)b.locked=true;else if(j===11)fitLock(b,signal)
 open(j,false,0,b)
 if(j>=30&&!first)alarm(ch);if(j===9)alarm(0)
}
function resume(){
 if(db.mode===3){
  if(db.dailyState)return open(db.dailyState.i,false,0,db.dailyState)
  db.mode=0 // old saves had no separate daily board
 }
 if(!db.started||db.active&&!db.watch)return shift()
 if(db.active)return open(db.watch.i,false,0,db.watch)
 open(db.last)
}
function onward(){
 let {ch,step,wire}=s.watch
 if(step+1===itinerary(ch,order.slice(ch*2,ch*2+2),wire).length)return deduce(ch)
 let signal=i>=30?sites[ch].send(s):pulse(s)
 if(i>=30&&!s.k)wire=signal
 if(s.first&&i===6)db.done[0]=true
 else if(i<20&&(pos()%2||i!==0||s.k===1))db.done[i]=true
 if(step===2&&s.first)db.first=2;else if(step>1)delete db.first
 shift(ch,step+1,signal,wire,!!s.primed,i===31?s.valve:s.watch.valve)
}
function open(j,reset=false,k=0,given){
 cursor=-1;held.clear();axis=[0,0];
 dlg.close();travel=null;note('',0);$('#tip').textContent='';i=j;s=given||!reset&&db.states[i]||build(i,k)
 restore(s);s.contrast=db.contrast;d=s.v.slice();replay=level=0;mouse=null;flash=-1;wonAt=s.won?t-4:1e8
 calm0=t;leaving=0;$('#veil').style.opacity=0;
 site(desk,night());room.visible=i===1||i===5;desk.visible=!room.visible
 cam.position.set(0,room.visible?2.15:-3,11.6);cam.lookAt(0,0,0)
 desk.rotation.z=[0,0,.118,-.119,.096,0,-.08,0,-.13][i]??(i%2?-.08:.1)
 orient();root.quaternion.copy(target);zoom=1;z=.88;rebuild();ui();save()
}
let calm0=0,leaving=0
// 两件之间不用找按钮:看完自己接上,点一下就走。
function leave(){if(!leaving){leaving=t+.32;$('#veil').style.opacity=1}}
const opening=()=>!!s?.first&&i<20
function skip(){db.started=true;db.done[0]=true;shift(0,2,3)}
function note(x,sec=2){$('#notice').textContent=x;notice=t+sec}
const lastSection=()=>s.k===count[i]-1,night=()=>s.first?0:chapter(i),pos=()=>order.indexOf(i)
function part(j){
 if(i>=30)return P[i].name(s,j,L)
 if(i===9&&j===99)return L('铅封|Seal')
 let p=L(parts[i]||'机件|Part').split(' ')
 if(i===3||i===4||i===8)return p[0]+' '+(i===4?j*2+1:j+1)
 if(i===2&&j)return L('榫条 |Bar ')+(j+1)
 if(P[i]?.name)return P[i].name(s,j,L)
 if(s.w)return L('行 |Row ')+(Math.floor(j/s.w)+1)+L(' 列 | col ')+(j%s.w+1)
 return p[j]||p[0]+' '+(j+1)
}
function status(){
 if(P[i]?.status)return P[i].status(s,L)
 let v=s.v
 return [
 ()=>v.map(n=>pad(n||12)).join('　'),()=>v.map((x,j)=>(j===s.sel?'▸ ':'')+x+' / '+(s.cap||[8,5,3])[j]).join('　'),
 ()=>L('出榫|Release')+'　'+v[0]+' / 4',
 ()=>L('反射|Reflections')+'　'+trace(v).hits.length+' / 6',
 ()=>L('偏差|Drift')+'　'+force(v),
 ()=>L('乐句|Phrase')+'　'+(v[0]+1)+' / 3　'+((s.tunes||tunes)[v[0]]||[]).map((_,j)=>j<v[1]?'◆':'◇').join(''),
 ()=>v.map(n=>pad(n||12)).join('　'),()=>'',()=>v.reduce((a,b)=>a+b,0)+' / 9'
 ][i]()
}
let help='',cursor=-1,cover=true,modeName=()=>L(['调查|Inquiry','封口令|No hints','限步|Par','每日值班|Daily'][db.mode])
function ui(){
 let a=records[i],w=s.won,last=lastSection(),ch=night()
 document.documentElement.lang=db.en?'en':'zh'
 document.body.classList.toggle('cover',cover);document.title=L('遗物监测局 · 回潮档案|Relic Bureau · The Returning Tide')
 $('#brand').textContent=L('遗物监测局|Relic Bureau')
 $('#files').textContent=L(!cover&&db.mode===3?'挑战|Challenges':'卷宗|Files')
 $('#pause').textContent='Ⅱ'
 $('#lang').textContent=db.en?'中文':'EN'
 $('#sound').textContent=mute?'♩ ×':'♫'
 $('#case').innerHTML='<span>'+pad(ch+1)+'　'+L(nights[ch])+'</span><span>'+L('第 |Stage ')+pad(s.k+1)+' / '+pad(count[i])+'</span>'
 $('#reading').textContent=s.ball&&!w?modeName():w?L(last?'值班记录|Shift log':'修复进度|Restoration'):modeName()+'　'+s.moves+L(' 步| moves')+(!s.watch&&db.mode===2?' / '+limit():'')
 $('h1').textContent=L(a[0])
 $('#pips').innerHTML=Array.from({length:count[i]},(_,j)=>'<i class="'+(s.k===j?'now':j<s.k?'done':'')+'"></i>').join('')
 if(i===1&&s.sel>=0&&!w)$('#reading').textContent=L('请选择接水壶|Pick the receiving vessel')
 let instruction=P[i].prompt?.(s,L)||L(a[1])
 if(i===0&&s.k<2){
  let j=s.v.findIndex(x=>x)
  if(j>=0)instruction=L(['轻点外环一次。让玉星对准顶端的金针。|Tap the outer ring once to bring its star to the gold index.','外环会带动中环反转。先将外环顺时针拨回十二点。|The rim reverses the middle. Turn the rim clockwise to twelve.'][s.k])
  if(j===0&&!s.k&&s.v[0]!==11)instruction=L('转动外环，让玉星对准顶端的金针。|Turn the rim to bring its star to the gold index.')
  if(j>0)instruction=L('现在拨动|Now turn the ')+part(j)+L('，让玉星回到正上方。| to bring its star to the top.')
 }
 $('#note').textContent=w?last?L(a[4]):(P[i].clue?.[s.k]?L(P[i].clue[s.k]):L('已修复第 |Restored layer ')+(s.k+1)+L(' 层。铜片脱落，露出更深的刻痕。|. A plate falls away to reveal deeper markings.')):instruction
 document.body.dataset.instrument=i
 document.body.classList.toggle('first',opening()&&!cover)
 document.body.classList.toggle('port',!!s.first&&i===30&&!cover);document.body.classList.toggle('lead',!!s.guide&&!cover)
 $('#skip').textContent=L('跳过|Skip')+' ›'
 const said=opening()?lines(i,w,L):''
 if($('#cold').innerHTML!==said)$('#cold').innerHTML=said
 $('#cold').className=i===0?(w?'title':'mid'):w?'found':'side'
 if(s.first&&i===30&&!w&&s.v[1]===1&&!s.v[2])$('#note').textContent=L('还差一座。左边漂着求救瓶，愿意就顺路捞起来。|One more to light. A bottle is adrift on the left, if you care to fetch it.')
 if(s.first&&i===30&&!w&&!s.v[1]&&!s.v[2])$('#note').textContent=L('船在等光。点箭头放船，把两座航标点亮。|The boat is waiting for light. Tap an arrow to send it. Light both buoys.')
 $('#status').textContent=w?L(last?'证物归档|Filed':'已复原|Restored')+'　'+(s.ball?s.ball.bumps+L(' 次碰撞| contacts'):s.moves+L(' 次操作| moves')):status()
 if(!s.watch&&s.ball&&!w&&db.mode===2)$('#reading').textContent=modeName()+'　'+s.ball.bumps+' / '+limit()
 if(w&&s.badge)$('#status').textContent+=s.badge===1?'　◇':'　◆'
 $('#help').textContent=level&&!w?(level===3?help:L(a[1+level])):''
 let grid=!w&&[0,6].includes(i)&&(!!s.watch||db.mode!==2)
 for(let key of ['#reading','#status'])$(key).classList.toggle('readout',grid)
 if(grid){
  $('#reading').innerHTML=[0,1,2].map(j=>'<span>'+part(j)+'</span>').join('')
  $('#status').innerHTML=s.v.map(n=>'<span>'+(n?'◇ ':'◆ ')+pad(n||12)+'</span>').join('')
 }
 $('#hint').textContent=w?L(db.mode===3?'结束值班|Finish':!last?'下一层|Continue':i>=20?'合卷推理|Deduce':pos()%2?'冲洗底片|Develop':'下一件|Next relic')+'  ›':level===3?L('收起|Close'):level===2?L('下一步|Next'):L('提示|Hint')+(level?' II':'')
 if(w&&!s.watch&&db.mode!==3&&db.sealed[ch])$('#hint').textContent=L('返回卷宗|Back to files')+'　›'
 $('#hint').disabled=!w&&!s.watch&&db.mode===1;$('#hint').removeAttribute('aria-label')
 $('#repeat').hidden=w||i!==5&&!s.locked;$('#repeat').textContent=L(i===9?'翻面|Flip':'试听|Listen')
 $('#undo').hidden=w;$('#undo').disabled=!s.log.length;$('#undo').textContent=i>=20?L('撤回|Undo'):'↶'
 $('#undo').title=L('撤回|Undo')
 $('#reset').textContent=L(w?'重玩|Replay':'重置|Reset')
 $('#home').textContent=L(i===7?'追踪|Track':'镜头归位|Reset view')
 $('main').classList.toggle('won',w)
 $('#film').hidden=w||i>=30||i<20
 if(i>=20&&i<30&&!w){
  let now=cast(s.v),show=a=>'<div class="neg">'+a.map((x,j)=>'<span class="'+(x&&now[j]===s.film[j]?'equal':x?'mark':'')+'">'+(x||'')+'</span>').join('')+'</div>'
  $('#film').innerHTML='<div>'+L('底片|Film')+show(s.film)+'</div><div>'+L('投影|Cast')+show(now)+'</div>'
  $('#spin').innerHTML=['←','→','↑','↓','↶','↷'].map((x,j)=>'<button aria-label="'+part(j)+'">'+x+'</button>').join('')
  Array.from($('#spin').children).forEach((a,j)=>a.onclick=()=>move(j))
 }
 $('#spin').hidden=i<20||i>=30||w
 if(s.watch){
  if(!w&&!grid&&!(i===1&&s.sel>=0))$('#reading').textContent=L('值夜　|Watch　')+s.moves+L(' 步| moves')
  const {step,signal,wire}=s.watch,route=itinerary(ch,order.slice(ch*2,ch*2+2),wire),next=route[step+1]
  $('#case').innerHTML='<span>'+pad(ch+1)+'　'+L(nights[ch])+'</span><span>'+pad(step+1)+' / '+pad(route.length)+'</span>'
  $('#pips').innerHTML=route.map((a,j)=>'<i class="'+(step===j?'now':j<step?'done':'')+'"></i>').join('')
  if(i>=30){
   $('#reading').textContent=transmission(ch,s.k,signal,L)
   if(w)$('#note').textContent=L(s.k?sites[ch].end:sites[ch].middle)
  }else if(w)$('#note').textContent=L(i===0&&s.k===0?'第一盏灯醒了。第二圈在倒转。|The first lamp stirs. The second ring turns backwards.':i<20?a[4]:inquiry[ch][4])
  else if(i<20&&pos()%2)$('#reading').textContent=L(sites[ch].title)+'　'+signal
  if(w&&next&&next[0]>=30)$('#status').textContent=transmission(ch,next[1],pulse(s),L)
  if(i===9&&!w&&s.locked)$('#reading').textContent=L(wire===21?'求救瓶里的近岸图|Inner route from bottle':'远海航线|Offshore passage')
  if(i===30&&w&&!s.k)$('#status').textContent=L(s.v[2]?'航图已送入连星仪|Chart sent to loom':'连星仪接入远海线|Offshore line connected')
  if(i===31&&w&&s.k&&s.v[3]<s.rain.length)$('#status').textContent=L('提前退潮　省下 |Early ebb   Saved ')+(s.rain.length-s.v[3])+L(' 拍| beats')
  if(i===31&&w&&!s.k)$('#status').textContent=L('余水　|Reserves　')+sites[1].send(s)+L('　→ 分水闸|   → Aqueduct')
  if(i===10&&!w){
   let on=flow(s).size,n=Math.ceil(s.v.length/2)
   $('#reading').textContent=s.primed?L('蓄压完成　回泵 ＋1|Primed   Pump +1'):L('通水 |Feed ')+n+L(' 管可蓄压，接满前按| pipes. Prime before full.')
   $('#repeat').hidden=s.primed||on<n
   $('#repeat').textContent=L('蓄压|Prime')
  }
  if(i===11&&s.extract){
   $('#reading').textContent=L('A　出口　　 C　引路铃|A  Exit     C  Decoy')
   if(w)$('#status').textContent=L(s.v.at(-1)===2?'引路铃　→　门外人|Decoy   →   The Visitor':'携重轮离开|Carrying disc')
   else if(level===1||level===2)$('#help').textContent=L(level===1?'先腾空目标柱，另一侧叠放三个小轮。|Clear the destination. Stack three small discs opposite.':'想拿铃声，把三个小轮都叠到 A。|Stack the three smaller discs on A for the bell.')
  }
  if(i===32&&s.v[4]&&!w&&!s.spill){
   $('#repeat').hidden=s.v[4]!==1||s.spill
   $('#repeat').textContent=L('摇铃|Ring')
   $('#reading').textContent=L(s.v[4]===1?'引路铃　× 1|Decoy   × 1':'视线移开|Unseen')
  }
  if(i===30&&s.k){
   if(remaining(s)){
    $('#reading').textContent=L('浮圈下沉还剩 |Float sinks in ')+remaining(s)+L(' 航| moves')
    if(level===2)$('#help').textContent=L('想捞轮，试着从左下往北、东、南、东、南。|To salvage from the start try N E S E S.')
   }else if(s.salvaged){
    $('#reading').textContent=L('泄水轮　→　泵房|Wheel   →   Pump House')
    if(w)$('#note').textContent=L('救生圈里绑着一只泄水轮。明夜能让三口井同时降水。空船的座椅上，躺着两张相同的值班牌。|A wheel lashed to a life ring will drain all three wells tomorrow. Two identical badges lie on the empty seat.')
   }
  }
  if(i===31&&s.watch.boost)$('#reading').textContent=L('蓄压回泵　每次抽五格|Primed   Drain five')
  if(i===31&&s.valve&&!w&&!s.spill){
   $('#reading').textContent=L('泄水轮 ×1　三井各减二，不走拍|Wheel ×1   All −2, no surge')
   $('#repeat').hidden=false;$('#repeat').textContent=L('泄水|Vent')
  }
  if(i===1&&s.watch.valve&&w)$('#reading').textContent=L('浮圈上的泄水轮已装好|Salvaged wheel fitted')
  if(i===10&&w&&s.watch.valve)$('#reading').textContent=L('泄水轮留到回程|Wheel saved for return')
  if(i===9&&!s.locked&&!w)$('#reading').textContent=L(wire===21?'近岸线　|Inner　':'远海线　|Offshore　')+s.keys.map((x,j)=>s.v.includes(x)?'◆':['Ⅰ','Ⅱ','Ⅲ'][j]).join(' ─ ')
  if(s.guide&&w)$('#status').textContent=L('航线已送回港口|Course sent to the port')
  if(w)$('#hint').textContent=L(next?records[next[0]][0]:'合卷推理|Deduce')+'　›'
 }
 document.body.classList.toggle('field',i>=30)
 document.body.classList.toggle('outage',!!s.watch&&(i===9||i===30&&(s.k===1?!s.won:w))&&!cover)
 decorate(L,w,mute,tall)
 $('#intro').innerHTML='<small>'+L('沿海观测站　／　第七层|COASTAL STATION　／　LEVEL VII')+'</small><h2>'+L('回潮档案|The Returning Tide')+'</h2><p>'+L('今晚是我第一次值夜。<br>三年前的交班簿上，为什么有我的签名？|My first night here. Why is my name in a log signed three years ago?')+'</p>'
 $('#begin').textContent=L(db.started?'继续调查|Resume':'领取值班牌|Take the badge')+'　›'
 $('#slot').textContent=L('存档 |File ')+pad(slot+1)
 $('#settings').textContent=L('设置|Options')
}
function dialog(title,body='',buttons=[],back=()=>dlg.close()){
 dlg.innerHTML='<h2>'+title+'</h2>'+body
 for(let [txt,f,disabled] of buttons.concat(back?[[L('返回|Back'),back]]:[])){
  let b=document.createElement('button');b.textContent=txt;b.onclick=f;b.disabled=!!disabled;dlg.append(b)
 }
 mouse=null;held.clear();if(!dlg.open)dlg.showModal()
 if(dlg.querySelector('.proof')){dlg.tabIndex=-1;dlg.focus()}else dlg.querySelector('button:enabled')?.focus();dlg.scrollTop=0
}
function archive(){
 if(db.mode===3)return modes()
 dialog(L('十夜卷宗|Ten nights'),'<p>'+modeName()+'　'+order.filter(j=>db.done[j]).length+' / 20</p>',nights.map((name,j)=>[pad(j+1)+'　'+L(name)+'　'+(db.sealed[j]?'◆':db.done[order[j*2]]?'◇':''),()=>folder(j),j&&!db.sealed[j-1]]).concat(db.ends.map(j=>[L(endings[j][0]),()=>finale(j)])))
}
function folder(ch){
 let pair=order.slice(ch*2,ch*2+2)
 if(!db.sealed[ch]){
  let b=db.logbook?.[ch]
  return b&&b.watch.ch===ch?open(b.i,false,0,b):shift(ch)
 }
 dialog(L(nights[ch]),pair.map(j=>db.done[j]?'<p>'+L(records[j][4])+'</p>':'').join(''),[[L('重值本夜|Replay watch'),()=>shift(ch)],...pair.map((j,a)=>[L(records[j][0])+(db.done[j]?'　◆':''),()=>sections(j),a&&!db.done[pair[0]]]),[L('重影底片|Double Image'),()=>sections(20+ch)]],archive)
}
function sections(j){
 let k=db.sealed[chapter(j)]?count[j]:Math.min(count[j],(db.cleared?.[j]||0)+1)
 dialog(L(records[j][0]),'',Array.from({length:k},(_,n)=>[
  pad(n+1)+'　'+(db.layers?.[j+'.'+n]||db.states[j]?.k===n&&db.states[j]?.won?L(P[j].clue?.[n]||'已复原|Restored'):db.states[j]?.k===n?L('继续检视|Resume'):L('检视|Inspect')),
  ()=>{if(n===db.states[j]?.k&&!db.states[j]?.won)open(j);else open(j,true,n)}
 ]),()=>folder(chapter(j)))
}
function deduce(ch){
 let [,, ,why,right]=deposition[ch], [q,a,b,c,hint]=inquiry[ch]
 let candidates=[a,b,c]
 if(ch%3!==0){let idx=ch%2;[candidates[2],candidates[idx]]=[candidates[idx],candidates[2]];if(idx===right)right=2}
 let body='<div class="proof"><section>'+order.slice(ch*2,ch*2+2).map(j=>'<h3>'+L(records[j][0])+'</h3><p>'+L(records[j][4])+'</p>').join('')+'</section><section><h3>'+L('底片批注|Contact print')+'</h3><p>'+L(hint)+'</p><div class="stamp">VII<br>013</div></section></div>'
 dialog(L(q),body,candidates.map((txt,j)=>[L(txt),()=>{
  if(j!==right){action(0,0,false);dlg.querySelectorAll('button')[j].disabled=true;dlg.querySelector('h2').textContent=L('证词不合 · |Try again · ')+L(q);return}
  if(!ch&&s.salvaged)db.salvaged=true
  db.sealed[ch]=true;db.done[order[ch*2]]=db.done[order[ch*2+1]]=true;save();bell(3)
  dialog(L(nights[ch])+'　◆','<p>'+L(why)+'</p>',ch===9?endings.map(([n],k)=>[L(n),()=>finale(k)]):[[L('下一夜|Next night')+' · '+L(nights[ch+1])+'　›',()=>shift(ch+1)]])
 }]))
}
function finale(j){
 if(!db.ends.includes(j))db.ends.push(j);save()
 dialog(L(endings[j][0]),'<article class="signed"><small>VII　／　013　　'+(j?'00 : 00':'06 : 01')+'</small><p>'+L(endings[j][1])+'</p><p>'+L(j?'我没有开门。门外的我却说：「我记得你。」|I do not open the door. My voice outside says, “I remember you.”':'走到堤上，母亲正拎着一双干鞋等我。她低头看了看表。「早了一分钟。」|On the dyke Mother waits with a dry pair of shoes. She checks her watch. “A minute early.”')+'</p><strong>'+L(j?'续值|ON DUTY':'结案|CLOSED')+'</strong></article>',[[L('复查挑战|Challenges'),modes],[L('查阅卷宗|Files'),archive],[L('制作名单|Credits'),credits]])
}
function credits(){dialog(L('制作名单|Credits'),'<p>'+L('遗物监测局　·　回潮档案<br>设计、编程、器物建模与合成配乐<br>Codex　／　回潮档案制作组|Relic Bureau · The Returning Tide<br>Design, code, models and score<br>Codex · Returning Tide project')+'</p><p>Three.js　·　MIT<br>LXGW WenKai　·　OFL 1.1</p>')}
function selectSlot(){
 dialog(L('值班牌|Save files'),'',slots.map((a,j)=>[pad(j+1)+'　'+L(a.started?nights[chapter(a.last)]:'空白|Empty')+'　'+order.filter(k=>a.done[k]).length+' / 20',()=>{save();let {en}=db;db=slots[slot=j];db.en??=en;if(!db.started)delete db.first;mute=params.has("mute")||db.off;cover=true;resume();apply()}]))
}
function apply(){
 document.body.classList.toggle('contrast',!!db.contrast)
 if(s&&s.contrast!==db.contrast){s.contrast=db.contrast;rebuild()}
 document.body.style.setProperty('--sub',db.large?'1.16em':'1em')
 volume(db.volume);audio(!mute);resize();save()
}
function settings(){
 const toggle=(a,k)=>[L(a)+'　'+L(db[k]?'开|On':'关|Off'),()=>{db[k]=!db[k];apply();settings()}]
 dialog(L('设置|Options'),'',[
 [L('画质|Graphics')+'　'+L(['自动|Auto','节能|Low','精细|High'][db.quality]),()=>{db.quality=(db.quality+1)%3;apply();settings()}],
 [L('音量|Volume')+'　'+Math.round(db.volume*100)+'%',()=>{db.volume=(Math.round(db.volume*5)+1)%6/5;apply();settings()}],
 ...(crisp.touch?[]:[[L('键位|Keys')+'　'+(db.alt?'J / K / L':'A / S / D'),()=>{db.alt=!db.alt;apply();settings()}]]),
 toggle('大号字幕|Large text','large'),toggle('色弱标记|Colour assist','contrast'),toggle('减少晃动|Reduce motion','calm'),
 [L('操作图解|Controls'),guide],[L('制作名单|Credits'),credits]])
}
function guide(){if(crisp.touch)return dialog(L('操作|Controls'),'<p>'+L('转环轻点一格，拖动可反转。双指缩放。<br>引航点四边的箭头开船；滚珠按住空处拖动来倾斜；底片上下左右划动来翻转。|Tap rings once or drag to reverse. Pinch to zoom.<br>Tap the edge arrows to send boats. Hold and drag to tilt marbles. Swipe to flip film.')+'</p>')
 dialog(L('操作|Controls'),'<p>'+L('转环轻点一格，拖动可反转。双指缩放。<br>方向键或十字键选零件，回车或手柄 A 操作。X 反转，B 撤回，Y 提示，Start 暂停。|Tap rings once or drag to reverse. Pinch to zoom.<br>Arrows or D-pad select. Enter or A acts, X reverses, B undoes, Y hints, Start pauses.')+'</p><p>'+(db.alt?'J / K / L':'A / S / D')+L('　上件、反拨、下件<br>引航方向键开船，滚珠方向键倾斜，底片方向键翻转、Q/R 逆/顺转<br>H 提示　Z 撤回　Esc 暂停|　Previous, reverse, next<br>Arrows steer boats, tilt marbles or flip film. Q/R rotate film CCW/CW.<br>H hint　Z undo　Esc pause')+'</p>')}
function pause(){
 if(cover)return settings()
 save()
 dialog(L('暂停|Paused'),'<p>'+L(nights[night()])+'　/　'+L(records[i][0])+'　'+(lost?L('存档失败|Save failed'):L('已保存|Saved'))+'</p>',[
 [L('继续|Resume'),()=>dlg.close()],[L('卷宗|Files'),archive,db.mode===3],[L('设置|Options'),settings],[L('成就|Awards'),awards],[L('挑战|Challenges'),modes],[L('回标题|Title'),()=>{dlg.close();cover=true;ui()}]])
}
function awards(){
 let all=order.map(j=>[L('修复　|Restore ')+L(records[j][0]),db.done[j]]).concat(nights.map((n,j)=>[L('勘破　|Solve ')+L(n),db.sealed[j]]),endings.map(([n],j)=>[L(n),db.ends.includes(j)]))
 dialog(L('成就|Awards')+'　'+all.filter(a=>a[1]).length+' / '+all.length,all.map(([n,b])=>'<div class="award">'+(b?'◆　':'◇　')+n+'</div>').join(''))
}
function medal(){
 if(s.watch)return 0
 return (db.mode===1&&!s.used?1:db.mode===2&&(s.ball?s.ball.bumps:s.moves)<=limit()?2:0)
}
function modes(){
 let awards=Object.values(db.medals||{})
 let eligible=L('已获挑战章|Challenge seals')+'　◇ '+awards.filter(x=>x&1).length+'　◆ '+awards.filter(x=>x&2).length
 let daily=db.daily===new Date().toISOString().slice(0,10)
 dialog(L('挑战|Challenges'),'<p>'+eligible+'</p><p>'+L('封卷后在卷宗内选单件深查才计章。◇ 本次未看提示（看过请重置），◆ 参考解加两步，滚珠按碰撞计奖。重值本夜不计章。每日值班另存一节。|Choose a single stage in Files to earn seals. ◇ No hints this attempt (reset after hints). ◆ Reference route + 2 actions, or a contact target for marbles. Whole nights are exempt. Daily saves separately.')+'</p>',[0,1,2,3].map(m=>[L(['调查|Inquiry','封口令|No hints','限步|Par','每日值班|Daily'][m])+(m===3&&daily?'　✓':''),()=>{
  if(db.mode===3){db.mode=0;resume()}
  db.mode=m;level=0
  if(m===3){
   let day=Math.floor(Date.now()/86400000),j=order[day%20],date=new Date(day*86400000).toISOString().slice(0,10)
   if(db.dailyDate===date&&db.dailyState)return open(db.dailyState.i,false,0,db.dailyState)
   db.dailyDate=date;open(j,true,(day*17)%count[j])
  }else{dlg.close();ui();save()}
 },m&&!db.ends.length]))
}
function limit(){if(s.ball)return i===19?5+s.k*2:8;if(s.parVersion!==2){
 let ref=build(i,s.k),path=P[i].path?.(ref)
 for(let a of path||[])play(ref,...a)
 s.par=(ref.won?ref.moves:80)+2;s.parVersion=2
}return s.par}
$('#skip').onclick=skip
$('#begin').onclick=()=>{cover=false;if(!db.started){db.first=true;shift()}db.started=true;ui();save()}
$('#slot').onclick=selectSlot
$('#settings').onclick=settings
$('#pause').onclick=pause
$('#files').onclick=()=>cover?selectSlot():db.mode===3?modes():archive()
$('#lang').onclick=()=>{db.en=!db.en;level=0;ui();save()}
$('#sound').onclick=()=>{db.off=mute=!mute;audio(!mute);if(!mute)click();ui();save()}
$('#home').onclick=()=>{orient();zoom=1}
$('#hint').onclick=()=>{
 if(s.won){
  if(db.mode===3){db.mode=0;db.daily=db.dailyDate;delete db.dailyState;resume();note(db.daily+' '+L('值班完成|Shift complete'));return}
  if(opening())return leave()
  if(s.watch)return onward()
  if(db.sealed[night()])return folder(night())
  if(!lastSection())open(i,true,s.k+1)
  else if(i>=20)deduce(night())
  else if(pos()%2)open(20+night())
  else open(order[pos()+1])
 }else{
  level=(level+1)%4
  if(level===3){
   if(i===19){let j=route(s)[0]??s.end;help=L('滚向第 |Roll to row ')+(1+Math.floor(j/s.size))+L(' 行，第 |, column ')+(1+j%s.size)+L(' 列。|.')}
   else if(i===7)help=L(!s.v[0]||!s.v[1]?'按红锁。|Press red.':!gate(s,s.face)?'点金色齿轮，直到红闸收起。|Turn the cog until the red gate opens.':s.face===5?'向中心，减速。|Brake at centre.':({'-1,0':'向左|Left','1,0':'向右|Right','0,1':'向上|Up','0,-1':'向下|Down'})[s.doors[s.face]])
   else help=s.spill?L('先撤回一步。|Undo one move.'):describe(s,L,part)
  }
  s.used=true;save();ui()
 }
}
$('#reset').onclick=()=>s.watch?shift(...['ch','step','signal','wire','boost','valve'].map(k=>s.watch[k])):open(i,true,s.k)
$('#undo').onclick=()=>{
 if(!s.log.length||s.won)return
 let log=s.log;s={...JSON.parse(log.pop()),log,used:s.used,contrast:db.contrast};restore(s);mouse=null;replay=0;level=0;d=s.v.slice();rebuild();if(i===7||s.locked)orient();save();ui()
}
$('#repeat').onclick=()=>{if(i===32){move(4);return}if((i===10&&s.watch)||(i===31&&s.valve)){move(99);return}if(s.locked){target.setFromEuler(new T.Euler(.07,PI-.12,0));return}replay=1;start=t+.25;note(L("请听留音|Listen"),4)}
function light(j){flash=j;flashEnd=t+.32}
function move(id,n=1){
 if(s.won||replay||s.air)return
 if(s.spill)return $('#undo').click()
 if(!s.watch&&db.mode===2&&!s.ball&&s.moves>=limit()){note(L('超出步数，请撤回。|Over par. Undo a move.'));return}
 let old=s.face,oldTune=s.v[0],left=remaining(s),ok=play(s,id,n)
 if(ok&&left){
  if(s.salvaged){bell(1);bell(3,.16);bell(4,.29);note(L('起获泄水轮　明夜可用|Drain wheel aboard for tomorrow'),2.6)}
  else if(!remaining(s)){bell(0);note(L('浮圈沉没　航灯仍在|Float lost. Follow the buoys.'))}
  else if(left<=4)bell(0,0,.05)
 }
 if(i===31&&id===99&&ok){alarm(1);note(L('三井泄水　潮拍不变|Vented · no surge'))}
 level=0;calm0=t;if(ok)db.started=true
 if(opening()&&ok==='win')awaken(i,i?.95:.34)
 else action(i===31?1:i,id,ok)
 if(s.first&&i===30&&ok&&s.v[1]>JSON.parse(s.log.at(-1)).v[1]){bell(2,.2);bell(4,.38);bell(0,.38,.09)}
 kick=!ok||ok==='mistake'?.075:ok==='win'?.046:.017;impact=t
 if(!ok||ok==='mistake')note(L(ok==='mistake'?i===35?'错音，本拍可重敲或等下一圈|Try again this beat or next pass':'错音，请重奏本句|Try this phrase again':i===7?'先释放锁扣或退出盲道|Check catches or return first':'已受阻|Blocked'))
 if(i===10&&ok&&id===99){bell(4);note(L('泵已蓄压 · 每次多抽一格|Primed · One extra unit'))}
 if(i===30&&ok&&s.v[2]&&!JSON.parse(s.log.at(-1)).v[2]){bell(3);bell(4,.19);note(L('航图入手 · 近岸线|Chart recovered · Inner passage'))}
 if(i===38&&id<4)for(let k=0;k<=id;k++)bell(id,k*.159,.046)
 if(i===32&&id===4&&ok){bell(4);bell(1,.16)}
 if(i===35){bell(id*2);if(id===1)bell(4,.028,.063)}
 if(i===9&&id===99){cursor=-1;orient()};if(i===30&&s.won&&!s.k)alarm(0);if(i===8||i>=30)light(id)
 if(i===5){
  light(id)
  if(s.v[0]!==oldTune&&!s.won){replay=1;start=t+.8}
 }
 if(i===7&&ok){rebuild();orient()}
 if(ok==='spill')alarm(night())
 if(i===3||P[i].refresh)rebuild()
 if(replay)note(L('请听留音|Listen'),4);if(s.won){s.badge=medal();wonAt=t+(i===7?.5:opening()?i?.95:.34:0);zoom=1;if(i!==7)orient();if(!s.watch&&lastSection()&&db.mode!==3)db.done[i]=true}
 save();ui()
}
let held=new Set(),axis=[0,0],lastBump=-10,stored=0
let ray=new T.Raycaster(),pointers=new Map(),span
function pick(x,y){
 ray.setFromCamera(new T.Vector2(2*x/innerWidth-1,1-2*y/innerHeight),cam)
 let best=null,b=Infinity
 for(let h of view.hits){
  if(i===9&&((h.id===99)!==(V(0,0,1).applyQuaternion(root.quaternion).dot(cam.position)<0)))continue
  let a=ray.intersectObject(h.a,false)[0]
  if(!a||a.distance-h.priority>=b)continue
  if(i===7){
   let f=h.a.parent
   while(f?.parent!==view.plate&&f?.parent)f=f.parent
   if(f?.getWorldPosition(V()).dot(cam.position)<6.1)continue
  }
  b=a.distance-h.priority;best=h
 }
 return best
}
function xy(v){
 let a=v.clone().project(cam);return {x:(1+a.x)*innerWidth/2,y:(1-a.y)*innerHeight/2}
}
function screen(h){return xy(h.a.localToWorld(h.point.clone()))}
function center(h){return xy(h.a.parent.localToWorld(V()))}
function angle(h,x,y){let c=center(h);return Math.atan2(y-c.y,x-c.x)}
function turn(x,y){target.premultiply(new T.Quaternion().setFromEuler(new T.Euler(y,x,0))).normalize()}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
function mag(k){zoom=clamp(zoom*k,.7,1.95)}
canvas.onwheel=e=>{e.preventDefault();mag(Math.exp(-e.deltaY*.001))}
function dist(){let [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
// A stroke from the lit stud uses exactly the single-tap rules. Sample
// between pointer events so a fast pass along a row crosses every stud.
function drawStars(m,x,y){
 if(m.board!==s||s.won)return
 const dx=x-m.a,dy=y-m.b
 const n=clamp(Math.ceil(Math.hypot(dx,dy)/Math.min(18,innerWidth/36)),1,96)
 for(let k=1;k<=n&&!s.won;k++){
  let j=pick(m.a+dx*k/n,m.b+dy*k/n)?.id
  if(j==null||j===99||j===m.lastStud)continue
  m.lastStud=j
  if(j===s.v.at(-1)){m.stray=false;continue}
  if(m.stray)continue
  const length=s.v.length
  move(j)
  if(s.v.length===length){
   m.stray=true
   note(L('回到亮星，再沿铜线走|Return to the glowing star and follow the links'),1.35)
  }else if(!s.won){
   note('',0)
   const index=s.keys?.indexOf(j)??-1
   if(index>=0&&s.v.length>length)bell(2+index,0,.105)
  }
 }
 m.a=x;m.b=y
}
canvas.onpointerdown=e=>{
 if(cover)return;cursor=-1
 let {clientX:x,clientY:y,pointerId:id}=e
 if(e.isTrusted)canvas.setPointerCapture(id);pointers.set(id,{x,y});$('#tip').textContent=''
 if(pointers.size>1){span=dist();mouse=null;return}
 if(opening()&&s.won){if(t>wonAt+.8)leave();return}
 let h=!s.won&&!travel&&!replay&&pick(x,y)
 // 头一件按在盘上哪里都算转外圈
 if(h&&s.first&&i===0)h=view.hits.find(a=>a.id===0)
 calm0=t
 mouse={h,trail:i===10&&s.watch&&h?[h.id]:null,tilt:s.ball&&!h&&!s.won?[0,0]:null,x,y,a:x,b:y,delta:0,last:h?angle(h,x,y):0}
 if(i===9&&!s.locked&&h&&h.id===s.v.at(-1)){
  mouse.board=s;mouse.lastStud=h.id
 }
}
canvas.onpointermove=e=>{
 let {clientX:x,clientY:y,pointerId:id}=e
 if(pointers.has(id))pointers.set(id,{x,y})
 if(pointers.size>1){let m=dist();mag(m/Math.max(1,span));span=m;return}
 if(!mouse){
  if(e.pointerType==='touch')return
  let h=!s.won&&pick(x,y),tip=$('#tip')
  tip.textContent=h?part(h.id):'';tip.style.left=Math.min(innerWidth-118,x+16)+'px';tip.style.top=y+18+'px'
  canvas.style.cursor=h?'pointer':'grab';return
 }
 let m=mouse,h=m.h
 if(m.board)return drawStars(m,x,y)
 if(i>=20&&i<30&&!s.won){}
 else if(m.tilt){let r=Math.min(90,innerWidth*.18);m.tilt=[(x-m.x)/r,(m.y-y)/r]}
 else if(!h)turn((x-m.a)*.009,(y-m.b)*.009)
 else if(m.trail){
  let j=pick(x,y)?.id
  if(j==null||j===m.trail.at(-1))return
  let trail=j===m.trail.at(-2)?m.trail.slice(0,-1):[...m.trail,j]
  let plan=trail.length>1?threadPipe(s,trail):s.v
  if(!plan){
   if(!m.blocked)note(L('管口不合，退一格换方向|No fit. Trace back and turn.'),1.2)
   m.blocked=true
   return
  }
  m.trail=trail;m.plan=plan;m.blocked=false
  note(L('连管　|Route   ')+trail.length+L(' 节　·　通水 |   ·   Fed ')+flow({...s,v:plan}).size+' / '+s.v.length,1.2)
  click(1)
 }
 else if(h.kind==='turn'){
  let u=angle(h,x,y),q=u-m.last;m.last=u
  let u0=m.delta;m.delta+=Math.atan2(Math.sin(q),Math.cos(q))*(i===7?4:12)/tau;if(Math.round(u0)!==Math.round(m.delta))click(1)
  if(opening()&&meet(m,u0))return
 }else if(i===2){
  let e=h.kind==='x'?V(G,0,0):V(0,G,0),o=xy(root.localToWorld(V())),u=xy(root.localToWorld(e)),dx=u.x-o.x,dy=u.y-o.y
  m.delta=((x-m.x)*dx+(y-m.y)*dy)/Math.max(4,dx*dx+dy*dy)
 }
 m.a=x;m.b=y
}
// 对准的那一刻就咬住,不用等松手,也不会转过头
function meet(m,from){
 const lo=Math.min(from,m.delta)-.12,hi=Math.max(from,m.delta)+.12
 for(let n=Math.ceil(lo);n<=hi;n++){
  if(!n)continue
  const v=s.v.slice(),row=i===0?[1,0,0]:[[1,-1,0],[0,1,-1],[2,0,1]][m.h.id]
  if(i===0){v[0]+=n;v[1]-=n}else row.forEach((x,j)=>v[j]+=x*n)
  if(v.every(x=>!mod(x))){mouse=null;move(m.h.id,n);return true}
 }
}
canvas.onpointerup=e=>{
 pointers.delete(e.pointerId)
 let m=mouse;mouse=null
 if(m?.board)return drawStars(m,e.clientX,e.clientY)
 if(i>=20&&i<30&&m&&!s.won){
  let x=e.clientX-m.x,y=e.clientY-m.y
  if(Math.hypot(x,y)>15)move(Math.abs(x)>Math.abs(y)?x>0?1:0:y<0?2:3)
  return
 }
 if(!m?.h)return
 if(m.trail&&m.trail.length>1){
  note('',0)
  if(m.plan.some((x,k)=>x!==s.v[k]))move(m.h.id,m.trail)
  return
 }
 if(m.trail&&m.blocked)return
 let {h,delta}=m,n=Math.round(delta)
 if(Math.hypot(m.x-e.clientX,m.y-e.clientY)<8||h.kind==='tap')n=1
 if(n)move(h.id,n)
}
canvas.onpointercancel=e=>{mouse=null;pointers.delete(e.pointerId)}
canvas.onpointerleave=()=>$('#tip').textContent=''
function select(n){
 let list=[...new Set(view.hits.map(h=>h.id))]
 if(!list.length)return
 cursor=list[mod(list.indexOf(cursor)<0?(n>0?0:list.length-1):list.indexOf(cursor)+n,list.length)]
}
function control(a){
 if(dlg.open||cover){
  let list=[...(dlg.open?dlg:$('#title')).querySelectorAll('button:enabled')]
  if(a==='back'||a==='pause'){if(dlg.open)dlg.close();return}
  if(a==='use'){(list.includes(document.activeElement)?document.activeElement:list[0])?.click();return}
  if(a==='prev'||a==='next')list[mod(list.indexOf(document.activeElement)+(a==='next'?1:-1),list.length)]?.focus()
  return
 }
 if(a==='pause')return pause()
 if(a==='hint'||a==='use'&&s.won)return $('#hint').click()
 if(a==='back')return $('#undo').click()
 if(a==='listen'&&(i===5||s.locked||i===32&&s.v[4]===1&&!s.spill||i===10&&s.watch||i===31&&s.valve&&!s.spill)&&!s.won)return $('#repeat').click()
 if(i>=20&&i<30&&!s.won){let j=['prev','next','use','reverse','listen'].indexOf(a);if(j>=0)move([0,1,2,3,5][j]);return}
 if(a==='prev'||a==='next')return select(a==='next'?1:-1)
 if(a==='use'||a==='reverse'){
  if(i===7){let j=!s.v[0]?0:!s.v[1]?1:s.face===1?2:s.face===3?3:null;if(j!=null)move(j,a==='reverse'?-1:1);return}
  if(s.locked){if(V(0,0,1).applyQuaternion(root.quaternion).z>0)return $('#repeat').click();cursor=99}
  if(cursor<0)select(1)
  if(cursor>=0)move(cursor,a==='use'?1:-1)
 }
}
window.onkeydown=e=>{
 if(!dlg.open&&!cover&&i>=20&&i<30&&!s.won&&e.key==='q'){e.preventDefault();if(!e.repeat)move(4);return}
 if(!dlg.open&&!cover&&i===30&&!s.won&&e.key.startsWith('Arrow')){e.preventDefault();if(!e.repeat)move(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key));return}
 if(!dlg.open&&!cover&&i>=20&&i<30&&!s.won&&e.key.startsWith('Arrow')){move(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(e.key));return}
 if(!dlg.open&&!cover&&s.ball&&!s.won&&e.key.startsWith('Arrow')){e.preventDefault();held.add(e.key);return}
 if(e.repeat)return
 const [l,b,r]=db.alt?'jkl':'asd'
 let a=({ArrowLeft:'prev',ArrowRight:'next',ArrowUp:'prev',ArrowDown:'next',[l]:'prev',[b]:'reverse',[r]:'next',Enter:'use',' ':'use',Escape:'pause',z:'back',h:'hint',r:'listen'})[e.key]
 if(a){e.preventDefault();audio(!mute);control(a)}
 if(e.key==='m')$('#sound').click()
}
window.onkeyup=e=>held.delete(e.key)
window.onblur=()=>{held.clear();mouse=null}
let previous=[]
function padFrame(){
 const g=navigator.getGamepads?.()?.[0]
 if(g){
  if(s.ball){axis=[g.axes[0],-g.axes[1]].map(n=>Math.abs(n)>.16?n:0)}
  const keys=['use','back','reverse','hint','prev','next','listen',null,null,'pause',null,null,'prev','next','prev','next']
  keys.forEach((a,k)=>{let b=g.buttons[k]?.pressed;if(a&&b&&!previous[k]){audio(!mute);control(a)}previous[k]=b})
 }
 let h=view.hits.find(a=>a.id===cursor),tip=$('#aim')
 tip.hidden=cover||!h||s.won||dlg.open
 if(!tip.hidden){let {x,y}=screen(h);tip.style.left=x+'px';tip.style.top=y+'px';tip.textContent=part(cursor)}
}
const dt=1/120
function tick(){
 if(dlg.open)return
 if(cover){root.quaternion.slerp(target,.1);return}
 t+=dt
 if(opening()&&s.won&&t>wonAt+(i===0?5.4:4.6))leave()
 if(leaving&&t>leaving){leaving=0;onward();return}
 if(t>notice)$('#notice').textContent=''
 if(replay&&t>=start){
  let a=(s.tunes||tunes)[s.v[0]]
  if(replay>a.length){replay=0;note(L('请复奏|Your turn'),.8)}
  else{bell(a[replay-1]);light(a[replay-1]);replay++;start+=.61}
 }
 if(i===39&&s.air&&!s.won){
  let old=s.shot.bumps,outcome=launch(s,dt)
  if(s.shot.bumps>old)click(2)
  if(outcome){
   if(outcome==='win'){s.badge=medal();action(39,0,'win');wonAt=t}
   if(outcome==='hit')bell(s.seq[s.v[1]-1])
   ui();save()
  }
 }
 if(i===35&&!s.won){
  if((s.clock+=dt)>=s.period){
   s.clock-=s.period;s.beat=(s.beat+1)%s.score.length
   if(s.beat!==s.v[0])bell(s.score[s.k?s.score.length-1-s.beat:s.beat]*2,0,.063)
  }
 }
 if(s.ball&&!s.won){
  let {ball:b}=s,old=b.bumps
  let [x,y]=mouse?.tilt||axis
  if(held.size){x=+held.has('ArrowRight')-held.has('ArrowLeft');y=+held.has('ArrowUp')-held.has('ArrowDown')}
  let outcome=roll(s,x,y)
  if(b.bumps!==old){if(t-lastBump>.085)click(-3);lastBump=t;ui()}
  if(outcome==='face'){
   axis=[0,0];mouse=null;held.clear();orient();click(2);save();ui()
  }
  if(outcome==='win'){
   s.badge=medal();action(i,4,'win');wonAt=t;zoom=1;orient()
   if(!s.watch&&lastSection()&&db.mode!==3)db.done[i]=true
   save();ui()
  }
  if(t-stored>.64){save();stored=t}
  let a=db.calm?.075:.29
  root.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(-b.ay*a,b.ax*a,0)).multiply(target),.105)
 }else root.quaternion.slerp(target,.094)
 root.position.x=(db.calm?0:kick)*Math.sin((t-impact)*83)*Math.exp(-16*(t-impact))
 z+=(zoom-z)*.11
 if(i<20)d.forEach((x,j)=>{
  let m=mouse,v=m?.plan?.[j]??s.v[j]
  if(m?.h?.kind==='turn'){
   let id=m.h.id
   if(i===6)v+=m.delta*[[1,-1,0],[0,1,-1],[2,0,1]][id][j]
   else if(j===id)v+=m.delta
   else if(i===0&&j===id+1)v-=m.delta
  }
  if(i===2&&j===m?.h?.id)v=clamp(v+m.delta,...bounds(s.v,j))
  let q=v-x
  if(i===0||i===6)q=mod(q+6)-6
  if(i===7&&j>1)q=mod(q+2,4)-2
  d[j]+=q*(i===1?.035:.16)
 })
}
cover=db.first!==true
resume();apply()
let last=performance.now(),acc=0,frames=0
function frame(now){
 if(unavailable)return
 padFrame();music(night(),t,dlg.open||cover||i===5||i===35||opening()&&i===0&&!s.won)
 acc+=Math.min(.1,(now-last)/1000);last=now
 while(acc>=dt){tick();acc-=dt}
 frameCam(.06)
 cam.zoom=(cover?1.05:z*(opening()&&i===0?.95:1))*Math.min(tall?.591:1,innerWidth/innerHeight*1.025);cam.updateProjectionMatrix()
 for(let fn of view.steps)fn(d,t,t<flashEnd?flash:-1,Math.max(0,t-wonAt))
 desk.position.z=i>=30?-1.74:i===7||i>=20&&i<30?-2.9:-1.05;const focus=i===7?(s.won?9.65:10.42):s.won?10.61:11.65
 let refresh=mouse||s.ball||travel||t-impact<1.3||s.won||t<1.7||root.quaternion.angleTo(target)>.0002
 if(refresh||frames%18===0)desk.userData.shadow.needsUpdate=true
 const dark=dim(s,i,cover,t-wonAt)
 events(s,t,cover,db.calm,dark);desk.userData.flame(Math.min(1.25,dark))
 hand($('#guide'),{s,i,d,root,xy,view,suggest,now:t,idle:t-calm0,back:V(0,0,1).applyQuaternion(root.quaternion).z<0,on:!!(s.first||s.guide)&&!cover&&!s.won&&!mouse&&!dlg.open})
 try{render(scene,cam,focus)}catch(e){graphicsLost();throw e}frames++
 if(frames===2)$('#load').remove()
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
if(test)window.qa={get guide(){return {t,calm0,first:s.first,cover,mouse:!!mouse,open:dlg.open}},suggest:()=>suggest(s),shift,get won(){return s.won?t-wonAt:-1},open,orient,turn,audioTrack,hit:(x,y)=>pick(x,y)?.id,
 get travel(){return !!travel},get units(){return [xy(root.localToWorld(V())),xy(root.localToWorld(V(G,0,0))),xy(root.localToWorld(V(0,G,0)))]},get replay(){return replay},get state(){return s},get frames(){return frames},get hits(){return view.hits.map(h=>({...screen(h),id:h.id,k:h.kind,c:center(h)}))},get ready(){return frames>5},get mem(){return [r.info.memory.geometries,r.info.memory.textures]},get info(){return [r.info.render.drawCalls,r.info.render.triangles,r.domElement.width]}}
