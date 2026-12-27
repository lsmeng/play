import {ford,towers,river} from './tableau.mjs'
import * as R from './rules-tc26.mjs'
import {init} from './stage.mjs'
import {sound,audio,score} from './music.mjs'
import {gist,play as demo} from './demo-tc26.mjs'
import {pick} from './guide-tc26.mjs'
const $=x=>document.querySelector(x),ui=$('#ui'),fx=$('#fx'),tip=$('#tip'),qs=new URLSearchParams(location.search)
import {get,put,read,saved,slotKey,collect,presets,profile,opts,daily,badges} from './profile-tc26.mjs'
const TOUCH=matchMedia('(pointer:coarse)').matches
let book=0,shelf=0,en=+(get('en')??!!window.startEnglish)||0,mute=qs.has('mute')||get('mute')==='1',hero=0,hard=0,s=null,popup='',action=null,world,clock=0,acc=0,manual=qs.has('frame'),focus=-1,fast=+(get('speed')||0)
const tr=(a,b)=>en?b:a,t=a=>a[en],heroName=i=>t(R.heroes[i]),place=()=>R.terrain(s),volume=()=>R.books[s?.book||0]
const btn=(a,l,cl='',tip='')=>`<button class="${cl}" data-act="${a}" ${tip?'data-tip="'+tip+'"':''}>${l}</button>`
const tag=(a,b)=>`<small>${tr(a,b)}</small>`
const stat=(a,b)=>`<span>${a} <b>${b}</b></span>`
const desc=(x)=>[x.a?tr('伤 ','Hit ')+x.a:'',x.b?tr('甲 ','Guard ')+x.b:'',x.w?tr('痕 ','Scar ')+x.w:'',x.d?tr('抽 ','Draw ')+x.d:'',x.t>0?tr('势 +','Tide +')+x.t:''].filter(Boolean).join(' · ')
const line=i=>t(R.lines[i<0?3:i])
const help=()=>tr('每合仅首张零步免费，其后花一步，千灯市不限。首招任选。上、中、下要首尾相接，通可接任意势。连招多 2 伤，无伤则多 2 甲。敌将亮出破绽，满足条件并收在指定路可卸力、伤敌、得势。撤刀优先花两势，不足花一步。手牌已计加成，伤先扣甲。换色得势，六势出绝技并解架。收招先按痕扣敌血，痕减一，再以本合护甲挡伤。','Only the first free form per turn is free outside Lanterns. Others cost one. Start anywhere. Match the last height or use Any. Links add 2 hit or 2 guard. Meet the tell and finish at its height to weaken the foe, hit and gain tide. Reset costs 2 tide or 1 step if short. Playable forms show totals before armor. Switch colors for tide, spend six on an art to reset. End turn to deal scars, reduce scars by one, then block with this turn’s guard.')
const skill=()=>R.heroes[s.h][4+en]
// Only existing cards can be suggested. Drawn cards are appended after this range.
// Run the real move privately to include cost changes, broken armor, phase shifts and kills.
function replies(s,i){
 if(!R.playable(s,i))return ''
 const t=structuredClone(s)
 R.play(t,i)
 if(t.page!=='fight')return ''
 return s.f.hand.map((_,j)=>{
 const k=j- +(j>i)
 if(i===j||!R.playable(t,k))return '-'
 return R.preview(t,k).cut?'!':'+'
 }).join('')
}
function showCard(id,i,act=''){
 const inHand=act==='play',c=inHand?R.inHand(s,i):R.card(id),ok=!inHand||R.playable(s,i),x=inHand&&ok?R.impact(s,i):c
 const plan=inHand&&ok?replies(s,i):'',lead=plan.includes('!')
 let wave=inHand&&c.to!==R.card(id).to
 let sub=t(c.sub)||'',path=line(c.from)+' → '+line(c.to),flag=''
 if(inHand){
 if(!ok&&R.fits(s.f,c))flag=tr('缺步','Cost')
 else if(!R.fits(s.f,c))flag=tr('断势','Locked')
 else if(x.gate&&!x.claim)flag=tr('过标','Buoy')
 else if(x.claim)flag=tr('夺令','Claim')
 else if(x.rage)flag=tr('变线','Shift')
 else if(x.capture)flag=tr('夺旗','Flag')
 else if(x.ambush)flag=tr('奇袭','Raid')
 else if(ok&&x.cut)flag=tr('破','Break')
 else if(ok&&x.risk)flag=tr('敌伤+','Foe +')+x.risk
 else if(lead)flag=tr('引破','Set up')
 else if(ok&&x.link)flag=tr('接','Link')
 }
 const live=inHand&&ok
 let values=desc(c),detail=sub
 if(live){
 const parts=[[x.a,'伤 ','Hit '],[x.b,'甲 ','Guard '],[x.w,'痕 ','Scar '],[x.d,'抽 ','Draw '],[x.t,'势 +','Tide +']].filter(v=>v[0]>0).map(([v,a,b])=>tr(a,b)+v)
 values=parts.slice(0,2).join(' · ')||tr('势满','Full')
 detail=parts.slice(2).join(' · ')
 if(!detail&&c.spent)detail=tr('零步已用','Free used')
 if(!detail)detail=x.rage?tr('变线','Shift'):x.blow<0?tr('卸力 ','Soften ')+(-x.blow):''
 if(!detail&&x.armor)detail=tr('破甲 ','Strip ')+x.armor
 }
 const badge=live&&sub?'<b class="trait">'+sub+'</b>':''
 let info=t(c.n)+'  /  '+t(R.schools[c.k])+'  ·  '+c.cost+tr(' 步',' steps')+'|'+path+'　'+tr('基础 ','Base ')+desc(c)+'  '+sub+(live?'|'+(x.claim?tr('夺令','Claim'):tr('敌失血 ','Foe HP −')+x.loss)+(x.armor?tr('　破甲 ','　Strip ')+x.armor:'')+tr('　收招失血 ','　Incoming ')+x.incoming:'')
 if(lead)info+='|'+tr('再接可破　','Break next · ')+s.f.hand.flatMap((v,j)=>plan[j]==='!'?[t(R.card(v).n)]:[]).join(' / ')
 return btn(act?act+':'+i:'none',`<div data-plan="${plan}" class="art ${(s?.h??hero)?"h"+(s?.h??hero):""}a${c.i}">${badge}<i>${c.cost}</i><small>${(opts.color?['▲ ','■ ','● '][c.k]:'')+t(R.schools[c.k])}</small>${flag?'<em>'+flag+'</em>':''}</div><div class="edge${wave?' flooded':''}">${track(c.from,c.to,inHand&&ok&&x.cut)}<u>${path}</u></div><strong>${t(c.n)}</strong><div class="nums">${values}</div><span>${detail}</span>${inHand?'<kbd>'+ hintKey(i+2)+'</kbd>':''}`,'card suit'+c.k+(ok?(x.cut?' cut':x.risk?' risky':lead?' setup':x.link?' linked':''):' dim')+(id>=144?' plus':'')+(profile.forms.includes(id%144)?' known':''),info)
}
// 一刀从哪路起、收在哪路:左端是起手高低,右端是刀尖停的高低
function track(from,to,hot){
 const y=[4,12,20],a=from<0?12:y[from],b=y[to<0?1:to]
 return '<svg class="track'+(hot?' hot':'')+'" viewBox="0 0 46 24"><path class="lane" d="M2 4H44M2 12H44M2 20H44"/>'+(from<0?'<path class="any" d="M4 3V21"/>':'')+'<path class="cutline" d="M4 '+a+'Q22 '+a+' 35 '+b+'"/><path class="edgehead" d="M31 '+(b-4.4)+'L43 '+b+'L31 '+(b+4.4)+'Z"/></svg>'
}
function deck(list,act=''){return '<div class="grid">'+list.map((id,i)=>showCard(id,i,act)).join('')+'</div>'}
const tier=['auto','low','high'],hintKey=i=>presets[opts.key][i].replace('Key','').replace('Digit','')
let retired=[],armory=Number(get('seal')??-1),trial=0,slot=+(get('slot')||0),draft=book,stash=0,padFocus='',padIndex=0,padActive=false,noticeAt=0
if(opts.tier)qs.set('tier',tier[opts.tier])
function tools(){
 const config=btn('settings',s?tr('暂停','Pause'):tr('设置','Options'))
 if(s?.first===1)return '<div class="tools">'+btn('skip',tr('跳过','Skip'))+btn('lang',en?'中文':'EN')+btn('settings','<b class="bars2"></b>')+'</div>'
 if(!s)return '<div class="tools">'+btn('slots',tr('存档 ','Slot ')+(slot+1))+btn('marks',tr('战绩','Honors'))+btn('seals',tr('兵符','Seals'))+btn('catalog',tr('图谱','Forms'))+btn('help',tr('招法','Rules'))+btn('lang',en?'ZH':'EN')+config+'</div>'
 return '<div class="tools">'+btn('deck',tr('兵书','Deck')+' '+s.deck.length)+btn('speed',tr('速度 ','Speed ')+(fast?'×2':'×1'))+(s.page==='fight'?(s.row===0&&!s.chapter&&!s.book?'':btn('study',tr('观招','Scout'),'readBtn')):btn('help',tr('招法','Rules'))+btn('home',tr('归卷','Title')))+config+'</div>'
}
const modeName=()=>trial===1?tr('每日','Daily'):trial===2?tr('强攻','Assault'):hard?tr('险途','Veteran'):tr('常途','Normal')
function options(close){
 const on=v=>v?tr('开','On'):tr('关','Off')
 const row=(id,l,v)=>btn('pref:'+id,'<span>'+l+'</span><b>'+v+'</b>')
 return panel(s?tr('暂停行军','Paused'):tr('行军设置','Options'),
 '<div class="options">'+row('tier',tr('画质','Quality'),tr(['自动','省电','精细'][opts.tier],['Auto','Low','High'][opts.tier]))+
 row('volume',tr('音量','Volume'),opts.volume*25+'%')+
 (TOUCH?'':row('key',tr('键位','Bindings'),hintKey(2)+'–'+hintKey(8)+' / '+hintKey(1)+' / '+hintKey(0)))+
 row('font',tr('字幕字号','Captions'),tr(['标准','大','特大'][opts.font],['Normal','Large','XL'][opts.font]))+
 row('color',tr('色弱标记','Suit marks'),on(opts.color))+
 row('shake',tr('减少晃动','Reduce shake'),on(opts.shake))+
 row('guide',tr('随行指引','Field tips'),on(opts.guide))+
 btn('sound',mute?tr('开启声音','Unmute'):tr('静音','Mute'))+btn('lang',en?'中文':'EN')+btn('credits',tr('制作名单','Credits'))+'</div>'+
 '<p class="caption">'+(TOUCH?tr('画质在合卷后重载生效。','Quality reloads on close.'):tr('按键依次为出牌、绝技、收招。画质在合卷后重载生效。','Keys for hand, art and end turn. Quality reloads on close.'))+'</p>',
 (s?btn('home',['win','lose'].includes(s.page)?tr('归卷','Title'):tr('存档归卷','Save & quit')):'')+close)
}
function menu(close){
 if(popup==='trim'){
 let g=R.legacy(s,retired)
 return panel(tr('点牌留在此关','Tap to retire'),'<div class="grid trim">'+s.deck.map((id,i)=>'<div class="'+(retired.includes(i)?'leaving':'')+'">'+showCard(id,i,'omit')+'</div>').join('')+'</div>',btn('carry',tr('随行 ','Keep ')+g.cards.length+' / '+s.deck.length,'primary')+close,tr('至少带六招，钱全部随行','Keep at least six. All coins carry over.'))
 }
 if(popup==='study'){
 const f=s.f,trialEnd=JSON.parse(JSON.stringify(s)),held=f.held!=null
 R.end(trialEnd)
 if(trialEnd.page!=='fight'){
 const result=trialEnd.page==='lose'?tr('战败','Defeat'):trialEnd.page==='alarm'?tr('惊动守将','Alarm'):tr('取胜','Victory')
 return panel(t(R.foes[f.foe]),'<p class="forecast">'+result+'</p>',close,tr('观招　/　若此时收招','Scout · If you end now'))
 }
 const n=trialEnd.f,o=R.opening(n,en)
 const choice=held?tr('已藏 ','Kept ')+t(R.card(f.held).n):f.tide?tr('花一势，把一招留到下合起手，另抽四张。','Spend one tide to save one form for next turn. Draw four others.'):tr('一势可藏一招。换色或破势后再来。','One tide to keep a form. Switch or break first.')
 return panel(t(R.foes[f.foe]),'<p>'+(R.clues[f.foe]?t(R.clues[f.foe]):R.opening(f,en).ask+' → '+line(f.line))+'</p><p class="forecast">'+tr('下合 · ','Next · ')+o.ask+' → '+line(n.line)+tr('　来伤 ','　Hit ')+n.hit+'</p><p>'+choice+'</p>'+(!held&&f.tide?deck(f.hand,'keep'):''),close,tr('观招　/　若此时收招','Scout · If you end now'))
 }
 if(popup==='settings')return options(close)
 if(popup==='credits')return panel(tr('制作名单','Credits'),
 '<p>'+tr('单骑千里 · 关山行<br>原创玩法、三维造型、卡画、音乐、程序与关卡　Codex<br>独立看图评审　Opus<br>字体　马善政楷书、朱雀仿宋<br>引擎　Three.js<br>材质授权与作者详见随附 SOURCES.md','The Long Ride<br>Design, modeling, card art, score, code & levels · Codex<br>Visual review · Opus<br>Type · Ma Shan Zheng, Zhuque Fangsong<br>Engine · Three.js<br>Material credits in SOURCES.md')+'</p>',btn('settings',tr('返回','Back'))+close)
 if(popup==='slots')return panel(tr('行军存档','Travel records'),'<div class="slots">'+[0,1,2].map(i=>{
 let a=saved(i)
 return btn('slot:'+i,'<b>0'+(i+1)+'</b>　'+(a?t(R.books[a.book][0])+' · '+heroName(a.h)+'　'+(a.chapter+1)+' / '+(a.row+1)+'　'+a.hp+' HP':tr('空卷','Empty')),slot===i?'sel':'')
 }).join('')+'</div>',close,tr('选择后回到标题，续行或启程','Choose a slot, then resume or start on the title'))
 if(popup==='seals'){
 const index=armory
 return panel(tr('兵符','Campaign seals'),'<div class="journey">'+R.seals.map((a,i)=>btn('equip:'+i,'<i>'+String(i+1).padStart(2,'0')+'</i> '+t(a)+(profile.wins.includes(i)?' ◆':' ◇'),i===index?'sel':'')).join('')+'</div>'+
 (index<0?'<p>'+tr('通关各卷得一枚兵符，出发时替换两张基础牌。每日与强攻不携带。','Clear a book to earn its seal. Replace two base forms on departure. Disabled in Daily and Assault.')+'</p>':'<p>'+tr('已携带 ','Equipped ')+t(R.seals[index])+' · '+R.seals[index].slice(2).map(id=>t(R.card(id).n)).join(' + ')+'</p>'),btn('equip:-1',tr('卸下','Unequip'))+close,tr('实心为已解锁','Solid diamonds are unlocked'))
 }
 if(popup==='marks')return panel(tr('关山战绩','Records'),'<div class="tabs">'+btn('ledger:0',tr('功名 ','Honors ')+profile.marks.length+'/'+badges.length,stash?'':'sel')+btn('ledger:1',tr('通关 ','Clears ')+profile.wins.length+'/12',stash?'sel':'')+close+'</div><div class="badges">'+(stash?R.books:badges).map((b,i)=>{
 let earned=(stash?profile.wins:profile.marks).includes(i)
 return '<div class="'+(earned?'earned':'')+'"><b>'+(earned?'◆ ':'◇ ')+(stash?t(b[0]):t(b))+'</b><small>'+(stash?t(b[2]):b[2+en])+'</small></div>'
 }).join('')+'</div>','',tr('招式收集 ','Collected ')+profile.forms.length+' / 144')
 if(popup==='books'){
 let b=R.books[draft]
 return panel(tr('十二关山','Twelve crossings'),'<div class="journey">'+R.books.map((b,i)=>btn('book:'+i,'<span class="scenery v'+i+'"></span><i>'+String(i+1).padStart(2,'0')+'</i> '+t(b[0])+(profile.wins.includes(i)?' ◆':''),draft===i?'sel':'')).join('')+'</div>'+
 '<p class="caption">'+t(b[4])+'<br><b>'+t(b[3])+'　/　'+t(R.tasks[draft])+'</b></p>',btn('select',tr('选定此卷','Choose book'),'primary')+close,t(b[0])+'　/　'+tr('守将 ','Keeper ')+t(b[2]))
 }
 if(popup==='modes'){
 let d=daily()
 return panel(tr('行军令','Orders'),'<div class="slots">'+[
 [tr('常途','Normal'),tr('沿卷前行，逐关收集招式','Standard expedition')],
 [tr('险途','Veteran'),tr('敌血多约一成，每击多一伤','Foes gain 9% HP and 1 hit')],
 [tr('强攻','Assault'),tr('险途加三伤，单合敌多三甲','Veteran +3 hit, foe +3 guard on odd turns')],
 [tr('每日','Daily'),d.d+' UTC · '+heroName(d.h)+' / '+t(R.books[d.book][0])]
 ].map(([n,v],i)=>btn('order:'+i,'<b>'+n+'</b>　'+v,(trial===1?3:trial===2?2:hard)===i?'sel':'')).join('')+'</div>',close)
 }
 if(popup==='catalog')return panel(tr('百家招谱','Book of Forms'),'<div class="tabs">'+R.schools.map((n,i)=>btn('shelf:'+i,t(n),i===shelf?'sel':'')).join('')+close+'</div><div class="grid catalog">'+Array.from({length:144},(_,i)=>R.card(i).k===shelf?showCard(i,i):'').join('')+'</div>','',tr('朱印为已收集 ','Red seal · learned ')+profile.forms.length+' / 144')
 if(popup==='new')return panel(tr('替换旧行程？','Replace saved run?'),'<p>'+tr('存档 ','Slot ')+(slot+1)+'</p>',btn('start',tr('启程','Ride out'))+close)
 if(popup==='help')return panel(tr('行军要诀','Field guide'),
 '<div class="lesson">'+[
 [tr('裂锋','Cleave'),'中 → 下','Mid → Low',tr('首招任选','Start anywhere')],
 [tr('折柳','Parry'),'下 → 上','Low → High',tr('接刀 +2 伤','Link +2 hit')],
 [tr('引潮','Ebb'),'上 → 中','High → Mid',tr('换色 +1 势','Switch +1 tide')]
 ].map(([name,a,b,note],i)=>'<div><strong>'+name+'</strong><b>'+tr(a,b)+'</b>'+note+'</div>').join('')+'</div><p>'+tr('「破」直接破势。「引破」打出后，手里有下一刀能破。通可接任意路。','Break now, or Set up a break on your next form. Any links from all heights.')+'</p><p>'+tr('每合首张零步免费。六势出绝技。收招时先结算痕，再用甲挡伤。','First zero is free each turn. At six tide use your art. Scars strike before guard absorbs the blow.')+'</p>',btn('rules',(TOUCH?tr('详解','Full rules'):tr('详解与按键','Rules & keys')))+close)
 if(!popup)return ''
 return panel(popup==='deck'?tr('随身兵书','My deck'):tr('行军要诀','Field guide'),(popup==='deck'?'':'<p>'+help()+'</p>')+(popup==='deck'?(s.seal!=null?'<p>◆ '+t(R.seals[s.seal])+'</p>':'')+deck(s.deck):'<p>'+tr('胜回 4 血，过章回 20。强敌必出淬炼牌。战后择招再回 4 血，保留该招则下战首合多它一张。','Heal 4 after victory, 20 between chapters. Elites drop tempered forms. Learn a reward for 4 more HP. Keep it for a sixth opening card in the next fight.')+'</p>'+(TOUCH?'':'<p>'+tr('手柄十字键移动，A 确认，B 返回，X 绝技，Y 收招，T 撤刀，菜单暂停。','D-pad move · A confirm · B back · X art · Y end · T reset · Menu pause')+'<br>'+hintKey(2)+'–'+hintKey(8)+tr(' 出牌　',' hand　')+hintKey(1)+tr(' 绝技　',' art　')+hintKey(0)+tr(' 收招　',' end　')+'Esc '+tr('暂停','pause')+'</p>')),close)
}
function hint(){
 if(!s||popup)return ''
 if(s.first===1)return s.page==='fight'?'<div class="coach caption">'+guide().text+'</div>':''
 if(s.first===2&&s.page==='map')return '<div class="coach caption">'+(s.row===2?tr('下一个对手就在前面。','Your next fight is just ahead.'):tr('点红印，往前走。','Tap a red seal to ride on.'))+'</div>'
 if(!opts.guide)return ''
 if(s.first===3&&s.page==='fight'&&s.f.turn===1&&!s.f.count){
 const plan=s.f.hand.map((_,i)=>R.playable(s,i)&&R.impact(s,i).cut)
 return '<div class="coach caption">'+(plan.some(Boolean)?tr('带「破」字的牌，能挡开他这一刀。','A card marked Break knocks his swing aside.'):tr('带「引破」的先出，下一张就能挡开他。','Play Set up first. The next card can knock his swing aside.'))+'</div>'
 }
 if(s.page==='fight'&&s.book===1&&s.f.turn===2&&!s.f.count)return '<div class="coach caption">'+tr('涨潮！蓝字已换收势。起手不变。','Tide up! Blue finishes have flipped. Entries stay.')+'</div>'
 if(s.page==='fight'&&s.f.r===2&&s.f.turn===1&&(s.chapter||s.book))return '<div class="coach caption">'+t(R.clues[s.f.foe])+'</div>'
 if(s.chapter||s.wins>2||s.book)return ''
 let p=s.page,text=''
 if(p==='fight'){
 let f=s.f
 if(f.hunt)return ''
 if(f.scar&&f.hp<=f.scar)text=tr('痕已足够。收招取胜。','Scars are lethal. End turn to finish.')
 else if(f.tide>=6)text=tr('势满。点绝技，免费出手并解架。','Use your art to reset for free.')
 else if(!f.hand.some((_,i)=>R.playable(s,i)))text=R.canReset(s)?tr('接不上？撤刀可重新起手。','Reset to start a fresh chain.'):tr('收招换手，看斜纹预判失血。','End turn. Stripes show damage at risk.')
 else if(!s.row&&f.turn===1&&!s.plays&&!(s.seal>=0))text=tr('他露出下路。试第一张裂锋，中起下收。','Low opening. Try Cleave, Mid to Low.')
 else if(!s.row&&!s.wins&&f.turn===1&&f.stance===2&&f.hand.some((id,i)=>id%12===6&&R.playable(s,i)))text=tr('刀在下。接下起的折柳，或接通架招。','Low finish. Link Parry or an Any form.')
 else if(!s.row&&!s.wins&&f.turn===1)text=tr('换色得势，连招多 2 伤或甲。','Switch for tide. Link for +2 hit or guard.')
 else if(!s.row&&!s.wins)text=tr('玄挡伤，碧留痕。带「破」的招能削弱来势。','Steel guards, jade scars. Break weakens the blow.')
 else if(f.foe===4&&!f.broken)text=f.turn===1&&f.cords&&f.count<2?tr('第二刀收上破斧。找「引破」起手。断两索即败。','Second form High. Look for Set up. Lose both ropes and fall.'):tr('观招可花一势，藏一张牌到下合。','Scout and spend one tide to keep a form.')
 }
 return text?'<div class="coach caption">'+text+'</div>':''
}

