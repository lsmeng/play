import {routes} from './physics-m26.mjs'
import {story,mission,objective,chapters,span,count,days,tokens,awards} from './tour-m26.mjs'
const pad=n=>String(n).padStart(2,'0')
export function panel(ui,page,o,stats,read,task){
 const l=+o.en,L=(a,b)=>l?b:a,btn=(id,name,active=false)=>'<button data-id="'+id+'" class="'+(active?'on':'')+'">'+name+'</button>'
 const pair=(name,ch)=>'<div class="line"><span>'+name+'</span><div class="pair">'+ch+'</div></div>'
 const back=btn('menu','‹　'+L('返回峰顶','Summit')),go=(key,title)=>'<button data-id="'+key+'" class="go">'+title+'<i><kbd>ENTER　</kbd>❯❯</i></button>'
 let earned=awards.filter(a=>(stats[a[2]]||0)>=a[3]).length,n=stats.steps||0
 let html='',title='',kicker='RIDGELINE　　/　　'+L('档案','FILE')+' 0'+o.slot+'　　'+n+' / '+(n<story?story:count)
 if(page==='journey'){
  let t=mission(Math.min(n,count-1)),i=t.i
  title=n<story?L('雪线远征','Expedition'):L('归队档案','Archive')
  let done=n>=count,ending=n===story||done
  html='<div class="ribbon">'+routes.map((v,j)=>'<span class="'+(j<i||done?'cleared':j===i?'here':'')+'">'+pad(j+1)+'</span>').join('')+'</div>'
  let subtitle=ending?L('信标已归队','Signal received'):pad(i+1)+'　'+routes[i][l]+'　 /　'+days[t.stage][l]+'　'+(t.part+1)+' / 6'
  let plot=ending?L('最后一束极光从山口熄灭时，山下亮起了十二盏灯。你带回的测绘记录，连成了整条救援线。','As the last aurora fades, twelve lights glow in the valley. The survey logs now mark a complete rescue route.'):chapters[i][l]
  let save=read('resume')
  if(n===story)subtitle+=' · '+routes[i][l]+' / '+days[t.stage][l]+' 1 / 6'
  if(n===story)plot+=L('\n已开放 432 段可选路线。','\n432 optional archive legs unlocked.')
  if(!ending&& !t.race && [0,5,10,11].includes(i))plot=objective(t,o.en)
  if(!ending){
   let text=({8:['提前约三十米制动，贴地滑过黄色双柱时把速度降到 60 km/h 以下。','Brake 30 m out. Stay grounded below 60 km/h through gold posts.'],9:['找金色测绘标。接近箭头所指位置，经过时保持高度低于十四米。','Follow the marker and scan between gold posts below 14 m.'],10:['在冰阶起跳。离地超过 0.25 米的时间都会累加，空翻随意。','Jump from each step. Time above 0.25 m adds up, flips optional.'],11:['下键拉升到十二米以上。看着高度表，别被下沉气流压住。','Hold down to climb to at least 12 m. Counter downdrafts.'],12:['护送易碎记录仪。轻点制动，在 70 到 100 km/h 区间累计时间。','Carry the recorder. Feather the brake to stay between 70 and 100 km/h.'],13:['过金色分道加任务进度。蓝道也能提速，不能计入金道次数。','Choose gold lanes for progress. Blue lanes only give speed.']})[t.type]
   if(text)plot=text[l]
  }
  html+='<h2>'+subtitle+'</h2><p>'+plot+'</p>'
  if(!done){
   html+=pair(L('装备','Gear'),t.fly?L('翼装','Wingsuit'):L('滑雪','Ski'))+pair(L('任务','Objective'),objective(t,o.en))+pair(L('路况','Conditions'),(t.m.len/1000).toFixed(2)+' km　'+[L('晨','Dawn'),L('昼','Day'),L('夜','Night')][t.time]+(t.storm?L(' · 风雪',' · Snow'):''))
   html+=go('depart',save&&save.n===n?L('续滑至终点','Resume')+'　'+Math.floor(save.p.d)+' m':n>=story?L('开放挑战','Archive run'):n?L('继续远征','Continue'):L('领取信标','Take beacon'))
   if(save&&save.n===n)html+=btn('begin',L('本段从头开始','Restart leg'))
  }else html+=go('credits',L('制作名单','Credits'))
  html+='<div class="actions">'+btn('journal',L('成就与收藏','Awards'))+btn('daily',L('今日挑战','Daily run'))+'</div>'
 }else if(page==='journal'){
  title=L('雪线手册','Logbook')
  html='<p>'+L('下降','Descents')+' '+(stats.wins||0)+'　 /　 '+Math.floor(stats.km||0)+' km　 /　 '+L('成就','Awards')+' '+earned+' / '+awards.length+'</p>'
  html+='<div class="stamps">'+routes.map((r,i)=>'<div><b>'+r[l]+'</b> '+tokens.map((s,j)=>'<span class="'+(n>=(j?story+i*36+j*6:(i+1)*6)?'gold':'')+'">'+s[l].slice(0,1)+'</span>').join('')+'</div>').join('')+'</div>'
  let labels={wins:L('完赛','Finishes'),flight:L('飞行','Flights'),ski:L('滑雪','Ski runs'),perfect:L('全门','Clean runs'),flip:L('空翻','Flips'),gates:L('穿门','Gates'),skim:L('贴地秒','Low s'),km:'km',speed:'km/h',chain:L('连门','Chain'),free:L('自由','Free'),night:L('月夜','Night'),snow:L('风雪','Snow'),pb:L('纪录','Bests'),steps:L('远征','Legs')}
  html+='<div class="badges">'+awards.map(a=>'<div class="'+((stats[a[2]]||0)>=a[3]?'gold':'')+'">'+a[l]+'<small>'+labels[a[2]]+'　'+Math.min(a[3],Math.floor(stats[a[2]]||0))+' / '+a[3]+'</small></div>').join('')+'</div>'
 }else if(page==='settings'){
  title=L('设置','Settings')
  let cycle=(id,name,v)=>pair(name,btn(id,v+'　↻',true))
  html+=pair(L('存档','File'),[1,2,3].map(s=>btn('slot'+s,'0'+s+' · '+(read('stats',s)?.steps||0),o.slot===s)).join(''))
  html+=cycle('quality',L('画质','Quality'),[L('自动','Auto'),L('精细','Fine'),L('节能','Eco')][o.quality])
  html+=cycle('volume',L('音量','Volume'),(o.mute?0:o.volume*25)+' %')
  html+=cycle('captions',L('字幕字号','Captions'),['100 %','125 %','150 %'][o.captions])
  let value=x=>x?L('开','On'):L('关','Off')
  html+=cycle('contrast',L('色弱辅助','Color assist'),value(o.contrast))
  html+=cycle('steady',L('减少晃动','Steady view'),value(o.steady))
  html+=cycle('expert',L('单场难度','Single run'),o.expert?L('专家','Expert'):L('普通','Normal'))
  html+=cycle('pads',L('屏幕按键','Touch buttons'),value(o.pads))
  html+=cycle('language',L('语言','Language'),L('中文','English'))
  html+=pair(o.ui?.touch?L('关于','About'):L('键位','Keys'),(o.ui?.touch?'':btn('keys',L('更改','Remap ›')))+btn('credits',L('制作名单','Credits ›')))
 }else if(page==='keys'){
  title=L('键位','Controls')
  html+=Object.entries(o.bind).map(([k,v],j)=>pair((l?['Turn left','Turn right','Tuck / dive','Brake / lift','Jump','Flip']:['左转','右转','加速 / 俯冲','减速 / 拉起','起跳','空翻'])[j],btn('bind'+k,o.pending===k?L('按键…','Press key…'):v,true))).join('')
  html+='<p>'+L('字母键或空格，保留 C G H R。手柄左摇杆或方向键转向，RT / LT 控速，A 跳、X 翻、Y 重试、Start 暂停，B 返回。','Letters or Space, except C G H R. Pad stick / D-pad steers, RT / LT for speed, A jump, X flip, Y retry, Start pause, B back.')+'</p>'+btn('default',L('恢复键位','Reset keys'))
 }else if(page==='credits'){
  title=L('制作名单','Credits')
  html='<p>'+L('雪线之上　 /　 虚构山地下降\n策划、美术、物理、声音与程序　 Codex\n地形与装备　 程序化建模\n原声　 十二组峰顶变奏\n三维引擎　 Three.js 贡献者\n中文字体　 得意黑\n数字字体　 League Gothic\n开源许可与来源见随附的 SOURCES.md','Above the Snow　 /　 Fictional alpine descent\nDesign, art, physics, audio & code　 Codex\nTerrain and gear　 Procedural modeling\nScore　 Twelve summit variations\n3D engine　 Three.js contributors\nType　 Smiley Sans & League Gothic\nSee SOURCES.md for licenses.')+'</p>'
 }else return false
 ui.innerHTML='<div class="sheet book"><div class="panel"><b>'+kicker+'</b><h1>'+title+'</h1>'+html+'<div class="actions">'+back+(page==='journey'?btn('settings',L('存档','Files')):btn('journey',L('远征','Expedition')))+'</div></div></div>'
 return true
}
