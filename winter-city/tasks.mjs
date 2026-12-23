import {needsEscort,launch,num,mission,cost,weather,preview,wards} from './game.mjs'
export const titles=['','冰上运粮|Ice convoy','港口隔离|Quarantine','地底回声|Sappers','假口供|False witness','复奏警钟|Bell call','守住城墙|Hold the wall','平衡吊篮|Counterweight','避开巡兵|Evade patrol','阻断野火|Firebreak','交换人质|Ransom','疏通闸门|Sluices']
export const adj=(i,n,m=n)=>[i-n,i+n,i%n?i-1:-1,i%n<n-1?i+1:-1].filter(j=>j>=0&&j<n*m)
export const range=n=>Array.from({length:n},(_,i)=>i)
const provisions=['',
 '破冰船清除全部暗礁|Clear all rocks',
 '借一道路障|Borrow one barrier',
 '增派两支探针|Send two extra probes',
 '验出伪证|Mark the lie',
 '抄下原始钟谱|Keep the original score',
 '架缓冲网，飞石用时翻倍|Double flight time',
 '标出一块可用砝码|Mark one valid weight',
 '买通一次巡兵|Pass one red sweep',
 '先砍一棵，火势暂停一拍|One free cut before spread',
 '使团添两煤两粮|Two more of each supply',
 '卸下全部连杆|Unlink the gates']