// 第一场专用:手指指着哪一张,底下说哪一句。只看牌面真实规则,玩家点别的也接得上。
let guideKey='',guideNow
function guide(){
 const f=s.f,key=[f.turn,f.count,f.hand.join('.'),f.tide,f.stance,en].join()
 if(key===guideKey)return guideNow
 guideKey=key
 const i=pick(s)
 const x=i===null?null:R.preview(s,i),where=tr(['头上','腰间','腿上'][f.line],['high','at the waist','low'][f.line])
 let text
 if(i===null)text=f.scar>=f.hp?tr('他撑不住了。点「收招」。','He is done for. End your turn.'):R.incoming(s)?tr('没有步了。点「收招」，轮到他出刀。','No steps left. End your turn and take his swing.'):tr('架好了。点「收招」，看他砍不动你。','Guard is up. End your turn and let him swing.')
 else if(i===-1)text=tr('势满了！青龙坠！','Full power. Unleash it!')
 else if(x.cut)text=f.turn===1?tr('他要砍你','He is swinging ')+where+(en?'. Meet him there.':'，用这张迎上去。'):tr('这回砍','This time he goes ')+where+(en?'. Beat him to it.':'，抢在他前头。')
 else if(x.link&&x.a)text=tr('刀停在哪路，就从哪路接着打。','Where your blade stopped, the next card starts.')
 else if(x.b)text=tr('横刀，挡住他剩下的力气。','Raise a guard for what is left of his swing.')
 else text=tr('接着打。','Keep going.')
 return guideNow={i,text}
}
const finger='<svg class="finger" viewBox="0 0 48 56"><path d="M17 4c3 0 5 2 5 5v15l1-3c3-1 6 0 7 3 3-1 6 1 6 4 3-1 6 1 6 4v9c0 8-5 13-13 13h-3c-6 0-9-3-12-7L5 36c-2-3 2-7 5-4l3 3V9c0-3 1-5 4-5z"/></svg>'
function point1(){
 const {i}=guide(),b=i===null?$('.right .primary'):i<0?$('.artBtn'):$('.hand').children[i]
 if(!b)return
 b.classList.add('guide');b.insertAdjacentHTML('beforeend',finger)
 if(s.f.turn===1||i===-1)b.classList.add('now')
}
function prologue(){
 hero=0;book=0;trial=0;hard=0;startRun(1221,-1);s.first=1;R.enter(s,'fight')
}
// 第一场打赢给的三张:一张打、一张挡、一张放血,都是平时会出的牌
const firstOffer=[97,29,71]
function ending(){
 if(s?.first===1&&s.page==='reward'&&!s.named){s.named=1;s.offer=firstOffer.slice()}
}
function title(){
 const a=R.heroes[hero],has=saved(slot)
 return `<div class="title"><div class="seal">${tr('关山行','HAN')}</div><h1>${tr('<span>单骑</span><span>千里</span>','THE<br>LONG<br>RIDE')}</h1></div>
 <div class="select"><div class="pick">${R.heroes.map((a,i)=>btn('hero:'+i,t(a),hero===i?'sel':'')).join('')}</div><div class="skill">${armory>=0&&!trial?'◆ '+t(R.seals[armory])+'　':''}<b>${a[2+en]}</b>　${a[4+en]}</div></div>
 <div class="begin">${btn('books',tr('卷 ','Book ')+(book+1)+' · '+t(R.books[book][0]),'mode volume')}${btn('mode',modeName(),'mode')}${btn(has?'new':'start',tr('启程','Ride out'),'primary')}${has?btn('resume',tr('续行','Resume'),'resume'):''}</div>`
}
function passage(){
 if(s.book>=11)return ''
 return btn('next',tr('全卷随行','Keep all'),'primary')+btn('trim',tr('自选随行','Edit deck'))
}
function scouts(){
 if(s.edition!==3)return ''
 const rows=[0,2,4,5].filter(i=>i>=s.row)
 const flags=s.banner!=null?tr('夺旗 · 连招收','Flag · Link to ')+line(s.banner)+tr('，奇袭一次 ＋10伤 ＋6甲',' once · +10 hit +6 guard'):s.row<=2?tr('强敌破势夺旗，守关同路连招奇袭','Break elite, link here vs keeper'):''
 return '<aside class="scouts">'+rows.map(i=>{
 const f=R.encounter(s,i)
 return '<div class="'+(i===s.row?'here':'')+'"><small>0'+(i+1)+'</small><strong>'+t(R.foes[f.foe])+'</strong><span>'+R.opening(f,en).ask+' → '+line(f.line)+'</span></div>'
 }).join('')+'<footer>'+tr('首合破绽','Opening tells')+(flags?'　'+flags:'')+'</footer></aside>'
}
function map(){
 const icons={pass:'M6 42Q43 28 18 22T38 6M28 2L40 6L34 16',fight:'M11 6L35 29M6 11L30 35M6 11L5 5L11 6M23 38L38 23M31 31L43 43M39 5L23 21M42 10L27 25M4 43L16 31M10 24L24 38',elite:'M4 9Q12 18 18 12L24 4L30 12Q36 18 44 9L39 29L24 44L9 29ZM10 20L21 24L18 28ZM37 20L27 24L30 28ZM20 36L24 31L28 36',forge:'M8 38L31 15M18 11L26 4L43 21L35 29ZM6 43H41',camp:'M24 6Q10 19 19 25L10 20Q3 39 24 43Q47 38 34 15L31 24ZM24 27Q13 37 24 42Q34 38 24 27Z',event:'M7 9H41V32L24 44L7 32ZM18 20Q24 12 30 18Q32 23 25 26V29M25 33V35',shop:'M5 12H43L39 37H9ZM16 17V10Q24 -2 32 10V17M17 26L24 19L31 26L24 33Z',boss:'M4 15L24 5L44 15ZM10 16V27M38 16V27M6 27H42V42H29V35H19V42H6ZM18 16V27M30 16V27'}
 let c=s.chapter,x=i=>7.5+i*17,y=(i,k)=>R.routes[i].length===1?50:k?77:23
 let links=''
 R.routes.forEach((row,i)=>{if(!i)return;row.forEach((_,k)=>R.routes[i-1].forEach((_,l)=>(i===3&&!k&&!l)?null:links+='<path d="M'+x(i-1)+' '+y(i-1,l)+' L'+x(i)+' '+y(i,k)+'" />'))})
 let road=R.routes.map((path,i)=>`<div class="station ${i===s.row?'current':i<s.row?'passed':''}"><em>0${i+1}</em>${path.map(n=>btn(i===s.row&&R.available(s,n)?'go:'+n:'none','<svg viewBox="0 0 48 48"><path d="'+icons[n]+'"/></svg><span>'+(i===1&&n==='event'&&s.book===1&&s.edition===3?tr('船坞','Dock'):i===4&&n==='fight'&&s.book===1&&s.edition===3?t(R.wakes[c]):i===4&&n==='fight'?t(R.hunts[Math.min(2,c)]):i===2&&n==='fight'?t(R.tasks[R.taskID(s)]):t(R.names[n]))+'</span>',n+(i===s.row&&!R.available(s,n)?' blocked':'')+(i<s.row&&s.track?.[c*6+i]!==n?' missed':''))).join('')}</div>`).join('')
 return `<section class="road"><div class="chapter"><small>${tr('卷 ','Book ')+(s.book+1)}　·　${tr('第'+['一','二','三','四'][c]+'章','Chapter '+(c+1))}　/　${tr('守将 ','Keeper · ')+t(R.foes[R.keeper(s)])}</small><h2>${t(s.book?volume()[0]:R.places[place()])}</h2><div class="dispatch caption">${s.chapter===0?t(volume()[4]):tr('前路 · ','Ahead · ')+t(R.places[place()])+'　'+t(volume()[3])}</div></div>
 ${scouts()}<div class="path"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${links}</svg>${road}</div><p>${[
 tr('点朱印进军　·　','March · ')+t(volume()[3]),
 s.book===1&&s.edition===3?tr('船坞花二十钱改船，本章有效　·　铁匠永久淬炼一招','Dock · 20 coins for a ship upgrade this chapter, or temper one form'):tr('铁匠淬炼旧招　·　奇遇换取佚卷或药汤','Temper a form or seek a lost technique or tonic'),
 tr('强敌断粮，守将少 16 血，封驿市　·　行动可通两路','Raid cuts keeper HP by 16 but closes market · Mission keeps both roads'),
 (s.edition===3?tr('回血使守将每合 +3 伤　','Rest heal buffs keeper +3 hit　'):'')+(s.raid?tr('粮已断，驿市封锁。入营休养。','Raid complete. Market closed. Rest at camp.'):tr('休养回 28 血　·　驿市可买牌、忘招','Rest heals 28 · Market to buy or forget')),
 s.book===1&&s.edition===3?tr('三合依次收在浮标或击倒，失手守将 +10 甲　·　可抄道','Finish at buoys in order or kill in 3 turns. Fail: keeper +10 guard · Bypass available'):tr(['三合破势两次','三合挡伤十八','三合收齐上中下'][Math.min(c,2)]+'或击倒，失手守将 +10甲　·　抄道付 30 钱或 9 血抢先手',['Break twice','Block 18','Hit all heights'][Math.min(c,2)]+' or kill in 3 turns. Fail: keeper +10 guard · Bypass for 30 coins or 9 HP'),
 (s.rested&&s.edition===3?tr('夜宿 +3伤　','Rest +3 hit　'):'')+(s.alarm?tr('惊动 +10甲　','Alarm +10 guard　'):'')+(s.raid?tr('断粮 −16 血　','Raid −16 HP　'):'')+(s.detour?s.edition===3?tr('绕行 +6血 +1伤　','Flank +6 HP +1 hit　'):tr('抄道抢先　','Flank　'):'')+t(R.foes[R.keeper(s)])+'　·　'+(!s.book&&s.edition===3&&c===0?tr('护住两条桥索，断尽即败','Protect two ropes or fall'):!s.book&&c===1&&s.edition===3?tr('全力挡伤，第三合锤落','Block before the third turn slam'):t(R.clues[R.keeper(s)]))
 ][s.row]}</p></section>`
}
function status(){return `<div class="status">${s.rig!=null?'<b>'+t(R.docks[s.rig])+'</b>':''}<b>${heroName(s.h)}</b>${stat(tr('气血','HP'),s.hp+' / '+s.max)}${stat(tr('钱','Coin'),s.gold)}</div>`}
function bar(n,h,m,extra,tip='',pred=0){
 return `<div class="bar" data-tip="${tip}"><div><strong>${n}</strong><span>${h} / ${m}</span></div><div class="rail"><i style="width:${100*h/m}%;--pred:${Math.min(100,100*pred/Math.max(1,h))}%"></i></div><div>${extra}</div></div>`
}
function meter(n,q){return '<div class="meter">'+Array.from({length:q},(_,i)=>'<i class="'+(i<n?'lit':'')+'"></i>').join('')+'</div>'}
function siege(f){
 if(f.water){
 const tide=f.turn%2?tr('平潮','Ebb'):tr('涨潮 · 上下反转','Flood · H/L flip')
 if(f.gates)return '<aside class="siege wake"><b>'+t(R.wakes[s.chapter])+'　'+f.gates.map((g,i)=>'<i class="'+(i<f.post?'done':i===f.post?'now':'')+'">'+line(g)+'</i>').join(' → ')+'</b>'+tr('依次收刀 · 余','Finish in order · ')+(4-f.turn)+tr('合　',' turns　')+tide+'</aside>'
 const paid=R.current(f),fire=f.water===2
 const rule=fire?tr('空架或停在','Open or ')+line(f.buoy)+tr('路 · 来伤 +9',' · +9 hit'):tr('停在','End at ')+line(f.buoy)+tr('路 · 来伤 −',' · Hit −')+(f.water===1?9:14)
 return '<aside class="siege wake '+(paid<0?'alert':'')+'"><b>'+tide+'　'+(fire?tr('火船','Fire'):tr('顺流','Flow'))+' '+line(f.buoy)+'</b>'+rule+(paid>0?tr('　已借力',' · Active'):'')+'</aside>'
 }
 if(f.cords){
 const risk=R.danger(f),last=f.cords===1
 const status=!risk?tr('桥稳','Safe'):!last?tr('将断一索','Lose a rope'):f.tide>=3?tr('将耗三势保桥','Spend 3 tide'):tr('收招即败','Bridge falls')
 const rope='<path d="M3 5Q50 27 97 5"/><path d="'+(last?'M3 1L29 20M97 1L71 20':'M3 1Q50 18 97 1')+'"/>'
 return '<aside class="siege '+(risk&&last?'alert':'')+'"><b>'+tr('断桥','Bridge')+' <svg viewBox="0 0 100 23">'+rope+'</svg> '+status+'</b>'+tr('破势或全挡护桥 · 末索可耗三势保住','Break or block all · 3 tide saves last rope')+'</aside>'
 }
 if(f.ram){
 const heavy=!(f.turn%3),left=heavy?f.ram:Math.max(0,f.ram-Math.min(f.guard,f.hit))
 return '<aside class="siege '+(heavy?'alert':'')+'"><b>'+tr('破城锤　','Ram　')+(heavy?tr('已加伤 ','Hit boosted by ')+left:(3-f.turn%3)+tr(' 合后加伤 ',' turns to +')+left)+'</b>'+tr('轻合挡伤削锤 · 削尽反震十二痕','Block between slams · Drain to inflict 12 scars')+'</aside>'
 }
 if(f.foe===14&&f.rage&&!s.book)return '<aside class="siege"><b>'+tr('辕门易势','Turn of the tide')+'</b>'+tr('换色收准破绽 · 防同色反击','Switch at the opening · Avoid repeats')+'</aside>'
 return ''
}
function duel(){
 let f=s.f,o=R.opening(f,en),h=R.heroes[s.h],intent=tr(['突袭','守势','重劈'][f.intent],['Rush','Brace','Crush'][f.intent]),remain=R.incoming(s)
 return `<div class="round">${t(s.book?volume()[0]:R.places[place()])}　/　${tr('第 '+f.turn+' 合','Turn '+f.turn)}</div>
 ${siege(f)|| (f.hunt?'<aside class="law hunt">'+R.objective(f,en)+(s.book===1&&f.turn%2===0?tr(' · 涨潮',' · Tide'):'')+'</aside>':s.book||s.trial===2?'<aside class="law">'+t(volume()[3])+(s.trial===2?tr(' · 强攻',' · Assault'):'')+'</aside>':'')}
 <div class="bars">${bar(t(h),s.hp,s.max,stat(tr('护甲','Guard'),f.guard)+stat(tr('预计失血','Incoming'),f.scar>=f.hp?0:remain),skill(),f.scar>=f.hp?0:remain)}
 ${bar(t(R.foes[f.foe]),f.hp,f.max,stat(tr('护甲','Guard'),f.armor)+stat(tr('伤痕','Scars'),f.scar),help())}</div>
 <div class="intent" data-tip="${(R.clues[f.foe]?t(R.clues[f.foe]):R.opening(f,en).ask+' → '+line(f.line))}"><div>${o.name} · ${intent} <b>${f.hit}</b>${f.shell?tr('　得甲 ','　Guard ')+f.shell:''}</div><div class="tell">${f.broken?tr('已破势','Broken'):o.miss?o.ask:tr('破绽　','Break　')+R.opening(f,en).ask+' → '+line(f.line)}</div></div>
 <div class="stance">${f.stance<0?tr('起手自由','Open stance'):tr('收于','Finish ')+line(f.stance)+(f.chain?'　×'+(f.chain+1):'')+(R.canReset(s)?btn('pivot',tr('撤刀','Reset')+(f.tide>=2?tr(' −2势',' −2 tide'):tr(' −1步',' −1 step')),'pivot',tr('T　下一招起手自由','T　Free the next entry')):'')}${f.banner!=null?'<div class="standard">'+tr('奇袭 · 连招收','Flag · Link to ')+line(f.banner)+tr(' ＋10伤 ＋6甲',' +10 hit +6 guard')+'</div>':f.r===1&&s.edition===3?'<div class="standard">'+(s.banner!=null?line(s.banner)+tr('路旗已夺',' flag taken'):tr('破势夺旗 · 守关战奇袭','Break for a flag vs keeper'))+'</div>':''}</div>
 <div class="hand n${f.hand.length}">${f.hand.map((id,i)=>showCard(id,i,'play')).join('')}</div>
 <div class="left">${meter(f.tide,6)}${btn('play:-1',h[2+en]+' <small>'+hintKey(1)+'</small>','artBtn '+(f.tide===6?'charged':''),skill())}
 <div class="tide">${tr('势','Tide')} <b>${f.tide}/6</b>　${f.last<0?tr('起手','Ready'):t(R.schools[f.last])+tr(' → 换色',' → Switch')}</div></div>
 <div class="right">${meter(f.step,f.cap||3)}<div class="steps">${tr('余步','Steps')} <b>${f.step}</b> / ${f.cap||3}</div>${btn('end',tr('收招','End turn'),'primary',tr('先结算痕，再挡伤。下合补至五张。','Scars first, then block. Refill to five. ')+hintKey(0))}</div>
 <div class="under">${tr('待抽 ','Draw ')+f.pile.length}　/　${tr('弃牌 ','Discard ')+f.bin.length}</div>`
}
function pickCard(id,i){
 const g=gist(id,en),c=R.card(id)
 return btn('choose:'+i,'<canvas class="demo" data-id="'+id+'"></canvas><i class="cost">'+c.cost+'</i><b class="word">'+g.word+'</b><strong>'+t(c.n)+'</strong><p>'+g.text+'</p><div class="edge">'+track(c.from,c.to)+'<u>'+line(c.from)+' → '+line(c.to)+'</u></div>','card pick suit'+c.k+(id>=144?' plus':''),t(c.n)+'  /  '+t(R.schools[c.k])+'  ·  '+c.cost+tr(' 步',' steps')+'|'+line(c.from)+' → '+line(c.to)+'　'+tr('基础 ','Base ')+desc(c)+'  '+(t(c.sub)||''))
}
function panel(title,content,foot='',kicker=''){
 return `<div class="cover"><section class="panel"><small>${kicker}</small><h2>${title}</h2>${content}<footer>${foot}</footer></section></div>`
}
const choice=(i,l,c='')=>btn('choose:'+i,l,c)
function fieldView(){
 let q=s.q,{n,id,row,c,out,pos,goal}=q,f=R.tasks[id]
 const marks=(a,active=-1)=>'<div class="stones">'+a.map((x,j)=>'<i class="'+(j===active?'lit':'')+'">'+x+'</i>').join('')+'</div>'
 const road=(goal,guard,obstacle=[])=>marks(Array.from({length:goal+1},(_,j)=>j===pos?'◆':j===guard?'×':j===goal?'⚑':obstacle[j]?'×':'·'),pos)
 const chunks=arr=>marks(arr.map((x,i)=>i===n?'<strong>'+x+'</strong>':i<n?'·':x),n)
 let board='',legend='',rule=f[2+en],note=''
 if(out){
 legend=out===1?tr('行动得手','Mission complete'):tr('撤离','Fell back')
 rule=out===1?tr('获钱 ','Coins +')+(18+q.coins)+tr('　·　气血 +6','　·　HP +6'):tr('气血 −8，至少保留一点。','Lose 8 HP, leaving at least one.')
 board=marks([out===1?'◆':'×'],0)
 }else switch(id){
 case 0:board=ford(q,en);legend=tr('护送信使　/　斥候 ','Courier · Post ')+(n+1);note=(q.path?tr('余水 ','Water ')+q.item+'　·　':'')+tr('钱袋 +','Loot +')+q.coins;break
 case 1:board=river(q);legend=tr('船位 ','Boat ')+pos+' / '+goal;note=tr('潮汐 ','Current ')+row.slice(n).map(x=>x<0?'−1':'+1').join('　');break
 case 2:board=marks(row.map(x=>x?'×':'◇'));legend=tr('机关栈道','Gate mechanism');break
 case 3:board=n?marks(row.map((_,i)=>i<n-1?'◆':'·'),n-1):marks(row.map(x=>tr(['咚','哒','锵'][x],['Dum','Tak','Clang'][x])));legend=c>=2?tr('倒序复奏','Play backwards'):tr('依次复奏','Repeat in order');break
 case 4:board=road(goal,-1,row);legend=tr('断桥 ','Bridge ')+pos+' / '+goal;break
 case 5:
 if(q.arrows){
 legend=tr('救下至少五船','Save five boats')
 board='<div class="fleet">'+row.map((v,i)=>'<i class="'+(v?'lit':'')+'">'+(i+1)+'<b>'+(v?tr('火','Fire'):tr('舟','Safe'))+'</b></i>').join('')+'</div>'
 rule=tr('选一路浇灭两船。余火向左烧一格，再落火箭。最后一轮后清点。','Douse a pair. Remaining fires spread one left, then a fire arrow lands. Count after the final turn.')
 note=n===q.arrows.length?tr('最后一次浇水','Final splash'):tr('火箭将落在船 ','Arrows on boats ')+q.arrows.slice(n).map(i=>i+1).join(' → ')
 break
 }
 board=marks(row.map(x=>x===2?'×':x?tr('火','Fire'):tr('舟','Boat')));legend=tr('至少救下 ','Save ')+goal+tr(' 船',' boats');note=tr('火从右向左。断缆会舍弃最左侧火船。','Cut to sacrifice the leftmost burning boat.');break
 case 6:board=road(goal,q.guard);legend=tr('手中石子 ','Stones ')+q.stones;note=tr('◆ 你　× 巡哨　投石把哨兵引后三格','◆ You　× Patrol　Lure pushes the patrol three steps');break
 case 7:{
 const gate=i=>tr(['西','中','东'][i],['W','C','E'][i])
 board=towers(q,en);legend=tr('城门告急','Under siege');note=tr('将袭 ','Next ')+q.wave.slice(n,n+3).map(([g,p,w])=>gate(g)+' −'+p+(w!=null?' / '+gate(w)+' −2':'')).join('　');break}
 case 8:board=road(goal,q.chase);legend=tr('体力 ','Stamina ')+q.energy+tr('　领先 ','　Lead ')+(pos-q.chase);note=q.wind[n]?tr('逆风 · 少走一里','Headwind · lose one pace'):tr('顺风 · 正常前进','Clear road');break
 case 9:board=marks(Array.from({length:11},(_,i)=>i>=q.need&&i<=q.need+2?'<b>'+i+'</b>':i),pos);legend=tr('炉温 ','Heat ')+pos+'　/　'+tr('锤击 ','Strikes ')+q.item+' / 3';note=tr('目标炉温 ','Target ')+q.need+'–'+(q.need+2)+tr('　落锤降三','　Strike cools by three');break
 case 10:legend=tr('已成对 ','Pairs ')+q.match.length/2+' / '+row.length/2;break
 case 11:board=chunks(row.map(x=>x?tr('守','Hold'):tr('劈','Hit')));legend=tr('守军 ','Life ')+q.life+tr('　蓄力 ','　Charge ')+q.item+tr('　军令 ','　Seals ')+pos+'/'+goal;break
 }
 let header='<div class="signal"><b>'+legend+'</b>'+board+'<small>'+note+'</small></div>'
 let keys=R.options(q,en).map(a=>btn(a.off?'none':'choose:'+a.i,a.label,'fieldkey'+(a.off?' spent':''))).join('')
 return panel(t(f),'<div class="actionbody">'+header+'<p class="caption">'+rule+'</p><div class="fieldkeys">'+keys+'</div></div>',choice(-1,out?tr('前行','Continue'):tr('撤退 −8','Flee −8'),out?'primary':''),t(volume()[0])+'　/　'+tr('余令 ','Moves ')+Math.max(0,q.limit-q.n))
}

