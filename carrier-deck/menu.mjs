import {names,chapter,modes,perks,feats,brief,keyName} from './routes.mjs'
import {tr,clock} from './hud.mjs'
const TOUCH=matchMedia('(pointer:coarse)').matches // 手机:不写键盘手柄
export const shortcuts=['KeyE','KeyF','KeyA','KeyH','KeyR','KeyC','KeyD','KeyM','Enter','KeyS','Space','KeyV','KeyX','KeyQ','KeyZ','KeyB','KeyW']
export const actions=['E','F','A','H','R','C','D','M','go','aid','freeze','cam','speed','special','accept','refuse','rewind']
export function render(g){
 let el=document.querySelector('#menu'),m=g.menu,s=g.s,slot=g.slots[g.cfg.slot],cfg=g.cfg,en=cfg.en,T=v=>tr(v,en),w=g.pick,l=g.level
 document.body.className=(cfg.cb?'cb ':'')+(cfg.large?'large':'')
 document.documentElement.lang=en?'en':'zh-CN'
 el.hidden=!m;document.querySelector('#flight').hidden=!!m
 if(!m){el.innerHTML='';return}
 function b(k,title,cl='',dis=false){return '<button data-cmd="'+k+'" class="'+cl+'" '+(dis?'disabled':'')+'>'+T(title)+'</button>'}
 const go=(k,v)=>b(k,v,'btn'),back=b('back','返回|Back'),line='<hr>',head=t=>'<h2>'+T(t)+'</h2>',p=t=>'<p>'+T(t)+'</p>',row=t=>'<div class="row">'+t+'</div>',grid=t=>'<div class="grid">'+t+'</div>'
 let mark='<div class="mark"><i></i>'+T('澜屿联邦　逐浪号　27|LYRA   /   CV 27')+'</div>',a='',small=true
 if(m==='title'){
  el.innerHTML='<section>'+mark+(en?'<h1 class="en">RETURN<br>VECTOR</h1>':'<h1>归航线</h1>')+'<nav>'+
   (slot.run?go('resume','继续值更|Resume'):'')+(!slot.run&&!Object.keys(slot.wins).length?go('play','开始|Play')+b('select','选航次|Missions'):b('select','开始航程|Campaign',slot.run?'':'btn'))+b('slots',T('值更档案|Service file')+'   0'+(cfg.slot+1))+b('feats',T('勋章|Honours')+'  '+slot.ach.length+'/30')+b('settings','设置|Options')+b('credits','制作名单|Credits')+'</nav></section>'+b('en',en?'中文':'English','corner')
  return
 }
 let info=chapter[l],rank=(w)=>slot.wins[[l,w,g.mode,g.seed].join('-')]?.rank||0
 if(m==='intro')a=mark+line+head('起风了|Wind rising')+p('白帆湾，清晨。演习才开始，远海的灯塔就一个接一个熄灭了。|First light at White Sails. The island beacons go dark one by one.')+p('“指挥，101 号等你放行。记住，永远留一个空位。”|“Control, 101 is ready. Always leave one space open.”')+go('begin','接管甲板|Take the deck')+back
 if(m==='pause')a=head('暂停值更|On hold')+p(T(names[s.l])+'　'+clock(s.t)+'　'+s.done+'/'+s.total)+row(go('continue','继续|Resume')+b('restart','重来|Retry')+b('help','操作|Controls'))+row(b('settings','设置|Options')+b('title','保存并返回标题|Save and exit'))
 if(m==='slots')a=head('值更档案|Service files')+g.slots.map((v,i)=>row(b('file'+i,'0'+(i+1)+'　'+(v.run?T(names[v.run.l])+' '+clock(v.run.t):T('待命|Standby'))+'　'+v.score+'　'+v.ach.length+'/30',i===cfg.slot?'active':''))).join('')+line+back
 if(m==='select'){
  small=false
  a='<div class="orders">'+head('选择航次|Sailing orders')+row(modes.map((v,i)=>b('mode'+i,v,g.mode===i?'active':'')).join(''))+
  grid(chapter.map((v,i)=>b('level'+i,String(i+1).padStart(2,'0')+'　'+T(names[i]),l===i?'active':'',g.mode===3&&i!==l)).join(''))+
  line+row([0,1,2].map(i=>b('watch'+i,T(info[2+i])+' '+'★'.repeat(rank(i)),w===i?'active':'',g.mode===3&&i!==w)).join(''))+
  p(info[0])+'<em>'+T(brief(l,cfg))+'</em>'+
  p(['每更失联三架即失败。|Three losses end a watch.','增派两架，海域规则优先。|Two extra aircraft. Local rules apply.','起降重排，一架也不能丢。|Remixed traffic. No losses.','按本机日期轮换，今日航令 |Local daily order '][g.mode])+
  row(perks.map((v,i)=>b('perk'+i,v,g.perk===i?'active':'',Object.keys(slot.wins).length<[0,1,3,6][i])).join(''))+
  '</div>'+row(go('start',slot.run?'另起一更|Replace watch':'登舰|Embark')+back)
 }
 if(m==='replace')a=head('替换当前值更？|Replace the current watch?')+p('已获勋章和纪录保留。|Honours and records remain.')+go('begin','替换|Replace')+back
 if(m==='settings'){
  const toggle=(k,t)=>b(k,T(t)+'　'+T(cfg[k]?'开|On':'关|Off'))
  a=head('设置|Options')+row(b('low',T('画质|Graphics')+'　'+T(cfg.low?'低|Low':'高|High'))+b('vol',T('音量|Volume')+'　'+Math.round(cfg.vol*100)+'%')+b('en',en?'中文':'English'))+
  row(toggle('large','大字幕|Large type')+toggle('cb','色弱|Colour aid')+toggle('still','减少晃动|Less motion'))+row(toggle('tutor','教学|Hints')+(TOUCH?'':b('keys','改键|Rebind')))+line+back
 }
 if(m==='keys'){
  small=false
  a=head('选择动作后按新键|Choose action, press a key')+grid(actions.map((k,i)=>b('bind'+i,T((['计划|Plan','镜头|View','倍速|Speed','特勤|Duty'][i-10])||k)+'　'+(g.binding===i?'…':cfg.keys[i].replace('Key','')))).join(''))+line+b('default','重置|Reset')+back
 }
 if(m==='feats'){small=false;a=head(T('勋章|Honours')+' '+slot.ach.length+'/30')+grid(feats.map((v,i)=>'<span class="'+(slot.ach.includes(i)?'':'faint')+'">'+(slot.ach.includes(i)?'★ ':'◇ ')+T(v)+'</span>').join(''))+p('完成每章末更获得该海域徽记。|Finish the last watch for a chapter badge.')+back}
 if(m==='credits')a=head('制作名单|Credits')+p('归航线　原创调度游戏|Return Vector   /   An original deck sim')+p('设计、三维、程序与配乐　Codex|Design, models, code and music   /   Codex')+p('渲染　Three.js　MIT|Rendering   /   Three.js   MIT')+p('澜屿联邦　岚 K6、鹞 J3、鸥 S9、驮马 T2 与甲板勤务队均属虚构。|Lyra, Gale K6, Kite J3, Gull S9, Mule T2 and the deck crews are fictional.')+back
 if(m==='help')a=head('甲板守则|Flight deck')+
 p(brief(s.l,cfg))+(s.relief?.length?p('救援机到达前清空 R、C 和斜跑道，拖行也不能横穿。净空 8 秒获 400 分和一次支援，受阻算一次失联。可让它复飞。|Clear R, C and the angled strip. No crossing traffic. An 8s pass earns 400 and an assist. A block counts as one loss. Wave off to delay.'):'')+(TOUCH?p('点下方呼号再点工位，也可拖过去。教学时亮底建议下一步。其后亮框可去，琥珀色需留意。|Tap a strip, then a bay, or drag between them. Tutorial fills suggest a bay. Outlines mark options. Amber warns of risks.')+
 p('机库 E 升起。补齐 F 油和 A 弹，拖至 C 或 D，点放飞。空中先 R，标入库的送 E。|Raise at E. Fill F and arm A. Taxi to C or D and tap Fire. Trap at R and stow home flights at E.')+
 p('滑行道冲突可预约一步。点计划可停下来下令。支援能加急并延时 24 秒，精准放飞三次补一次。甲板视角下拖动可转镜头。|Queue one move. Plan pauses the clock. Assist rushes work and adds 24s. Every three perfect shots earn one assist. In deck view, drag to orbit.'):
 p('点下方呼号再点工位，也可拖过去。数字键选机。教学时亮底建议下一步。其后亮框可去，琥珀色需留意。|Select a strip, then a bay, or drag between them. Use numbers to select. Tutorial fills suggest a bay. Outlines mark options. Amber warns of risks.')+
 p('机库 E 升起。补齐 F 油和 A 弹，拖至 C 或 D，回车放飞。空中先 R，标入库的送 E。|Raise at E. Fill F and arm A. Taxi to C or D and fire with Enter. Trap at R and stow home flights at E.'.replace('回车',keyName(cfg,8)).replace('Enter',keyName(cfg,8)))+
 p('滑行道冲突可预约一步。空格暂停下令。S 加急并延时 24 秒。精准放飞三次补一次支援。|Queue one move. Space plans. S rushes work and adds 24s. Every three perfect shots earn one assist.'.replace(/\bS\b|空格|Space/g,k=>keyName(cfg,k==='S'?9:10)))+
 p('V 切镜头，左右转动，X 变速。手柄方向键选项，A 确认，B 返回，肩键换机，Y 切镜头。|V view, arrows orbit, X speed. Pad arrows select, A confirms, B backs out, bumpers switch planes, Y changes view.'.replace(/\b[VX]\b/g,k=>keyName(cfg,k==='V'?11:12))))+back
 if(m==='end'){
  let win=s.end==='won',last=s.l===11&&s.w===2,left=s.total-s.done-s.miss
  const nw=(s.w+1)%3,nl=s.l+(nw?0:1),more=win&&!last&&s.m!==3
  // One reason to go again: how close it was, which star is missing, what comes next.
  const why=!win?(left>0?T(left>4?'还差 '+left+' 架就守住了|'+left+' planes short':'只差 '+left+' 架就守住了|'+(left===1?'Just one plane short':'Just '+left+' planes short')):''):
   s.miss?T('一架都不丢，再拿一颗星|Lose none for another star'):g.result.rank<3?T('接应一次或三次精准放飞，拿第三颗星|One rescue or three perfect shots for the third star'):''
  a=head(win?(last?'灯塔重燃|Beacons relit':'值更完成|Watch complete'):'甲板停航|Deck closed')+
  (win?'<h2><em>'+'★'.repeat(g.result.rank)+'☆'.repeat(3-g.result.rank)+'</em></h2>':p(T(s.reason)+'　'+T('提前预约，给返航机留空位。|Queue early. Keep room for returns.')))+
  (win&&last?p('值更结束。清晨，逐浪号身后，整条岛链亮了起来。|Your watch ends. At dawn the whole island chain lights up behind us.'):'')+
  p(T('归队|Clear')+' '+s.done+'/'+s.total+'　'+T('连击|Chain')+' '+s.peak+'　'+T('积分|Score')+' '+s.score+'　'+clock(s.t))+
  p('通关一星，零失联加一星。接应成功或三次精准再加一星。|One for clearing, one for no losses, one for a rescue or three perfect shots.')+
  (why?'<h3>'+why+'</h3>':'')+(more?p('<b>'+T('下一更|Next')+'　'+(nw?'':T(names[nl])+' · ')+T(chapter[nl][2+nw])+'</b><br>'+T(brief(nl,cfg))):'')+
  '<em>'+g.result.earn.map(i=>T(feats[i])).join('  /  ')+'</em>'+line+row((more?go('next','下一更|Next watch'):'')+b('restart',win?'重来|Retry':'再来一局|Try again',win?'':'btn')+b('select','选关|Missions')+b('title','标题|Title'))
 }
 el.innerHTML='<section class="deck '+(small?'narrow':'')+'">'+a+'</section>'
}
