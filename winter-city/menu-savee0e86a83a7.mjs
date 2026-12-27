import {names,day,days,start} from './game.mjs'
import {titles} from './tasks.mjs'
const modes=['百日围城|Hundred nights','煤荒|Black frost','饥年|Famine','全城驰援|No one left','今日冰信|Daily watch']
const details=['新局重排风雪与危机。守到第一百日，让渡船重新启航。|New weather and missions each run. Reach day 100 and bring back the ferries.','第三夜起浮桥随水转移。第 2、3、5、6、8、9 夜，三街以上多耗一煤。|Moving bridge from night 3. Long chains cost one extra coal on nights 2, 3, 5, 6, 8 and 9.','每晚多耗一粮。让火路终点跟上移动的麦穗，可领三粮。|Spend an extra ration. End the route at the moving grain caravan for three food.','每章须多守住两次。另有白旗，每夜接通多获一煤，漏掉失两人。|Two extra calls per watch. A second flag grants one coal or costs two lives.','每日一章，按本机日期轮换街区危机。|One watch, with new danger every local day.']
const levels=['初雪|Light','围城|Siege','极寒|Bitter']
const extra=['第一封回信|A reply','一夜四街|A chain of four','无一人掉队|Everyone home','守到春天|A hundred nights','极寒幸存者|Bitter survivor','今日守城人|Watch of the day','不破一瓦|Every roof intact','救人优先|Mercy','断炊之后|After the famine','十仓煤|Stockpiler']
const meta=JSON.parse(window.__saveStore.emberJournal||'null')||{stamps:[],open:0,best:[]}
const conditions=['回复来信|Sign a letter','接通四街|Link four wards','百人通关一章|Finish with 100 lives','走完百日|Finish the story','极寒百日|Win Bitter','通过每日挑战|Beat a daily','百日无塌屋|No roof lost in 100 days','救人八次|Rescue eight times','粮尽过夜|Survive with no food','储煤十份|Keep ten coal']
const metaSave=()=>{window.__saveStore.emberJournal=JSON.stringify(meta)}
const TOUCH=matchMedia('(pointer:coarse)').matches
export function record(s){
 let earned=[]
 const mark=(n,test)=>{if(test&&!meta.stamps.includes(n)){meta.stamps.push(n);earned.push(n)}}
 mark(24,s.letters.length);mark(25,s.last?.path.length===4);mark(31,s.letters.filter(x=>!x).length>=8);mark(32,!s.food&&s.pop>0);mark(33,s.coal>=10)
 if(s.status==='won'){
 let c=s.c
 mark(c,true);mark(c+12,s.wins===days[c]);mark(26,s.pop===100);mark(29,s.mode===4)
 if(!s.single){meta.open=Math.min(11,Math.max(meta.open,c+1))
 if(c===11){mark(27,true);mark(28,s.diff===2);mark(30,!s.losses)}}
 meta.best[c]=Math.max(meta.best[c]||0,s.wins)
 }
 metaSave();return earned
}
export function menus(L,B,icon,opt){
 let diff=1,type=0,choose=-1,returnTo='home',binding=-1
 const stamp=i=>i<24?L(i<12?'渡过　|Survived　':'全援　|Perfect　')+L(names[i%12]):L(extra[i-24])
 const option=(label,value,key)=>B(key,L(label)+'<b>'+value+'</b>','choice')
 const head=(t,back='quitmenu')=>'<h2>'+B(back,'‹','arrow')+L(t)+'</h2>'
 function body(k,s,slot){
 let exists=!!window.__saveStore['ember'+slot],today=new Date(),seed=today.getFullYear()*10000+(today.getMonth()+1)*100+today.getDate()
 const on=b=>L(b?'开|On':'关|Off')
 switch(k){
 case 'home':
 return icon('mark')+'<h1>'+L('烬河来信|Cinderwater')+'</h1>'+(exists?B('load','继续守城|Continue','primary'):'')+B('new','开始守城|Stand watch',exists?'':'primary')+B('chapters','城防卷宗|Chapters')+B('slots',L('存档 |Saves ')+(slot+1))+B('options','设置|Settings')+'<nav>'+B('honors','纪念章|Honors')+B('credits','制作名单|Credits')+B('lang','English|中文')+'</nav>'
 case 'slots':
 return head('守城手记|Watch journals')+[0,1,2].map(i=>{let v=JSON.parse(window.__saveStore['ember'+i]||'null')?.s;return option((i===slot?'◆ ':'◇ ')+(i+1)+'　'+(v?L(names[v.c]):L('空白|Empty')),v?L(modes[v.mode])+'　'+Math.min(100,day(v))+'/100':'','slot'+i)}).join('')+'<p>'+L('选择手记后回到标题。每步自动保存。|Select a journal. Every action saves automatically.')+'</p>'
 case 'new':
 return head(choose<0?'选择守城方式|Choose a watch':names[choose])+option('难度|Difficulty',L(levels[diff]),'difficulty')+(choose<0?option('战役|Campaign',L(modes[type]),'type'):'')+'<p>'+L(choose<0?details[type]:'只守本章，结算后返回标题。|Play just this watch with fresh supplies.')+(type===4?'　'+seed:'')+'</p><p>'+L(['每晚多一煤一粮，医护增加。|Extra food, coal and care.','基础要求前四章守四次，之后五次。|Base quota is four, then five from chapter five.','奇数夜有煤车时多耗一煤一粮，积雪更重。|Tighter supplies and heavier snow.'][diff])+'</p>'+B(exists?'overwrite':'brief',L('写入手记 |Journal ')+(slot+1),'primary')
 case 'confirm':return head('覆盖这本手记？|Replace this save?','new')+'<p>'+L('此位置的进度将替换，纪念章保留。|This replaces the journal. Honors are kept.')+'</p>'+B('brief','确认|Replace','primary')+B('slots','换位置|Choose slot')
 case 'intro':return '<h2>'+L('第一封信|The first letter')+'</h2><p>'+L('岚汀共和国，渡城。|Ferryhold, Republic of Lantin.')+'</p><p>'+L('霜原军在河口凿沉了最后一艘船。阿榛说，春天还要一百天。你若能保住街上的灯，我就能认出回家的路。|The Frostplain army sank our last boat. Hazel says spring is a hundred days away. Keep the streets lit so I can find my way home.')+'</p>'+B('start','接过炉钥|Take the keys','primary')
 case 'chapters':return head('城防卷宗|Chapters')+'<p>'+L('百日战役逐章解锁。单章重玩使用独立起始物资。|Unlock in the campaign. Replay one watch with fresh stores.')+'</p><div class="list">'+names.map((n,i)=>B(i<=meta.open?'chapter'+i:'locked',(i+1)+'　'+L(n)+'<small>'+(i>meta.open?'◇':(meta.best[i]||0)+' / '+days[i])+'</small>','choice '+(i>meta.open?'locked':''))).join('')+'</div>'
 case 'honors':return head(L('纪念章 |Honors ')+meta.stamps.length+' / 34')+'<div class="list">'+Array.from({length:34},(_,i)=>'<div class="'+(meta.stamps.includes(i)?'earned':'locked')+'">'+icon('mark')+stamp(i)+'<small>'+L(i<12?'通过本章|Clear':i<24?'全章守住求援|Every flag':conditions[i-24])+'</small></div>').join('')+'</div>'
 case 'credits':return head('制作名单|Credits')+'<p>'+L('原创设计、程序、美术、作曲|Design, code, art and music')+'　Codex</p><p>'+L('三维渲染|Rendering')+'　Three.js</p><p>'+L('得意黑|Smiley Sans')+'　atelierAnchor</p><p>'+L('写给每一个在雪夜为别人留灯的人。|For everyone who leaves a light on in the snow.')+'</p>'
 case 'pause':return head('暂歇|Pause','back')+'<p>'+L(modes[s.mode])+'　'+L(levels[s.diff])+'　'+L('手记 |Journal ')+(slot+1)+'</p>'+B('back','继续|Resume','primary')+B('help','城防须知|Field guide','choice')+B('options','设置|Settings','choice')+B('restart','重开本章|Retry chapter','choice')+B('home','主菜单|Title','choice')
 case 'restart':return head('重新开始本章？|Restart chapter?','pause')+B('retry','重开|Restart','primary')+B('pause','取消|Cancel')
 case 'options':return head('设置|Settings')+option('画质|Quality',L(opt.q?'高|High':'节能|Low'),'quality')+option('音量|Volume',opt.vol+'%','volume')+option('字幕字号|Text size',L(opt.big?'大|Large':'标准|Normal'),'big')+option('色弱提示|Color aid',on(opt.safe),'safe')+option('减少晃动|Reduce motion',on(opt.still),'still')+option('语言|Language',L('中文|English'),'lang')+(matchMedia('(pointer:coarse)').matches?'':option('自定义键位|Rebind keys','›','keys'))
 case 'keys':return head('键位|Bindings','options')+'<p>'+L(binding<0?'选择操作后按单个字母或数字。手柄方向键移动，A 确认、B 返回、Start 暂停。|Select an action, then press a letter or digit. Pad: D-pad, A select, B back, Start pause.':'请按键，Esc 取消。|Press a key, Esc cancels.')+'</p><div class="list">'+[...Array.from({length:6},(_,i)=>L('街区 |Ward ')+(i+1)),'扫雪|Clear','撤回|Undo','过夜|End day','现场|Task'].map((label,i)=>option(label,binding===i?'…':opt.keys[i].toUpperCase(),'bind'+i)).join('')+'</div>'+B('defaults','恢复默认|Reset bindings')
 case 'help':return head('城防须知|Field guide','pause')+'<p>'+L('点一街生火，再沿横向或过河接火。木桥外只能走冰，无船夫时风口多耗一煤，第四街另耗一煤。再点撤回。|Start anywhere. Link along a bank or across a bridge or ice. Wind costs one extra coal without boatmen. The fourth link costs one more. Tap to undo.')+'</p><p>'+L('第二章起首夜、第四夜完成现场，末站接人。随后两夜从“起”接火经过“到”，走不完可停在中途，明夜接着走。掉队失十人（初雪四人）。围城、极寒每章须送达一队。第一章第四夜可练习。|From chapter 2, solve on night 1 or 4 to pick up at the last stop. Within two nights, start at Go and pass To. Stop partway and continue tomorrow. Missing costs 10 lives (Light 4). Siege and Bitter require one delivery per chapter after the tutorial.')+'</p><p>'+L('每夜基础收煤一，耗粮三。每章第三、第六和末夜断煤，从昨日末站接火省一煤。末夜多耗一粮。煤栈和炭窑产煤，磨坊和温室产粮。医馆救人，工场减雪。|Base +1 coal, −3 food (−4 at finale). No coal delivery on nights 3, 6 and last. Start at the last stop then to save one coal. Yards and kilns give coal. Mill and gardens give food. The hospice heals. Works clear snow.')+'</p><p>'+L('第四章起，章内偶数夜多吃一粮。第六章起，首夜、第四、七夜多用一煤。没有煤够用且能同时守旗守约的路线时，免违约罚款。|From chapter 4, even nights cost 1 extra food. From chapter 6, nights 1, 4 and 7 cost 1 extra coal. No charter penalty if no affordable path meets both goals.')+'</p><p>'+L('街牌预测次晨。冻三通常失四人，雪四塌屋失九人。每夜可清一街雪。照亮旗街，有现场还需完成任务。第二章起首夜、第四夜与末夜有现场，至少完成两次（初雪一次）。|Signs forecast tomorrow. Cold 3 normally costs four lives. Snow 4 costs nine. Clear one roof per night. Warm the flag and solve any mission. From chapter 2, missions fall on nights 1, 4 and last. Finish two (Light: one).')+'</p><p>'+L('守住求援并达成右上条件可得煤或粮。第三章起违约失三人，末夜失八人。每救三封信，漏援时少失一人，最多减三。空格过夜，退格撤回，Esc 暂停。|Meet the charter and flag for supplies. Missing the charter costs 3 lives from chapter 3, or 8 on the last night. Rescue three groups to reduce losses. Space ends day, Backspace undoes, Esc pauses.').replace(TOUCH?/空格过夜.*?暂停。| Space ends day.*$/:/$^/,'')+'</p>'
 }
 }
 function handle(a,k,slot){
 let to=k,run
 if(['chapters','slots','options','keys','honors','credits','new','help','restart'].includes(a)){if(k==='home'||k==='pause')returnTo=k;to=a}
 if(a==='new'&&k==='home'){choose=-1;type=0}
 if(a.startsWith('chapter')&&a!=='chapters'){choose=+a.slice(7);type=0;to='new'}
 if(a==='quitmenu')to=returnTo
 if(a==='type')type=(type+1)%5
 if(a==='difficulty')diff=(diff+1)%3
 if(a==='overwrite')to='confirm'
 if(a==='brief')to='intro'
 if(a==='start'){
 let d=new Date(),seed=d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()
 run=start(type===4?seed:(Number(new URLSearchParams(location.search).get("seed"))||Math.floor(Math.random()*100000000)+1)+type*29,diff,type===4?seed%12:Math.max(0,choose),type)
 run.single=choose>=0||type===4
 }
 if(/^slot\d/.test(a)){slot=+a[4];window.__saveStore.emberSlot=slot;to='home'}
 if(a==='quality')opt.q=1-opt.q
 if(a==='volume')opt.vol=(opt.vol+10)%110
 if(['still','safe','big'].includes(a))opt[a]=!opt[a]
 if(a.startsWith('bind'))binding=+a.slice(4)
 if(a==='defaults'){opt.keys='123456sznt';binding=-1}
 if(to!=='keys')binding=-1
 return {to,slot,run}
 }
 function key(e){
 if(binding<0)return false
 if(/^[0-9a-z]$/i.test(e.key)){
 let a=opt.keys.split(''),i=a.indexOf(e.key.toLowerCase())
 if(i!==-1)a[i]=a[binding]
 a[binding]=e.key.toLowerCase();opt.keys=a.join('');binding=-1
 }
 if(e.key==='Escape')binding=-1
 return true
 }
 return {body,handle,key,stamp}
}