function page(){
 if(s.page==='field')return fieldView()
 let c=Math.min(s.chapter,2),p=s.page,shop=p==='shop',back=choice(-1,tr('前行','Leave'))
 if(p==='alarm')return panel(tr('信使突围','The rider escaped'),'<p>'+tr('敌军已有防备。守将起手多十甲，本战无奖励。','The keeper starts with ten more guard. No spoils.')+'</p>',choice(0,tr('追上去','Ride on'),'primary'))
 if(p==='pass')return panel(tr('翻山抄道','Across the ridge'),'<p>'+(s.edition===3?tr('守将获援，气血 +6，每合来伤 +1。','Keeper gains 6 HP and 1 hit each turn. '):'')+tr('绕过伏兵，无钱无招。雇向导抢一步，或攀崖带伤蓄势。','No spoils. Hire a guide for a step or climb for tide.')+'</p>',(s.gold>=30?choice(0,tr('付 30 钱 · 首合多一步','30 coins · +1 opening step'),'primary'):'')+(s.hp>9?choice(1,tr('失 9 血 · 起手多两势','9 HP · +2 tide')):'')+choice(-1,tr('回头','Back')))
 if(p==='reward'||shop){
 let row=s.offer.map((id,i)=>id==null?'<span>'+tr('已售','Sold')+'</span>':(shop?showCard(id,i,'choose'):pickCard(id,i)).replace('</button>',(s.steel&&s.steel[i]===id?'<small class="gratis">'+tr('免费','Free')+'</small>':'')+'</button>')).join('')
 const temper=s.steel?choice(4,tr('取消加锻','Undo temper')):s.gold>=48?choice(3,tr('加锻预览 · 48 钱','Temper preview · 48')):''
 return panel(shop?tr('驿市','Wayside Market'):s.steel?tr('新淬炼收 48 钱 · 原有免费','New temper costs 48 · Already tempered free'):tr('挑一招带走','Take one move with you'),'<div class="offers">'+row+'</div>',shop?choice(3,s.bought?tr('已疗伤','Healed'):tr('疗伤 20 · 25 钱','Heal 20 · 25'))+choice(4,tr('忘招 · 24 钱','Forget · 24'))+back:temper+choice(-1,tr('折钱 +12','Skip · +12 coins')),shop?tr('每招三十五钱','35 coins each'):tr('胜　·　钱 +','VICTORY　·　Coins +')+[16,32,50][s.f.r]+tr('　·　带走的招下一战起手就在手里，再回至多 4 血','　·　It opens your next fight and heals up to 4'))
 }
 if(p==='forge'&&s.first===2&&!wide){
 const best=honeable(s.deck)
 return panel(tr('挑一张来磨','Sharpen one card'),'<div class="offers">'+best.map(i=>honeCard(s.deck[i],i)).join('')+'</div>',choice(-1,tr('不磨，往前走','Skip and ride on'))+btn('allcards',tr('看全部 ','All ')+s.deck.length+tr(' 张',' cards')),tr('磨过之后，每次出手都多三点','It stays stronger for the whole ride'))
 }
 if(p==='forge'||p==='remove')return panel(p==='forge'?tr('淬炼一招','Temper a form'):tr('忘却一招','Forget a form'),deck(s.deck,'choose'),choice(-1,p==='forge'?tr('放弃淬炼并前行','Skip and move on'):tr('取消','Cancel')),p==='forge'?tr('有伤加三伤，否则加三甲。每招限一次','Add 3 hit or, if no hit, 3 guard. Once per card'):'')
 if(p==='camp')return panel(tr('夜宿驿亭','At the inn'),'<p>'+(s.edition===3?tr('休养回血会延误军情，守将每合伤害 +3。淬炼不耽搁。','Healing gives the keeper +3 hit every turn. Temper without delay.'):tr('向火歇息，或借炉磨刃。','Warm your hands or hone your blade.'))+'</p>',choice(0,tr('气血 +28','Heal 28'),'primary')+choice(1,tr('淬炼','Temper')))
 if(p==='copy')return panel(tr('佚卷五式','The five lost forms'),'<div class="grid">'+R.lost.map(id=>showCard(id+144,id,'choose')).join('')+'</div>',choice(-1,tr('返回','Back')),tr('抄录一式 · 已淬炼','Copy one tempered form'))
 if(p==='event'&&s.book===1&&s.edition===3)return panel(tr('借风出港','Refit the ship'),'<p>'+tr('付二十钱 · 本章余下每战生效，过关拆船。','Pay 20 coins. Applies to all remaining battles this chapter.')+'</p>',R.docks.map((a,i)=>choice(i,t(a)+' · '+a[2+en])).join(''))
 if(p==='event')return panel(tr(['竹筏老人','残垣故友','风雪邮差'][c],['The Ferryman','An Old Friend','Snow Courier'][c]),'<p>'+tr('饮一碗药汤，或以身试招？','Drink the tonic, or risk a lesson?')+'</p>',choice(0,tr('气血上限 +8','Max HP +8'))+choice(1,tr('气血 −6 · 钱 +25 · ','HP −6 · +25 coins · ')+t(R.card([78,131,30][c]+144).n))+choice(2,tr('抄录佚卷','Copy lost form')))
 let won=p==='win'
 return panel(won?(s.book===11?tr('十二城天明','Dawn at last'):tr('千里归来','Across the Passes')):tr('长路未竟','The road ends'),'<p class="caption">'+(won?t(volume()[5])+'<br>◆ '+tr('获得兵符 ','Seal earned · ')+t(R.seals[s.book])+(s.book<11?'<br>'+tr('下卷满血启程 · 保留兵书与钱 ','Full HP next book · Keep deck and coins ')+R.legacy(s).coins:''):s.f.cords===0?tr('徐晃斩断两索。第二招破斧、挡下全部来伤，或留三势保住末索。','Both ropes cut. Break on the second form, block all, or keep 3 tide for the last rope.'):tr('败于 ','Fell to ')+t(R.foes[s.f.foe])+' · '+t(volume()[3]))+'</p>'+(!won&&s.f?.hp?'<div class="short"><span>'+t(R.foes[s.f.foe])+tr(' 只剩 ',' had only ')+'<b>'+s.f.hp+'</b> / '+s.f.max+tr(' 血',' HP left')+'</span><div class="rail"><i style="width:'+100*s.f.hp/s.f.max+'%"></i></div></div>':'')+'<p>'+heroName(s.h)+'　·　'+s.wins+tr(' 胜　',' wins　')+s.plays+tr(' 招',' plays')+'</p>',(won?passage():'')+(!won&&s.f?.back?btn('rematch',tr('再战守将','Retry keeper'),'primary'):'')+btn('retry',tr('原局重试','Retry'),won||s.f?.back?'':'primary')+btn('home',tr('归卷','Title')),t(volume()[0]))
}
function render(){
 tip.style.display='none';document.documentElement.lang=en?'en':'zh';document.body.className=(s?s.page:'intro')+(popup?' modal':'')+(s?.first?' first'+s.first+(s.page==='fight'?' t'+Math.min(2,s.f.turn)+(s.f.moves||s.f.turn>1?' moved':''):''):'')+(crest>0?' crest':'')
 let close=btn('close',tr('合卷','Close'),'outline')
 let layer=menu(close)
 document.body.dataset.color=opts.color;document.body.dataset.font=opts.font
 score(s?.page||'title',place(),s?.f?.r,opts.volume)
 ui.innerHTML=(crest>0?crestPage():!s?title():s.page==='fight'?duel():status()+(s.page==='map'?map():page()))+(crest>0?'':tools()+hint())+layer
 if(s?.first===1&&s.page==='fight'&&!popup)point1()
 if(padActive)point()
 world.update(s?.h??hero,s?.f?.foe??4,place(),s?.page||'title',s?.book||0,opts.shake,s?.f)
}
// 收头之后,片名落在画面上,点一下就过
let crest=0
function crestPage(){return '<button class="crestCard" data-act="onward"><h1>'+tr('<span>单骑</span><span>千里</span>','THE LONG<br>RIDE')+'</h1></button>'}
function msg(label,x=50,y=50,cls=''){
 let d=document.createElement('div');d.className='float '+cls;d.textContent=label;d.style.left=x+'%';d.style.top=y+'%';fx.append(d);d.onanimationend=()=>d.remove()
}
function save(){
 if(!s)return
 let awards=collect(s)
 if(awards.length&&!manual&&!action&&!(s.first<3))msg('◆ '+t(badges[awards[0]]),50,17,'note')
 if(!put(slotKey(slot),['lose','win'].includes(s.page)?'':JSON.stringify(s))&&!noticeAt++){
 msg(tr('浏览器未允许本地存档','Storage unavailable'),50,40,'note')
 }
}
const initialTier=opts.tier
// Warm all twelve local illustrations before their first appearance in a reward.
const sheets=new Map()
function warmSheet(h){
 if(sheets.has(h))return
 sheets.set(h,Array.from({length:12},(_,i)=>{
 const im=new Image();im.src='res/'+(h?'h'+h:'')+'a'+i+'.svg';return im
 }))
}
function startRun(seed,seal=armory){
 let day=daily()
 if(trial===1&&seed==null){hero=day.h;book=day.book}
 warmSheet(hero);s=R.newRun(hero,seed??(trial===1?day.seed:+qs.get('seed')||(Date.now()>>>0)),hard,book,trial)
 if(profile.wins.includes(seal))R.setSeal(s,seal)
 action=null;popup='';fx.replaceChildren()
}
function general(key,i){
 if(key==='study'&&s?.page==='fight')popup='study'
 if(key==='keep'&&popup==='study'&&R.study(s,+i)){popup='';msg(tr('藏至下合','Kept for next turn'),50,39,'note')}
 if(key==='pref'){
 opts[i]=(opts[i]+1)%({volume:5,tier:3,key:3,font:3}[i]||2)
 if(i==='volume'){mute=!opts.volume;put('mute',+mute)}
 put('opts',JSON.stringify(opts))
 }
 if(key==='equip'){
 if(Number(i)===-1||profile.wins.includes(Number(i))){armory=Number(i);put('seal',armory)}
 else msg(tr('先完成卷 ','Clear book ')+(Number(i)+1),50,13,'note')
 }
 if(key==='slot'){slot=Number(i);put('slot',slot);popup=''}
 if(key==='books'){draft=book;popup='books'}
 if(key==='book')draft=Number(i)
 if(key==='select'){book=draft;if(trial===1)trial=0;popup=''}
 if(key==='ledger')stash=Number(i)
 if(key==='shelf')shelf=Number(i)
 if(key==='mode')popup='modes'
 if(key==='order'){
 let j=Number(i)
 trial=[0,0,2,1][j];hard=+(j===1||j===2)
 if(trial===1){const d=daily();hero=d.h;book=d.book}
 popup=''
 }
 if(key==='hero'){hero=Number(i);if(trial===1)trial=0}
 if(['rules','help','deck','new','settings','catalog','slots','marks','credits','seals'].includes(key))popup=key
 if(key==='close')popup=''
 if(key==='skip'){s=null;action=null;crest=0;popup='';fx.replaceChildren();put('met',1);put(slotKey(slot),'')}
 if(key==='onward')crest=0
 wide=key==='allcards'||key==='lang'&&wide
 if(key==='start')startRun()
 if(key==='rematch'&&R.rematch(s)){action=null;popup='';fx.replaceChildren()}
 if(key==='retry'){const again=s.page==='lose',one=s.first;book=s.book;hero=s.h;trial=s.trial;hard=s.mode;const g=s.gift;startRun(s.origin,s.seal??-1);R.inherit(s,g);if(again){if(one===1)s.first=1;R.enter(s,'fight')}}
 if(key==='trim'){retired=[];popup='trim'}
 if(key==='omit'&&popup==='trim'){
 const list=retired.includes(+i)?retired.filter(j=>j!==+i):retired.concat(+i)
 if(R.legacy(s,list))retired=list
 else msg(tr('至少带六招','Keep at least six'),50,44,'note')
 }
 if((key==='next'||key==='carry')&&s.page==='win'&&s.book<11){const g=R.legacy(s,key==='carry'?retired:[]);book=s.book+1;hero=s.h;trial=0;hard=s.mode;startRun();R.inherit(s,g)}
 if(key==='resume'){
 s=saved(slot)
 if(s){hero=s.h;book=s.book;trial=s.trial;hard=s.mode}
 }
 if(key==='home'){popup='';action=null;fx.replaceChildren();if(s){trial=s.trial;hard=s.mode;const pick=trial===1?daily():s;hero=pick.h;book=pick.book};s=null}
 if(!popup&&initialTier!==opts.tier&&!manual){
 try{sessionStorage.rideReturn=s?'1':'0'}catch{}
 location.reload()
 }
}