export function retryTask(s){
 if(!mission(s)||s.done||s.coal<=cost(s))return false
 s.coal--;s.task=create(s);return true
}
export function dispatch(s){
 if(s.status!=='play'||!mission(s)||s.done||s.sent||s.food<2)return false
 s.food-=2;s.sent=true;s.task=create(s);return true
}
export function reliefPanel(s,L,B,icon){
 const w=weather(s),target=L(wards[w.flag]),name=L(provisions[s.c])
 let want=L('求援　|Call　')+target+'　'+L('存粮 |Food ')+s.food+'　'+L('余煤 |Coal ')+(s.coal-cost(s))
 let avail=!s.sent&&s.food>=2&&!s.done
 const before=preview(s,true),after=preview({...s,food:s.food-2},true)
 let use=avail?B('dispatch',L('请援重开 −2 粮|Restart with help −2 food')+'<br>'+L('按现火路成功，明早 |Dawn if solved now ')+icon('food')+before.food+' → '+after.food+'　'+icon('pop')+before.pop+' → '+after.pop,'supply'):''
 let status=s.sent?'✓ '+name:s.done?L('回城接火，守住旗帜|Return and light the flag'):name+(s.food<2?L('　缺粮|　No rations'):'')
 return '<div class="relief"><small>'+icon('flag')+want+'</small><div>'+status+'</div>'+(launch(s)?'<div>'+L(needsEscort(s)&&s.d===3?'必须完成并护送，否则败城|Must solve and escort or lose':'完成后，末站接人，限两夜护送|Solve to pick up at last stop · 2 nights to escort')+'</div>':'')+use+'</div>'
}
export function create(s){
 let c=s.c,h=weather(s).phase,r=(i,n)=>num(s,i+78,n),v={c,h,d:s.d,picks:[],tries:0,step:0}
 if(c===1){
 let path=[[15,10,5,6,7,12,13,8,9,4],[0,1,6,11,10,15,16,17,18,13,14],[19,14,9,8,7,12,11,6,1,0],[5,6,1,2,3,8,7,12,17,18,19,14],[15,16,17,12,11,6,7,8,3,4],[10,5,0,1,6,11,16,17,18,13,8,9,4],[4,3,8,9,14,13,12,7,6,5,10,15],[0,1,2,7,6,11,10,15,16,17,18,13,8,9,4],[14,13,18,17,16,11,12,7,2,1,0]][s.d]
 if(r(1,2))path=path.map(i=>19-i)
 v.picks=[path[0]];v.goal=path.at(-1);v.load=[path[4]];if(h===2)v.load.push(path.at(-4))
 v.rock=range(20).filter(i=>!path.includes(i)&&r(i+6,4)<2)
 v.drift=h?path[2]:-1;v.to=path[3]
 }
 if(c===2){

 // Rotate and reflect a cut across the central wards.
 const turn=i=>(r(8,2)?(i%4)*4+(i>>2):i)^[0,3,12,15][r(9,4)]
 v.src=turn(h?1:0);v.safe=turn(10);v.dose=h===2?turn(9):-1
 v.walls=(h===1?[3,7]:h===2?[4,15]:[15]).map(turn)
 v.limit=2+h
 if(h){v.src2=turn(h===1?0:3);v.walls=v.walls.filter(i=>i!==v.src2)}
 if(!outbreak(v).includes(v.safe))v.walls=[]

 }
 if(c===3){

 v.holes=[r(1,16)];if(h===2)v.holes.push((v.holes[0]+1+r(2,15))%16)
 v.limit=[6,5,8][h];v.echo={}

 }
 if(c===4){

 let who=r(0,6),alt=(who+1+r(1,5))%6,other=(alt+1)%6===who?(alt+2)%6:(alt+1)%6
 let t=range(6).filter(i=>i!==who&&i!==alt&&i!==other)
 let sets=h===0?[[who,alt],[who,other],[t[0],t[1],t[2]]]:h===1?[[who,alt,other],[who,alt,t[1]],[t[0],other],[who,t[0],t[2]]]:[[who,alt,t[1]],[other,alt,t[0]],[who,other,t[2]],[t[0],t[1],who],[t[2],who,alt]]
  v.truth=[2,3,4][h]
 v.sets=sets.map((set,k)=>({not:!!r(10+k,2),set:set.sort((a,b)=>a-b)}))
 for(let q of v.sets)if(q.not)q.set=range(6).filter(i=>!q.set.includes(i))
 v.sets.sort((a,b)=>r(a.set[0]+55,20)-r(b.set[0]+55,20))

 }
 if(c===5){

 v.notes=range(3+Math.floor(s.d/2)).map(i=>r(i+1,3))

 }
 if(c===6){

 v.lanes=range(4+h*2).map((_,i)=>r(i+10,3))
 v.intervals=v.lanes.map((_,i)=>i===0?2300:h===2&&i%3===0?690:1550-h*195)

 }
 if(c===7){

 v.lever=h===0?1:2+r(6,2);v.weights=range(7).map(i=>1+r(i,9))
 v.required=h===2?r(6,7):-1
 let sol=[r(8,7)];if(v.required>=0)sol=[v.required]
 for(let k=1;k<3+h%2;k++)sol.push((sol[0]+k*3)%7)
 v.target=sol.reduce((n,j)=>n+v.weights[j],0)*v.lever
 v.count=sol.length;if(s.sent)v.clue=sol[1]

 }
 if(c===8){

 v.pos=10;v.key=h===2?[6,7,8][r(9,3)]:-1
 v.blocks=h?[1,13]:[12];v.step=r(4,6);v.picks=[]

 }
 if(c===9){

 v.fire=[r(0,5)*5];if(h===2)v.fire.push((v.fire[0]+10)%25)
 v.wind=h===0?1:r(1,2)?1:-1;v.homes=h?[9+5*r(2,3)]:[9,14]
 v.turns=4;v.spread=[]

 }
 if(c===10){

 v.stock=[3,3];v.released=0;v.quota=3+h;v.deals=range(6).map(i=>[r(i*3,2),2+r(i*3+1,2),1])
 let order=range(6).sort((i,j)=>r(i+30,1000)-r(j+30,1000))
 v.deals[order[0]]=[0,2,2];v.deals[order[1]]=[1,2,2];v.deals[order[2]]=[r(3,2),1,1]
 if(h===2&&r(34,2))v.deals=v.deals.map(([a,b,c])=>[1-a,b,c])

 }
 if(c===11){

 v.gates=range(9).map(i=>0)
 v.link=h===0?[[0]]:h===1?[[0],[1]]:[[0],[1],[3]]
 for(let i=0;i<4+h;i++)for(let j of v.link){let k=(r(i,9)+j[0])%9;v.gates[k]=(v.gates[k]+3)%4}
 if(v.gates.every(k=>!k))v.gates[0]=3
 v.original=v.gates.slice()

 }
 if(s.sent){
 v.sent=true
 if(c===1)v.rock=[]
 if(c===2)v.limit++
 if(c===3)v.limit+=2
 if(c===4){
 let who=range(6).find(i=>v.sets.filter(q=>q.set.includes(i)!==q.not).length===v.truth)
 v.falseIndex=v.sets.findIndex(q=>q.set.includes(who)===q.not)
 }
 if(c===6)v.intervals=v.intervals.map(t=>2*t)
 if(c===8)v.pass=true
 if(c===9)v.cut=true
 if(c===10)v.stock=[5,5]
 if(c===11)v.link=[[0]]
 }
 return v
}
export function play(v,a){
 const {c,h}=v,i=+a,p=v.picks
 if(v.done||v.fail)return
 if(c===1){
 if(!adj(p.at(-1),5,4).includes(i)||v.rock.includes(i)||p.includes(i)||p.at(-1)===v.drift&&i!==v.to)return
 if(i===v.goal&&!v.load.every(k=>p.includes(k)))return
 p.push(i);v.done=i===v.goal
 }
 if(c===2){

 if(v.walls.includes(i)||[v.src,v.src2,v.safe,v.dose].includes(i))return
 if(p.includes(i))p.splice(p.indexOf(i),1);else if(p.length<v.limit)p.push(i)
 let f=outbreak(v);v.done=!f.includes(v.safe)&&!f.includes(v.dose)

 }
 if(c===3){

 if(i in v.echo)return
 v.echo[i]=Math.min(...v.holes.map(k=>Math.abs(k%4-i%4)+Math.abs((k>>2)-(i>>2))))
 p.push(i)
 v.done=v.holes.every(k=>p.includes(k));v.fail=!v.done&&p.length>=v.limit

 }
 if(c===4){

 p.push(i);v.done=v.sets.filter(q=>q.set.includes(i)!==q.not).length===v.truth;v.fail=!v.done

 }
 if(c===5){

 let notes=v.notes.slice()
 if(h===1)notes.reverse()
 if(h===2)notes=notes.map(k=>2-k)
 p.push(i);v.fail=i!==notes[p.length-1];v.done=!v.fail&&p.length===notes.length

 }
 if(c===6){

 p.push(i);v.fail=v.lanes[p.length-1]!==i;v.done=!v.fail&&p.length===v.lanes.length

 }
 if(c===7){

 if(p.includes(i))p.splice(p.indexOf(i),1);else if(p.length<v.count)p.push(i)
 v.done=p.length===v.count&&(v.required<0||p.includes(v.required))&&p.reduce((n,j)=>n+v.weights[j],0)*v.lever===v.target

 }
 if(c===8){

 if(i!==v.pos&&!adj(v.pos,5,3).includes(i)||v.blocks.includes(i))return
 v.pos=i;p.push(i);v.step++
 let caught=guards(v).includes(i)
 if(caught&&v.pass){v.pass=false;caught=false}
 v.fail=caught||p.length>16
 if(i===v.key)v.key=-1
 v.done=!v.fail&&v.key<0&&i===4
 if(!v.done&&p.length>=16)v.fail=true

 }
 if(c===9){

 if(p.includes(i)||v.homes.includes(i)||v.fire.includes(i))return
 p.push(i)
 if(v.cut){v.cut=false;return}
 let next=[]
 for(let k of v.fire)if(k%5===v.step&&k%5!==4)for(let j of [k+1,k+1+5*v.wind]){
 if(j>=0&&j<25&&!p.includes(j)&&!v.fire.includes(j)&&!next.includes(j))next.push(j)
 }
 v.spread=next;v.fire.push(...next);v.step++;v.fail=v.homes.some(k=>v.fire.includes(k))
 v.done=!v.fail&&(v.step>=v.turns||!next.length)
 if(h)v.wind*=-1

 }
 if(c===10){

 let [a,b,n]=v.deals[v.step]
 if(i===0){if(v.stock[a]<b)return;v.stock[a]-=b;v.released+=n}
 else if(i===1){if(v.stock[1-a]<b+1)return;v.stock[1-a]-=b+1;v.released+=n}
 else if(h)v.stock[a]++
 p.push(i);v.step++;v.done=v.released>=v.quota;v.fail=!v.done&&v.step>=6

 }
 if(c===11){

 p.push(i)
 for(let j of v.link){let k=(i+j[0])%9;v.gates[k]=(v.gates[k]+1)%4}
 v.done=v.gates.every(k=>!k)

 }
}
export function panel(v,L,B,icon){
 let {c,h,picks:p}=v,body='',hint='',sub=''
 const grid=(w,n,fn)=>'<div class="board" style="--w:'+w+'">'+range(n).map(i=>{let [t,cl='']=fn(i);return B('x'+i,t,'cell '+cl)}).join('')+'</div>'
 if(c===1){
 hint=L('点相邻冰块，拿齐麦袋再到旗。走过的冰会裂。|Step on adjacent ice. Gather all grain before the flag. Do not retrace.')+(h?L('箭头处顺流。|Follow arrows.'):'')
 body=grid(5,20,i=>v.rock.includes(i)?['','rock']:p.at(-1)===i?[icon('sled')+(v.drift===i?({'1':'→','5':'↓','-5':'↑','-1':'←'})[v.to-i]:''),'sled']:p.includes(i)?['×','broken']:i===v.goal?[icon('flag'),'finish']:v.load.includes(i)?[icon('food'),'goal']:v.drift===i?[({'1':'→','5':'↓','-5':'↑','-1':'←'})[v.to-i],'current']:['',adj(p.at(-1),5,4).includes(i)?'next':''])
 sub=icon('food')+v.load.filter(k=>p.includes(k)).length+' / '+v.load.length
 }
 if(c===2){

 hint=L('点街道设卡，切断红色疫源到蓝色病房的所有通路。|Block every path from red sources to the blue ward.')+(h===2?L('药房也不能染病。| Protect the pharmacy too.'):'')
 let sick=outbreak(v)
 body=grid(4,16,i=>v.walls.includes(i)?['','rock']:p.includes(i)?['Ⅱ','gate']:i===v.safe||i===v.dose?[i===v.safe?icon('pop'):icon('hospital'),sick.includes(i)?'hospital exposed':'hospital']:i===v.src||i===v.src2?['✹','token']:sick.includes(i)?['•','sick']:[''])
 sub=L('路障 |Barriers ')+p.length+' / '+v.limit

 }
 if(c===3){

 hint=L('点坑道听音。数字是到最近地道的横纵步数，零即封堵。|Tap to listen. Count horizontal + vertical steps to the nearest tunnel. Zero seals it.')+' '+L('目标 |Targets ')+v.holes.length
 body=grid(4,16,i=>i in v.echo?[v.echo[i]||'✕',v.echo[i]?'goal':'token']:['◌','bore'])
 sub=L('探针 |Pins ')+(v.limit-p.length)

 }
 if(c===4){

 hint=L('只有一份口供是假的。哪位邮差能让其余口供同时成立？|One statement is false. Which courier fits all the others?')
 const suspect=j=>L(['池|Pax','莘|Ash','岚|Lan','松|Elm','温|Wen','乔|Jo'][j])
 body='<div class="testimony">'+v.sets.map((q,i)=>'<p>'+(i===v.falseIndex?'✕ ':icon('mail'))+L(['桥卫|Guard','车夫|Driver','裁缝|Tailor','渔夫|Fisher','药师|Medic'][i])+L(q.not?'说，排除 | rules out ':'说，是 ' + '| saw ')+q.set.map(suspect).join(' · ')+'</p>').join('')+'</div>'+grid(6,6,i=>[suspect(i),p.includes(i)?'token':'goal'])

 }
 if(c===5){

 hint=L(['听钟，照顺序复奏。|Repeat the call in order.','炮声扰乱回音，倒序复奏。|Shellfire! Play the call backwards.','高低音互换，中音照旧。|Swap low and high. Keep the middle note.'][h])
 sub=p.length+' / '+v.notes.length
 body='<div class="chimes">'+v.notes.map((n,j)=>'<i id="beat'+j+'">'+(v.sent?n+1:p[j]!==undefined?p[j]+1:'·')+'</i>').join('')+'</div>'+grid(3,3,i=>[(i+1)+' '+L(['低|Low','中|Mid','高|High'][i]),'bell b'+i])+B('listen','再听一遍|Listen again')

 }
 if(c===6){

 hint=L('红石进入底部白线区时，点对应城垛举盾。|Hit the matching shield as the red boulder enters the white zone.')
 sub=p.length+' / '+v.lanes.length
 body='<div class="siege">'+range(3).map(i=>'<div><i class="shot" id="s'+i+'"></i></div>').join('')+'</div>'+grid(3,3,i=>[icon('mark')+(i+1),'shield'])

 }
 if(c===7){

 hint=L('点选恰好 |Select exactly ')+v.count+L(' 块砝码，让重量乘力臂等于右边。| weights. Match the right load after multiplying by the lever.')+(h===2?L('红封条必选。| Include the seal.'):'')
 let weight=p.reduce((n,j)=>n+v.weights[j],0)
 body='<div class="scale" style="transform:rotate('+Math.max(-13,Math.min(13,(v.target-weight*v.lever)*.64))+'deg)"><span>'+weight+' × '+v.lever+'</span><span>'+v.target+'</span></div>'+grid(4,7,i=>[(i===v.required?icon('flag'):i===v.clue?'✓ ':'')+v.weights[i],p.includes(i)?'gate':'goal'])
 sub=p.length+' / '+v.count

 }
 if(c===8){

 hint=L('点邻格移动，点自己等待。避开下拍红灯，十六拍内到旗。|Move one square or tap yourself to wait. Avoid the next red sweep. Reach the flag in 16.')+(h===2?L('先取钥匙。| Take the key first.'):'')
 let g=guards({...v,step:v.step+1})
 body=grid(5,15,i=>v.blocks.includes(i)?['','rock']:[v.pos===i?icon('pop'):i===4?icon('flag'):i===v.key?'⚿':g.includes(i)?'×':'',g.includes(i)?'token':v.pos===i?'gate':i===4||i===v.key?'goal':'lane'])
 sub=(v.pass?'◆　':'')+p.length+' / 16'

 }
 if(c===9){

 hint=L('每拍砍一格。火向右和箭头方向扩散，守住房屋四拍。|Cut one tree each turn. Fire spreads right and diagonally. Save homes for four turns.')+(h?L('风逐拍反转。| Wind flips each turn.'):'')
 sub=(v.cut?'◆　':'')+(v.wind===1?'→ ↘':'→ ↗')+'　'+v.step+'/4'
 body=grid(5,25,i=>v.fire.includes(i)?[icon('fire'),'token']:p.includes(i)?['','rock']:v.homes.includes(i)?[icon('snow'),'goal']:[icon('pine'),'pine'])

 }
 if(c===10){

 hint=L('六轮内用使团的煤粮赎人。改用另一种物资多付一份。|Free captives in six rounds. Alternate payment costs one extra.')+(h?L('等一轮补一份当轮物资。| Wait to gain one of the requested resource.'):'')
 sub=v.released+' / '+v.quota
 let desc=([a,b,n])=>icon(a?'food':'coal')+b+'　 ⇄ 　'+icon('pop')+n
 body='<div class="parley">'+icon('coal')+v.stock[0]+'　'+icon('food')+v.stock[1]+'<h2>'+(v.deals[v.step]?desc(v.deals[v.step]):'—')+'</h2>'+L('下轮　|Next　')+(v.deals[v.step+1]?desc(v.deals[v.step+1]):'—')+'</div>'+B('x0','赎人|Pay','primary')+B('x1','换付|Swap')+B('x2','等|Wait')

 }
 if(c===11){

 hint=L('点闸顺时针转九十度，全部指向下方空渠。|Turn gates clockwise. Divert every flow down into the canal.')+L(['|','后一闸跟转，末尾绕回。| Next gate turns too. Wrap at end.','后一闸与下方闸跟转，出界绕回。| Next and below turn too. Wrap at end.'][v.sent?0:h])
 body=grid(3,9,i=>['↓←↑→'[v.gates[i]],v.gates[i]?'watergate':'hospital'])+'<div class="canal">﹏﹏﹏﹏﹏﹏</div>'
 sub=v.gates.filter(x=>!x).length+' / 9'

 }
 return '<h2>'+L(titles[c])+' <small>'+sub+'</small></h2><p>'+hint+'</p>'+body+'<div class="actions">'+(v.done?B('back','已完成，回城|Secured. Return','primary'):(v.fail?'<b>'+L('失手了|Missed')+'</b>':'')+B('reset','重试 −1 煤|Retry −1 coal')+B('back','回城|Return'))+'</div>'
}

function outbreak(v){
 let reach=v.h?[v.src,v.src2]:[v.src]
 for(let i of reach)for(let j of adj(i,4))if(!v.walls.includes(j)&&!v.picks.includes(j)&&!reach.includes(j))reach.push(j)
 return reach
}

function guards(v){
 const k=[1,2,3,3,2,1][v.step%6],g=[k,k+5,k+10]
 if(v.h)g.splice(v.step%3,1,5+(v.step%4))
 if(v.h===2)g.push(5+((v.step+2)%4))
 return g
}