function fly(el,x){
 if(!el)return
 let b=el.getBoundingClientRect(),d=el.cloneNode(true)
 d.className+=' flying';d.style.cssText='left:'+b.left+'px;top:'+b.top+'px;width:'+b.width+'px;height:'+b.height+'px'
 fx.append(d)
 let a=d.animate([{opacity:1},{transform:'translate('+(innerWidth*(x.a||x.w?.72:.25)-b.x-b.width/2)+'px,'+(-innerHeight*.42)+'px) scale(.28) rotate(18deg)',opacity:0}],{duration:fast?145:290,easing:'ease-in',fill:'forwards'})
 a.onfinish=()=>d.remove()
}
function click(cmd,el){
 if(!cmd||cmd==='none')return
 let [key,index]=cmd.split(':'),i=Number(index)
 if(action&&!popup&&key!=='settings')return
 if(popup&&key!=='close'&&![...ui.lastElementChild.querySelectorAll('button')].some(b=>b.dataset.act===cmd))return
 if(popup&&el&&!ui.lastElementChild.contains(el))return
 if(key==='pivot'&&!popup){
 if(!R.canReset(s))return msg(tr('撤刀后无招可用','No playable form after reset'),50,58,'note')
 let x=R.pivot(s)
 if(!x)return msg(tr('势与步不足','Need tide or a step'),50,58,'note')
 action={...x,guard:true,time:0,impact:.18,length:.43};save();sound('swish');return
 }
 if(key==='play'||key==='end'){
 if(popup||s?.page!=='fight')return
 const oldTide=s.f.tide
 let x=key==='end'?R.end(s):R.play(s,i)
 if(!x)return msg(i===-1?tr('需六势','Need 6 tide'):s.f.hand[i]!=null&&!R.fits(s.f,R.card(s.f.hand[i]))?R.canReset(s)?tr('起势不合 · 可撤刀','Wrong height · Reset'):tr('断势 · 撤刀后无招可用','Locked · Reset will not help'):tr('余步不足','Need more steps'),50,65,'note')
 if(x.t>0)x.t=s.f.tide-oldTide
 if(!x.enemy)s.f.moves=(s.f.moves||0)+1;else delete s.f.moves
 ending()
 x.show=s.first===1&&(x.cut||x.special||x.enemy&&!x.damage&&!!s.hp&&x.scar<1||!s.f.hp)?1:0
 x.dead=!s.hp||!s.f.hp;x.fall=!s.hp?1:!s.f.hp&&!x.claim?2:0
 x.guard=!x.enemy&&!x.special&&!x.a&&!x.w
 document.querySelectorAll('.coach,.finger').forEach(e=>e.remove())
 document.querySelector('.guide')?.classList.remove('guide','now')
 if(!x.enemy){clearAim();fly(el||$('.hand button:nth-child('+(i+1)+')'),x);if(el?.classList.contains('card'))el.remove()}
 if(!x.guard&&$('.intent'))$('.intent').style.opacity='0'
 document.body.classList.toggle('finale',!!(x.special&&x.show))
 action={...x,nextLine:s.f.line,nextIntent:s.f.intent,nextBroken:s.f.broken,time:0,impact:x.special?.51:x.guard?.23:.31,length:x.special?1.16:x.guard?.54:.82}
 if(x.special&&!opts.shake)msg(R.heroes[s.h][2+en],x.show?(innerWidth<innerHeight?50:27):50,x.show?(innerWidth<innerHeight?57:69):23,'signature hero'+s.h+(x.show?' long':''))
 sound(x.special?'charge':'swish');tip.style.display='none';save();return
 }
 general(key,index)
 if(key==='go')R.enter(s,index)
 if(key==='choose'){
 let was=JSON.stringify(s);const opening=s.first===1;R.choose(s,i)
 if(was===JSON.stringify(s))return msg(tr('当前无法选择','Unavailable'),50,45,'note')
 if(s.first===3)delete s.first
 if(opening){s.first=2;s.seed=s.origin=Date.now()>>>0}
 }
 if(key==='go'&&s.first===3)delete s.first
 if(s?.first===2&&s.page==='fight')s.first=3
 if(key==='speed'){fast=1-fast;put('speed',fast)}
 if(key==='lang'){en=1-en;put('en',en)}
 if(key==='sound'){mute=!mute;if(!mute&&!opts.volume){opts.volume=2;put('opts',JSON.stringify(opts))};put('mute',+mute)}
 audio(!mute);sound(key==='go'?'gong':s?.page==='field'&&s.q.id===3&&key==='choose'?['drum','stick','bell'][i]:'tap');save();render()
}
ui.onclick=e=>{let b=e.target.closest('button');if(b)click(b.dataset.act,b)}
let aim
// 头一次淬炼先摆三张:打得最重的、挡得最多的、手里最多的,各写清磨完变多少
let wide=false
function honeable(deck){
 const all=deck.map((id,i)=>i).filter(i=>deck[i]<144),out=[],c=i=>R.card(deck[i])
 const top=v=>{const l=all.filter(i=>!out.some(j=>deck[j]===deck[i]));if(l.length)out.push(l.reduce((a,b)=>v(b)>v(a)?b:a))}
 top(i=>c(i).a);top(i=>c(i).a?0:c(i).b);top(i=>deck.filter(x=>x===deck[i]).length*10+c(i).a-c(i).cost)
 return out
}
function honeCard(id,i){
 const c=R.card(id),d=R.card(id+144),hit=d.a>c.a,g=gist(id+144,en)
 return btn('choose:'+i,'<canvas class="demo" data-id="'+(id+144)+'"></canvas><i class="cost">'+c.cost+'</i><b class="word">'+g.word+'</b><strong>'+t(c.n)+'</strong><p class="hone">'+(hit?tr('伤','Hit'):tr('甲','Guard'))+' '+(hit?c.a:c.b)+' → <b>'+(hit?d.a:d.b)+'</b></p><div class="edge">'+track(c.from,c.to)+'<u>'+line(c.from)+' → '+line(c.to)+'</u></div>','card pick suit'+c.k)
}
const clearAim=()=>document.querySelectorAll('.follow').forEach(el=>el.classList.remove('follow','finishBreak'))
function aimAt(b){
 clearAim()
 const plan=b?.querySelector('.art')?.dataset.plan
 if(!plan||action||popup||s?.first===1)return
 document.querySelectorAll('.hand .card').forEach((el,j)=>{
 if(plan[j]==='+'||plan[j]==='!')el.classList.add('follow')
 if(plan[j]==='!')el.classList.add('finishBreak')
 })
}
ui.onpointermove=e=>{
 if(e.pointerType==='touch')return
 const b=e.target.closest('[data-tip]'),str=b?.dataset.tip
 if(b!==aim){
 aim=b;aimAt(b)
 }
 if(!str||action||s?.first===1){tip.style.display='none';return}
 let r=b.getBoundingClientRect();tip.innerHTML=str.split('|').join('<br>');tip.style.display='block'
 tip.style.left=Math.max(5,Math.min(innerWidth-tip.offsetWidth-6,r.x+r.width/2-tip.offsetWidth/2))+'px'
 tip.style.top=(r.top>tip.offsetHeight+20?r.top-tip.offsetHeight-8:r.bottom+8)+'px'
}
ui.onpointerleave=()=>{tip.style.display='none';aim=null;clearAim()}
function controls(){
 return [...(popup?ui.lastElementChild:ui).querySelectorAll('button')].filter(b=>b.dataset.act!=='none'&&b.offsetWidth&&b.offsetHeight)
}
function highlight(button){
 if(!button)return
 ui.querySelector('.focused')?.classList.remove('focused')
 aimAt(button);button.classList.add('focused');padFocus=button.dataset.act
 button.scrollIntoView({block:'nearest',inline:'nearest'})
}
function point(dir){
 padActive=true
 let list=controls(),target=list.find(b=>b.dataset.act===padFocus)
 if(!target||!dir){
 let first=target||list.find(b=>b.classList.contains('primary')||b.dataset.act?.startsWith('go:')||b.dataset.act?.startsWith('play:'))||list[0]
 highlight(first);return first
 }
 let box=target.getBoundingClientRect(),x=box.x+box.width/2,y=box.y+box.height/2,best,score=Infinity
 let [dx,dy]=({up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]})[dir]
 for(let b of list){
 let r=b.getBoundingClientRect(),u=r.x+r.width/2-x,v=r.y+r.height/2-y
 let dist=u*dx+v*dy,weight=dist+Math.abs(dx*v-dy*u)*2.2
 if(dist>4&&weight<score){best=b;score=weight}
 }
 highlight(best||target)
}
function press(k){
 if(k==='pause'){click(popup?'close':'settings');return}
 if(k==='back'){click(popup?'close':'settings');return}
 if(action&&!popup)return
 if(['up','down','left','right'].includes(k))return point(k)
 if(k==='ok'){let b=point();if(b)click(b.dataset.act,b);return}
 if(popup||s?.page!=='fight')return
 if(k==='end')click('end')
 if(k==='art')click('play:-1',$('.artBtn'))
}
let lastPad=new Set
function gamepad(){
 let pad=navigator.getGamepads?.()?.[0]
 if(!pad){lastPad.clear();return}
 const keys=['ok','back','art','end','','','','','','pause','','','up','down','left','right']
 const held=new Set(keys.filter((k,i)=>k&&pad.buttons[i]?.pressed))
 for(let [i,k] of ['left','right','up','down'].entries())if(pad.axes[i>>1]*(i%2?1:-1)>.59)held.add(k)
 for(let k of held)if(!lastPad.has(k))press(k)
 lastPad=held
}
window.onkeydown=e=>{
 if(e.repeat)return
 if(e.key==='Escape'){e.preventDefault();return press('pause')}
 if(e.key.startsWith('Arrow')){e.preventDefault();return press(e.key.slice(5).toLowerCase())}
 if(e.key==='Enter'&&(opts.key!==2||popup||s?.page!=='fight')){
 if(!padActive&&document.activeElement?.tagName==='BUTTON')return
 e.preventDefault();return press('ok')
 }
 if(popup||s?.page!=='fight')return
 if(e.code==="KeyG"&&opts.key!==1&&$(".readBtn"))return click("study")
 if(e.code==="KeyT")return click("pivot")
 let j=presets[opts.key].indexOf(e.code)
 if(j<0)return
 e.preventDefault()
 if(j<2)return press(j?'art':'end')
 if(j-2<s.f.hand.length)click('play:'+(j-2),$('.hand').children[j-2])
}
window.addEventListener('pointerdown',()=>{padActive=false;padFocus='';ui.querySelector('.focused')?.classList.remove('focused')})

// 第一场的几下放慢:挡开、全挡、收头
function pace(a){
 if(!a.show)return 1
 const d=a.time-a.impact
 return a.special?d>-.42&&d<.34?d>-.06&&d<.12?.13:.42:1:d>-.05&&d<(a.dead?.3:.13)?a.dead?.2:.15:1
}
function tick(){
 clock+=1/60
 if(crest>0){crest-=1/60;if(crest<=0)render()}
 if(!action)return
 let a=action;if(a.hold>0){a.hold--;return}
 a.time+=(fast?2:1)/60*pace(a)
 if(a.time>=a.impact&&!a.struck){
 a.struck=true;if(!a.guard&&!opts.shake)a.hold=fast?2:4;world.strike(a);
 if($('.bars')){
 let h=[s.hp,s.f.hp],m=[s.max,s.f.max]
 document.querySelectorAll('.bar').forEach((b,i)=>{
 b.querySelector('span').textContent=h[i]+' / '+m[i];b.querySelector('i').style.width=h[i]/m[i]*100+'%';b.querySelector('i').style.setProperty('--pred',(!i&&!a.enemy&&s.f.hp>s.f.scar?Math.min(100,100*R.incoming(s)/Math.max(1,h[i])):0)+'%')
 })
 $('.steps b').textContent=s.f.step
 $('.under').textContent=tr('待抽 ','Draw ')+s.f.pile.length+'　/　'+tr('弃牌 ','Discard ')+s.f.bin.length
 $('.right .meter').outerHTML=meter(s.f.step,s.f.cap||3);$('.left .meter').outerHTML=meter(s.f.tide,6)
 $('.tide b').textContent=s.f.tide+'/6';$('.artBtn').classList.toggle('charged',s.f.tide===6)
 }
 sound(a.pivot?'stick':a.guard?'guard':a.special?'gong':'hit');if(a.cut)sound('crack');else if(a.link)sound('link'+a.to)
 if(a.saveCord)msg(tr('挽索　势 −3','Lifeline · −3 tide'),50,35,'break')
 if(a.snap)msg(s.f.cords?tr('一索断！','Rope cut!'):tr('桥断','Bridge falls'),50,35,'loss')
 if(a.stopped)msg(tr('反震　痕 +12','Recoil · 12 scars'),50,35,'break')
 if(a.current)msg(a.current>0?tr('借浪','Surge'):tr('撞火','Burn'),48,43,'note')
 if(a.gate&&!a.claim)msg(tr('过标','Buoy'),50,34,'note')
 if(a.claim)msg(tr('夺令','Captured'),50,34,'note')
 if(a.rage)msg(tr('半血 · 变线再攻','Half HP · Shift'),50,34,'note')
 if(a.capture)msg(line(a.to)+tr('路夺旗',' flag seized'),50,29,'note')
 if(a.ambush)msg(tr('奇袭','Ambush'),50,29,'note')
 if(a.cut&&a.show&&!a.dead)msg(tr('挡开！','Parried!'),50,27,'grand')
 else if(a.cut)msg(tr('破势　卸力 ','Break　−')+a.parry,50,44,'break')
 if(a.risk)msg(tr('反制 +','Counter +')+a.risk,52,38,'loss')
 if(a.damage)msg('−'+a.damage,a.enemy?17:84,41,'loss')
 if(a.enemy&&!a.damage&&a.fall!==2)msg(a.show?tr('全挡住了！','Blocked!'):tr('格挡','Guard'),a.show?50:29,a.show?27:42,a.show?'grand':'')
 if(a.scar)msg('−'+a.scar,70,40,'scar')
 if(a.b)msg(tr('甲 +','Guard +')+a.b,31,46)
 if(a.w)msg(tr('痕 +','Scar +')+a.w,66,51,'scar')
 if(a.t>0)msg(tr('势 +','Tide +')+a.t,23,57)
 }
 if(a.time>a.length+(a.dead?a.show?.5:.88:0)){if(a.dead)fx.replaceChildren();action=null;if(s.named===1&&s.first===1){s.named=2;crest=2.3}render()}
}
function advance(dt){
 if(popup&&s&&dt>0)return
 acc+=dt;while(acc>=1/60-1e-9){tick();acc-=1/60}
 world.draw(clock,action)
 if((s?.page==='reward'||s?.page==='forge')&&!(crest>0))for(const c of document.querySelectorAll('canvas.demo'))demo(c,clock,en)
}
let last=0
function loop(now){gamepad();if(!manual)advance(Math.min(.1,(now-last)*.001));last=now;requestAnimationFrame(loop)}
init(qs).then(w=>{
 world=w
 try{if(sessionStorage.rideReturn==='1')s=saved(slot);sessionStorage.removeItem('rideReturn')}catch{}
 if(!s&&!manual&&!qs.has('title')){
 const old=saved(slot)
 if(old?.first)s=old
 else if(!get('vault')&&!get('met')&&![0,1,2].some(i=>saved(i)))prologue()
 if(s)hero=s.h
 }
 render();advance(0)
 window.game={state:()=>s,busy:()=>!!action,advance,click,info:w.info,clock:()=>clock,...(manual?{load:x=>{fx.replaceChildren();action=null;s=x;popup='';render();advance(0)}}:{})}
 requestAnimationFrame(loop)
}).catch(e=>{console.error(e);ui.innerText=e.stack})
