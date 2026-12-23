import {themes,motifs,thumb} from './borrow.mjs'
import {puzzle,square,fold,folds} from './fold.mjs'
import {portraits} from './cat.mjs'
import {echo,extra,finds,discover} from './echo.mjs'
import * as V from './view.mjs'
import {U,xp,zp} from './models.mjs'
import {K,X,Z,dist,near,sites,blank,pens,ink,send,text,height,layout,cells,melody,graft,paddle} from './garden.mjs'
import {icon} from './icons.mjs'
import * as A from './sound.mjs'
const $=s=>document.querySelector(s),ui=$('main'),tip=$('aside'),toast=$('output'),qs=new URLSearchParams(location.search),read=(key,def)=>JSON.parse(localStorage.getItem('zy.'+key)||'null')??def,write=(key,v)=>localStorage.setItem('zy.'+key,JSON.stringify(v))
let cfg=read('settings',{slot:0,en:false,small:false,low:innerWidth<800,volume:.43,still:false,cb:false,keys:['w','s','a','d','f','p','z']}),slot=()=> 'book'+cfg.slot,book=read(slot(),{pages:{},id:0}),g,L,c=V.cam,page='title',parent='',hist=[],redo=[],pen=0,style=0,flower=1,timer,binding=-1,hover=-1,guide=-1,keys={},t=0,pressed=false,painted,old,drag={},touch={},autoHide=false,paused=false,focus=0,gamepad=false,stay=0
const tr=s=>text(s,cfg.en),button=(id,s,title='',active=false)=>`<button data-do="${id}" class="${active?'active':''}" ${title?'aria-label="'+tr(title)+'"':''}>${typeof s=='number'?icon(s):tr(s)}</button>`,B=button
const names=['晓|Dawn','昼|Day','夜|Night'],seasons=['春|Spring','夏|Summer','秋|Fall','冬|Winter'],weathers=['晴|Clear','雨|Rain','雪|Snow','雾|Mist'],forms=['飞檐|Wing','平远|Low','重檐|Tiered'],trees=['松|Pine','花|Bloom','柳|Willow','蕉|Plantain'],actions=['前|Forward','后|Back','左|Left','右|Right','步|Walk','拍|Photo','撤|Undo']
const copy=a=>structuredClone(a),limit=(x,l,h)=>Math.min(h,Math.max(l,x)),say=(s,d=2600)=>{clearTimeout(timer);toast.textContent=tr(s);toast.style.display='block';timer=setTimeout(()=>toast.style.display='none',d)},stamp=g=>g?.done?.map(x=>x?'◆':'◇').join('')||'◇◇'
function total(){
 return sites.reduce((n,_,i)=>n+(book.pages[i]?.done.filter(Boolean).length??0)+(book.pages[i]?.echo?.filter(Boolean).length??0),0)
}
function save(){
 if(page=='title'||!g||demo)return
 book.discovery??=[]
 g.seen??=[];if(!g.seen.includes(g.season))g.seen.push(g.season)
 discover(g,L).forEach((ok,i)=>{if(ok&&!book.discovery.includes(i)){book.discovery.push(i);say('入谱　'+tr(finds[i][0])+'|Found '+tr(finds[i][0]))}})
 g.camera={...c};book.pages[book.id]=g;write(slot(),book)
}
function options(){
 document.documentElement.lang=cfg.en?'en':'zh';document.title=tr('造园|Garden of Echoes')
 document.body.style.setProperty('--size',cfg.small?'22px':'18px');document.body.classList.toggle('cb',cfg.cb)
 V.resize(cfg.low);A.volume(cfg.volume)
}
function focusOn(i){focus=i;let a=[...ui.querySelectorAll('button')];if(a.length){a.forEach(b=>b.classList.remove('focus'));let b=a[(i%a.length+a.length)%a.length];b.classList.add('focus');b.scrollIntoView({block:'nearest'})}}
function overlay(title,body){return '<section><article>'+B('back',15,'返回|Back')+'<h2>'+tr(title)+'</h2>'+body+'</article></section>'}
let demo=true
function home(){
 autoHide=false;hover=-1;stay=0;
 page='title';demo=true;g=blank(0)
 for(let x of [6,7,8])ink(g,K(x,6),0)
 for(let [x,z] of [[4,9],[9,4],[9,8]])ink(g,K(x,z),1,0)
 ink(g,K(1,5),4,1);ink(g,K(2,8),4,1)
 Object.assign(c,{walk:true,x:-10,z:5,yaw:-.40,pitch:.06,fov:63,zoom:32,tilt:.42});g.time=0;L=V.update(g);draw()
}
function enter(id=book.id,daily=false,folded=false){
 if(!demo)save();stay=0;hover=-1;gamepad=false;let d=new Date(),seed=daily?Number(d.toISOString().slice(0,10).replaceAll('-','')):0
 book.id=folded?'F'+id:daily?'D'+seed:id
 g=book.pages[book.id]??(folded?puzzle(id):blank(daily?seed%sites.length:id,seed));demo=false;page='';hist=[];redo=[];pen=0
 Object.assign(c,{x:0,z:0,yaw:.22,zoom:Math.max(43,46*innerHeight/innerWidth),tilt:.98,walk:false,pitch:0},g.camera||{})
 g.echo??=[false,false];L=V.update(g);save();draw()
}
const winds=['东 →|East →','南 ↓|South ↓','西 ←|West ←','北 ↑|North ↑']
function help(){
 if(g.folded)return g.done[1]?'已复原，随时另开一局|Restored. Reshuffle any time.':folds[g.id]

 guide=-1
 if(g.done[1]&&g.pursue!=null)return echo[g.id][g.pursue*2+1];if(g.dismiss||g.done[1])return '';if(g.id)return sites[g.id][3];if(g.done[0])return '再隔一段水架桥，同一次放鲤穿两桥|Cross a second stretch with a separate bridge'
 let a=g.a
 for(let x of [6,7,8])if(!a[K(x,6)].w){guide=K(x,6);return '水笔连起两池，点亮圈|Water • join the ponds at the bright ring'}
 if(!L.bridges.length){guide=K(4,9);return '选亭，在对岸亮圈落一座|Hall • place one on the opposite bank'}
 return '点鱼放鲤，右拖转景，滚轮推近|Send koi • right drag to orbit, scroll to zoom'
}
function goal(){
 if(g.folded&&g.done[1])return tr("九宫已合|Restored")
 let z=sites[g.id],n=+g.done[0]
 return g.done[1]?(g.pursue!=null?tr(echo[g.id][g.pursue*2]):tr('双愿成　展帖|More wishes')):tr(z[n+1])
}
function clue(){
 let n=g.cats?.length||0
 if(n==3)return tr('三影入册|Three portraits')
 return tr(n?portraits[g.id][n]:'循铃找猫，近处对准后拍照|Follow the bell. Frame the cat up close.')
}
function draw(){
 tip.style.display='none';focus=0;let s='',z=sites[g.id];guide=-1
 if(page=='title'){
 s='<div class=open></div><nav><h1>'+tr('造园|Garden')+'</h1>'+B('play',book.pages[book.id]?'续园|Resume':'入园|Enter')+B('sites','十二景|Gardens')+B('slots','存卷|Saves')+B('settings','设置|Settings')+B('credits','落款|Credits')+'</nav>'
 }else if(page=='sites'){
 s=overlay('十二景|Twelve gardens','<div class=cols>'+sites.map(([name],i)=>B('go'+i,tr(name)+'<br><small>'+stamp(book.pages[i])+(book.pages[i]?.echo?.filter(Boolean).length?' ✦'+book.pages[i].echo.filter(Boolean).length:'')+'</small>')).join('')+'</div><p>'+B('folds','九宫折景|Fold gardens')+B('daily','今日一园|Daily garden')+B('album','印谱|Collection')+'</p>')
 }else if(page=='folds'){
 s=overlay('九宫折景|Fold gardens',tr('只移整片，廊桥随动。达成两愿即复原。和原园分卷保存。|Move entire plots and watch links shift. Fulfil both wishes. Stored separately.')+'<div class=cols>'+sites.map(([name],i)=>B('panel'+i,tr(name)+'<br><small>'+stamp(book.pages['F'+i])+'</small>')).join('')+'</div>')
 }else if(page=='slots'){
 s=overlay('存卷|Saves',[0,1,2].map(i=>{let b=read('book'+i,{pages:{}}),a=b.pages[b.id];return B('slot'+i,'卷 '+(i+1)+'　'+(a?tr(sites[a.id][0])+' '+stamp(a):tr('空|Empty'))+'|Vol '+(i+1)+'　'+(a?tr(sites[a.id][0])+' '+stamp(a):'Empty'),'',cfg.slot==i)}).join('<br>'))
 }else if(page=='settings'){
 s=overlay('设置|Settings','<div class=row>'+tr('音量|Volume')+'<input type=range value='+Math.round(cfg.volume*100)+'></div>'+Object.entries({low:['画质|Quality','细|Fine','简|Low'],small:['字幕|Text','常|Normal','大|Large'],still:['减少晃动|Reduce motion'],cb:['色弱轮廓|Color assist'],en:['语言|Language','中文','English']}).map(([k,[a,b,d]])=>'<div class=row>'+tr(a)+B('set'+k,cfg[k]?d||'开|On':b||'关|Off')+'</div>').join('')+'<p>'+tr('键位，点选后按新键|Select then press a key')+'</p>'+actions.map((a,i)=>B('key'+i,tr(a)+' '+(binding==i?'…':cfg.keys[i].toUpperCase()))).join(''))
 }else if(page=='credits'){
 s=overlay('落款|Credits',tr('造园　江南十二景<br>设计、编程、模型与作曲　Codex<br>三维引擎　Three.js 及其贡献者|Garden of Echoes<br>Design, code, art & music by Codex<br>Engine by Three.js contributors'))
 }else if(page=='pause'){
 s=overlay('小憩|Pause',[['back','继续|Resume'],['sites','换景|Gardens'],['settings','设置|Settings'],...(g?.folded?[]:[['hunt','循铃寻猫|Cat portraits']]),['scroll','借景册|View album'],['help','用笔|Controls'],['album','印谱|Collection'],['title','归卷|Title'],['reset','重造本园|Start over']].map(([k,v])=>B(k,v)).join('<br>'))
 }else if(page=='shuffleConfirm'){
 s=overlay('再折一卷？|Reshuffle?',B('reshuffle','重排九宫，重置本卷两愿|Shuffle and reset these two wishes'))
 }else if(page=='scroll'){
 let pages=book.leaves||{}
 s=overlay('借景册|View album','<em>'+Object.keys(pages).length+' / 12</em>　'+tr('近 → 中 → 远　步行拍下三层景|Near → middle → far. Photograph all three on foot.')+'<div class="cols folio">'+themes.map(([name,...ts],i)=>B('frame'+i,(pages[i]?'<img src="'+pages[i].image+'">':'<span>'+tr(sites[i][0])+'</span>')+tr(name)+'<br><small>'+ts.map(t=>tr(motifs[t])).join(' · ')+'</small>')).join('')+'</div><small>'+tr('点一幅去原园。已有照片则重回机位，保留现状。|Select a garden. Saved lenses revisit the current layout.')+'</small>')
 }else if(page=='reset'){
 s=overlay('重造本园？|Rebuild garden?',B('clear','清除本园布局，保留印记|Clear layout and keep seals'))
 }else if(page=='help'){
 s=overlay('用笔|Controls',tr('拖笔铺画，重复点石叠山，连墙开窗，双亭牵廊。树和亭可再点图标换式。|Drag to paint. Stack rocks into caves. Walls open windows. Halls link. Tap the tree or hall brush again for variants.')+'<p>'+tr('右拖旋转，滚轮缩放，方向键移动。步行时拖看，点地走。双指旋转缩放。|Right drag to orbit, scroll to zoom, arrows to move. In walk mode drag to look and tap to move. Two fingers rotate and zoom.')+'</p>'+tr('手柄 左杆移动，右杆转，肩键切笔，A 用笔，B 撤，Y 入园，X 放，十字键选单，开始暂停。|Pad • sticks move & look, shoulders cycle, A paint, B undo, Y walk, X send, D-pad menus, Start pause.'))
 }else if(page=='sky'){
 s=overlay('天时|Sky',Object.entries({season:seasons,time:names,weather:weathers}).map(([k,v])=>'<p>'+v.map((a,i)=>B(k+i,a,'',g[k]==i)).join('')+'</p>').join(''))
 }else if(page=='wish'){
 s=overlay(z[0],(g.folded?'<p><em>'+tr(folds[g.id])+'</em>　'+tr('点一方移动整片，点逆向可反转。|Select a plot to move it. Reverse inverts the move.')+'</p>':'')+'<p>'+tr(z[3])+'</p>'+[0,1].map(i=>'<p><em>'+(g.done[i]?'◆':'◇')+'</em>　'+tr(z[1+i])+'</p>').join('')+(g.done[1]&&!g.folded?'<h2>'+tr('叠景帖|Variations')+'</h2>'+[0,1].map(i=>'<p>'+B('echo'+i,(g.echo?.[i]?'✦ ':'◇ ')+tr(echo[g.id][2*i]),'',g.pursue==i)+'<small>'+tr(echo[g.id][2*i+1])+'</small></p>').join('')+B('next','下一园|Next garden'):'')+B('back','落笔|Return')+B('help','用笔|Controls'))
  }else if(page=='grafts'){
 let a=sites.slice(0,11).map(([name],i)=>book.pages[i]?.a.some(c=>c.t=='h')?B('copy'+i,name):'').join('')
 s=overlay('移景|Graft',a||tr('先到旧园留一座亭|Leave a hall in another garden first'))
 }else if(page=='ending'){
 s=overlay('归园|Homecoming',tr('初来只一泓水。十二地的月色，如今都落在这扇窗里。|Once there was a pool. Tonight twelve gardens share one moon.')+'<p>'+B('album','展卷|Collection')+B('back','留园|Stay')+'</p>')
 }else if(page=='album'){
 let d=book.discovery||[]
 s=overlay('印谱|Collection','<em>'+total()+' / 48</em>　'+tr('愿与帖　每四印多一款窗花|Wishes & variations. Every four seals add a lattice style.')+'<p>'+Array.from({length:1+Math.floor(total()/4)},(_,i)=>B('lattice'+i,['月','菱','井','轮','竹','扇','弦','星','雪','涟','荷','葵','绮'][i]+'|'+(i+1),'',g.lattice==i)).join('')+'</p><div class=cols>'+sites.map(([name],i)=>B('go'+i,tr(name)+'<br><small>'+stamp(book.pages[i])+'　'+(book.pages[i]?.echo||[0,0]).map(n=>n?'✦':'·').join('')+'　'+(book.pages[i]?.cats?.length||0)+'/3</small>')).join('')+'</div><h2>'+tr('偶得|Discoveries')+'　'+d.length+'/12</h2>'+finds.map(([n,h],i)=>'<p><em>'+(d.includes(i)?'◆':'◇')+'</em> '+tr(n)+'　<small>'+tr(h)+'</small></p>').join(''))
 }else if(!autoHide){
 let hint=help()
 s='<div class=shade></div><header>'+B('sites','<b>'+tr(z[0])+'</b>','换景|Gardens')+B('wish','<small>'+stamp(g)+'　'+goal()+'</small>','心愿|Wishes')+'</header><div class=top>'+B('sky',13,tr(seasons[g.season])+' '+tr(names[g.time])+' '+tr(weathers[g.weather]))+B('walk',11,'游园|Walk',c.walk)+B('photo',12,'拍照|Photo')+B('pause',14,'菜单|Menu')+'</div>'
 let tool=['','','','','wind','view','listen','boat','','','','grafts'][g.id]
 if(tool&&!(g.folded&&g.id==11))s+='<div class=extra>'+B(tool,g.id==4?winds[g.wind]:g.id==5?'取景|View':g.id==6?'试听 '+g.score.join(' ')+' / '+melody(g).join(' ')+'|Listen '+g.score.join(' ')+' / '+melody(g).join(' '):g.id==7?g.boat?'靠岸 '+g.boat.lotus.length+'/3|Land '+g.boat.lotus.length+'/3':'放舟|Row':'移景|Graft')+'</div>'
 if(g.framing){
 hint=''
 s+='<div class="hunt composition">'+B('compose',tr(themes[g.id][0])+'　×')+'<strong></strong></div>'
 }
 if(g.hunt){
 hint=''
 s+='<div class=hunt>'+B('hunt','铃 '+(g.cats?.length||0)+'/3　'+clue()+'　×|Bell '+(g.cats?.length||0)+'/3　'+clue()+'　×')+'<strong></strong></div>'
 }
 if(g.boat)s+='<div class=pad>'+B('paddle3','↑')+'<br>'+B('paddle2','←')+B('paddle1','↓')+B('paddle0','→')+'</div>'
 else if(!c.walk){
 if(hint)s+='<div class=hint>'+B('dismiss','<span>'+tr(hint)+'　×</span>')+'</div>'
 if(g.folded)s+='<footer>'+B('undo',9,'撤笔|Undo')+B('inverse',g.reverse?'逆向|Reverse':'正向|Forward','换向|Reverse',g.reverse)+B('shuffle','另卷|Shuffle')+B('pen8',8,'试放|Send')+'</footer>'
 else s+='<footer>'+B('undo',9,'撤笔|Undo')+pens.map((a,i)=>B('pen'+i,icon(i)+(i==1||i==4?'<sub>'+(i==1?style+1:flower+1)+'</sub>':''),i==1?'亭　'+tr(forms[style])+'|Hall '+tr(forms[style]):i==4?'树　'+tr(trees[flower])+'|Tree '+tr(trees[flower]):i==8?'试放|Send':a,i==pen)).join('')+'</footer>'
 }else s+='<div class=walk>'+(g.folded?'':B('hunt','寻猫|Cat','循铃拍猫|Cat portraits',g.hunt)+(book.id===g.id?B('compose','借景|Frame','近中远|Three planes',g.framing):''))+B('hide','◌','藏起界面|Hide')+B('walk','俯瞰|Build')+'</div><div class=pad>'+B('up','↑')+'<br>'+B('left','←')+B('down','↓')+B('right','→')+'</div>'
 }
 ui.innerHTML=s
 if(gamepad&&page)focusOn(0)
}
function refresh(ch=[]){
 if(g.boat&&!g.a[g.boat.i].w)delete g.boat
 L=V.update(g,ch,!cfg.still);draw();save()
}
function pageTo(a){parent=page;page=a;binding=-1;draw()}
function back(){
 if(autoHide){autoHide=false;draw();return}
 if(page=='title')return
 if(!page){save();pageTo('pause');return}
 page=demo?'title':['settings','help','reset','album','scroll'].includes(page)?'pause':'';binding=-1;draw()
}
function undo(stack=hist,other=redo){
 if(!stack.length||g.boat)return
 other.push(g.a);g.a=stack.pop();refresh();A.fx(2)
}
function change(i){
 if(i<0||painted.has(i)||g.boat)return
 if(g.folded){
 if(painted.size||square(i)<0)return
 painted.add(i);hist.push(old);if(hist.length>80)hist.shift();redo=[]
 fold(g,square(i),g.reverse);A.fx(square(i));refresh([i]);return
 }
 painted.add(i)
 if(ink(g,i,pen,pen==4?flower:pen==1?style:0)){
 if(painted.size==1||hist.at(-1)!==old){hist.push(old);if(hist.length>80)hist.shift();redo=[]}
 A.fx(pen);refresh([i])
 }
}
function begin(i){old=copy(g.a);painted=new Set();change(i)}
function test(shot=false){
 if(g.id==5&&!shot){say('请从巷口拍照|Take a photo from the lane');return}
 if(g.id==7&&!g.boat){cmd('boat');return}
 let r=send(g,L)
 if(g.id==4&&r.one&&!g.feeds.includes(g.wind))g.feeds.push(g.wind)
 if(g.id==6)melody(g).forEach((v,i)=>A.fx(v,i*.43))
 let first=!g.done[0]&&r.one,second=!g.done[1]&&r.two
 if(r.one)g.done[0]=true;if(r.two)g.done[1]=true
 if(r.path.length)V.startTrip(r.path,r.one)
 let bonus=g.folded?[]:extra(g,L,r).map((ok,i)=>ok&&!g.echo[i]&&g.done[1])
 bonus.forEach((ok,i)=>{if(ok)g.echo[i]=true})
 if(first||second||bonus.some(Boolean)){A.fx(8);save();draw();say(bonus.some(Boolean)?'叠景入卷　✦|Variation earned':second?'双愿成景　点左上展帖|Both wishes fulfilled • tap for variations':'一景入卷|Wish fulfilled')
 if(!book.end&&sites.every((_,i)=>book.pages[i]?.done[0])){book.end=true;save();pageTo('ending')}
 }
 else{
 let hints=['让廊桥跨过鲤鱼游线|Cross the koi route with a gallery','泉须流经橙环，不可逆坡|Pass orange on the downhill route','前方一格置石右转|Rock ahead turns right','内湖须与外海隔开|Seal the inner lake','切雨，保留水缸，两股水入缸|Rain, water in cistern and two feeds','墙开窗，树对窗，站在巷口|Line up the wall, tree and camera','先听，再比两组音|Listen and compare both patterns','继续采莲，再到金环|Collect lotus then dock at gold','廊须穿洞，试叠三石|Stack three rocks along the route','入夜，每灯相距三格以内|Night. Leave at most two gaps between lamps.','叠石扩大波圈|Stack rocks to enlarge rings','先移旧亭，再接新亭|Graft before linking']
 A.fx(3);say(r.one?goal():hints[g.id],3000)}

}
function photo(){
 V.frame(t,true)
 let a=document.createElement('a');a.href=V.canvas.toDataURL('image/png');a.download='garden-'+(g.id+1)+'-'+Date.now()+'.png';a.click()
 g.album.push({x:c.x,z:c.z,yaw:c.yaw,walk:c.walk});if(g.album.length>24)g.album.shift()
 A.fx(7);save();say('已取景|Photo taken')
 if(g.framing&&c.walk){
 let n=V.framing().length
 if(n===3){
 book.leaves??={}
 book.leaves[g.id]={camera:{...c},image:thumb(V.canvas)}
 g.framing=false;save();draw();A.fx(8);say('三景入册|View collected')
 }else say('近 → 中 → 远　'+n+'/3|Near → middle → far　'+n+'/3')
 }else if(g.hunt){
 if(V.catCell>=0&&V.catHint().sight){
 g.cats.push({i:V.catCell,season:g.season,time:g.time})
 if(g.cats.length==3)g.hunt=false
 refresh();A.fx(8);say(g.hunt?'猫影入册|Cat portrait saved':'集齐三影|Three portraits complete')
 }else say('步行靠近，镜头对准猫，避开遮挡|Approach on foot. Center the cat with a clear view.')
 }else if(g.id==5){g.shot={...c};test(true);delete g.shot;save()}
}
function cmd(k){
 tip.style.display='none';A.init()
 let n=+k.match(/\d+$/)?.[0]
 if(k.startsWith('panel'))enter(n,false,true)
 else if(k=='inverse'){g.reverse=!g.reverse;draw()}
 else if(k=='shuffle'){pageTo('shuffleConfirm')}
 else if(k=='reshuffle'){g=puzzle(g.id,(g.print||0)+1);hist=[];redo=[];page='';refresh()}
 else if(k.startsWith('frame')){
 enter(n);delete g.boat;g.hunt=false;g.framing=true
 Object.assign(c,book.leaves?.[n]?.camera||{x:0,z:13,pitch:0,yaw:0,fov:64},{walk:true})
 stay=0;V.view();draw();save()
 }
 else if(k=='compose'){
 if(g.id!==book.id)return
 g.hunt=false;g.framing=!g.framing;draw();save()
 }
 else if(k=='hunt'){
 g.framing=false
 if(g.folded)return
 delete g.boat;page='';g.hunt=!g.hunt;g.cats??=[]
 if(g.hunt){
 if(g.cats.length>=3){say('此园已集齐，换一园寻猫|Set complete. Try another garden.');g.hunt=false}
 else{c.walk=true;c.pitch=-.17;stay=0;A.fx(6)}
 }
 refresh()
 }
 else if(k=='next'){enter((g.id+1)%12)}
 else if(k.startsWith('echo')){g.pursue=g.pursue==n?null:n;page='';draw();save()}
 else if(k.startsWith('lattice')){if(demo){say('入园后换窗|Enter to change windows');return}g.lattice=n;page='';refresh()}
 else if(k=='wind'){g.wind=(g.wind+1)%4;refresh()}
 else if(k=='listen'){g.score.forEach((v,i)=>A.fx(v,i*.43))}
 else if(k=='view'){Object.assign(c,{walk:true,x:0,z:6.85,yaw:0,pitch:0,fov:53});stay=0;draw()}
 else if(k=='boat'){
 if(g.boat)delete g.boat
 else{g.hunt=false;let i=sites[7][4][0];if(!g.a[i].w){say('白环需水|Water on white first');return}
 g.framing=false;g.boat={i,trail:[i],lotus:[]};c.walk=false;c.yaw=0}
 draw();save()
 }
 else if(k.startsWith('paddle')){
 if(!paddle(g,n)){A.fx(0);say('浅滩|Shallows',640);return}
 A.fx(g.boat.lotus.length+2);draw();save()
 if(g.boat.i==sites[7][4][1])test()
 }
 else if(k.startsWith('copy')){
 hist.push(copy(g.a));redo=[];graft(g,book.pages[n]);page='';refresh([81])
 }
 else if(k=='back')back()
 else if(k=='play'){enter()}
 else if(k=='title'){save();home()}
 else if(k.startsWith('go'))enter(n)
 else if(k=='daily')enter(0,true)
 else if(k.startsWith('slot')&&k!='slots'){cfg.slot=n;write('settings',cfg);book=read(slot(),{pages:{},id:0});home()}
 else if(k.startsWith('set')&&k!='settings'){let name=k.slice(3);cfg[name]=!cfg[name];toast.style.display='none';write('settings',cfg);options();draw()}
 else if(k.startsWith('key')){binding=n;draw()}
 else if(k=='clear'){let prev=g;g=g.folded?puzzle(g.id,g.print):blank(g.id,g.seed);g.done=prev.done;g.album=prev.album;g.echo=prev.echo;g.seen=prev.seen;g.cats=prev.cats;g.lattice=prev.lattice;hist=[];redo=[];page='';refresh()}
 else if(k=='undo')undo()
 else if(k=='dismiss'){g.dismiss=true;draw();save()}
 else if(k=='hide'){autoHide=true;draw()}
 else if(k=='photo')photo()
 else if(k=='walk'){
 c.walk=!c.walk;stay=0
 if(c.walk){if(Math.abs(c.x)+Math.abs(c.z)<.5){c.z=12;c.x=0}c.pitch=0;say('拖动看景，点地走|Drag to look, tap to walk')}
 V.show(-1);draw()
 }
 else if(k.startsWith('pen')){
 if(n==8){test();return}
 if(pen==n&&n==4)flower=(flower+1)%4
 if(pen==n&&n==1)style=(style+1)%3
 pen=n;draw();say(n==4?trees[flower]:n==1?forms[style]:pens[n],850)
 }
 else if(/^(season|time|weather)/.test(k)){g[k.slice(0,-1)]=n;refresh()}
 else if(!['up','left','down','right'].includes(k))pageTo(k)
}
ui.onclick=e=>{let b=e.target.closest('button');if(b)cmd(b.dataset.do)}
ui.onpointerover=e=>{let b=e.target.closest('button'),s=b?.getAttribute('aria-label');if(!s||e.pointerType=='touch')return
 let r=b.getBoundingClientRect();tip.textContent=s;Object.assign(tip.style,{display:'block',left:limit(r.left-14,8,innerWidth-140)+'px',top:(r.top<70?r.bottom+6:r.top-48)+'px'})}
ui.onpointerout=()=>tip.style.display='none'
ui.oninput=e=>{cfg.volume=e.target.value/100;A.volume(cfg.volume);write('settings',cfg)}
let pads={up:0,down:1,left:2,right:3}
ui.onpointerdown=e=>{let n=pads[e.target.dataset.do];if(n!=null)keys[n]=1}
window.addEventListener('pointerup',()=>{for(let i=0;i<4;i++)keys[i]=0})
let canvas=V.canvas
canvas.oncontextmenu=e=>e.preventDefault()
function zoom(d){if(c.walk)c.fov=limit(c.fov+d*.07,30,92);else c.zoom=limit(c.zoom*Math.exp(d*.001),9,Math.max(64,48*innerHeight/innerWidth))}
canvas.onwheel=e=>{if(!page)zoom(e.deltaY)}
canvas.onpointerdown=e=>{
 A.init();if(page)return
 if(autoHide){autoHide=false;draw();return}
 let {clientX:x,clientY:y,pointerId:id}=e;canvas.setPointerCapture(id)
 touch[id]={x,y};let i=V.pick(x,y)
 drag={x,y,i,ox:x,oy:y,paint:e.button==0&&!e.altKey&&!c.walk&&!g.boat&&!e.shiftKey,pan:e.shiftKey||e.button==1,multi:Object.keys(touch).length>1}
 pressed=true;gamepad=false
 if(drag.paint&&!drag.multi&&e.pointerType!='touch')begin(i)
}
canvas.onpointermove=e=>{
 if(page)return
 let {clientX:x,clientY:y,pointerId:id}=e;hover=V.pick(x,y)
 if(!pressed)return
 let dx=x-drag.x,dy=y-drag.y
 if(drag.multi){
 let o=Object.entries(touch).find(([k])=>k!=id)?.[1]
 if(o&&touch[id]){
 let p=touch[id];zoom((Math.hypot(p.x-o.x,p.y-o.y)-Math.hypot(x-o.x,y-o.y))*3);c.yaw-=(x-p.x)*.005
 }
 }else if(drag.pan)move(-dx*.033,-dy*.033)
 else if(drag.paint){
 if(e.pointerType=='touch'&&Math.hypot(x-drag.ox,y-drag.oy)>9&&!drag.started){begin(drag.i);drag.started=true}
 if(e.pointerType!='touch'||drag.started){
 let j=drag.i
 if(j>=0&&hover>=0)while(j!=hover){j+=X(j)!=X(hover)?Math.sign(X(hover)-X(j)):13*Math.sign(Z(hover)-Z(j));change(j)}
 else change(hover)
 drag.i=hover
 }
 }else{c.yaw-=dx*.006;if(c.walk)c.pitch=limit(c.pitch-dy*.004,-1.32,1.28);else c.tilt=limit(c.tilt+dy*.005,.15,1.54)}
 drag.x=x;drag.y=y;touch[id]={x,y}
}
canvas.onpointerup=canvas.onpointercancel=e=>{
 if(!pressed)return
 delete touch[e.pointerId]
 if(!drag.multi&&!drag.started&&drag.paint&&e.pointerType=='touch')begin(drag.i)
 if(c.walk&&!drag.multi&&Math.hypot(e.clientX-drag.ox,e.clientY-drag.oy)<6&&drag.i>=0)stay=drag.i+1
 if(!Object.keys(touch).length)pressed=false
}
function move(x,z){
 let a=c.yaw,dx=x*Math.cos(a)+z*Math.sin(a),dz=-x*Math.sin(a)+z*Math.cos(a)
 let l=c.walk?16.6:15
 function ok(x,z){let i=K(Math.round(x/U)+6,Math.round(z/U)+6),u=g.a[i]
 return !c.walk||u&&!(u.t=='b'&&(near(i).some(j=>g.a[j].t=='b'&&X(i)==X(j))?Math.abs(x-xp(i))<.27:Math.abs(z-zp(i))<.27)||u.t=='r'&&u.v<2)}
 let nx=limit(c.x+dx,-l,l),nz=limit(c.z+dz,-l,l)
 if(ok(nx,c.z))c.x=nx
 if(ok(c.x,nz))c.z=nz
}
window.onkeydown=e=>{
 A.init();let k=e.key.toLowerCase()
 if(binding>=0){
 if(/^[a-z]$/.test(k)){let prev=cfg.keys.indexOf(k);if(prev>=0)cfg.keys[prev]=cfg.keys[binding];cfg.keys[binding]=k;write('settings',cfg)}
 binding=-1;draw();return
 }
 if(k=='escape'){back();return}
 if(page){if(k=='enter'&&page=='title')cmd('play');return}
 let n=cfg.keys.indexOf(k)
 if(n>=0&&n<4){keys[n]=1;stay=0;return}
 if(g.boat&&k.startsWith('arrow')){cmd('paddle'+['arrowright','arrowdown','arrowleft','arrowup'].indexOf(k));return}
 if(k.startsWith('arrow'))keys[k]=1
 if(e.repeat)return
 if(k=='h'&&n<0){autoHide=!autoHide;draw()}
 if(k==' '){e.preventDefault();test()}
 if(n==4)cmd('walk');if(n==5)photo();if(n==6)undo();if(k=='y'&&n<0)undo(redo,hist)
 if(g.folded&&k=='r'&&n<0)cmd('inverse');if(!g.boat&&(!g.folded||k=='9')&&/^[1-9]$/.test(k))cmd('pen'+(+k-1))
}
window.onkeyup=e=>{let k=e.key.toLowerCase();keys[cfg.keys.indexOf(k)]=0;keys[k]=0}
window.onblur=()=>{keys={};pressed=false;touch={}}
window.onpagehide=()=>{if(!demo){g.camera={...c};save()}}
let oldBtn=[],padI=84,nextMove=0
function pad(dt){
 let p=navigator.getGamepads?.()[0];if(!p)return
 let down=p.buttons.map(b=>b.pressed),tap=i=>down[i]&&!oldBtn[i],axis=i=>Math.abs(p.axes[i])>.2?p.axes[i]:0
 if(down.some(Boolean)||p.axes.some(a=>Math.abs(a)>.25))gamepad=true
 if(tap(9))back()
 else if(page){
 if(tap(12)||tap(14))focusOn(focus-1)
 if(tap(13)||tap(15))focusOn(focus+1)
 if(tap(1))back()
 if(tap(0))(ui.querySelector('.focus')||ui.querySelector('button'))?.click()
 }else{
 if(c.walk)move(axis(0)*dt*4,axis(1)*dt*4)
 else if(t>nextMove&&(axis(0)||axis(1))){
 padI=K(limit(X(padI)+Math.sign(axis(0)),0,12),limit(Z(padI)+Math.sign(axis(1)),0,12));nextMove=t+.17
 }
 c.yaw-=axis(2)*dt*2
 if(c.walk)c.pitch=limit(c.pitch-axis(3)*dt,-1.2,1.2);else c.tilt=limit(c.tilt+axis(3)*dt,.18,1.52)
 zoom((+down[6]-down[7])*dt*640)
 if(g.boat){
 for(let j of [0,1,2,3])if(tap([15,13,14,12][j]))cmd('paddle'+j)
 if(tap(1))cmd('boat')
 oldBtn=down;return
 }
 if(tap(0)&&!c.walk)begin(padI)
 if(tap(8))ui.querySelector('.extra button')?.click();if(tap(10))cmd('pen'+pen);if(tap(11))cmd('hunt')
 if(tap(1))undo();if(tap(2))test();if(tap(3))cmd('walk')
 if(g.folded&&(tap(4)||tap(5)))cmd('inverse');else if(tap(4)||tap(5))cmd('pen'+((pen+(tap(5)?1:7))%8))
 if(tap(12))cmd('sky');if(tap(13))cmd('photo');if(tap(14))cmd('sites');if(tap(15))cmd('wish')
 }
 oldBtn=down
}
let ping=0,guideTime=0,prev=performance.now(),acc=0
function step(now){
 let dt=Math.min(.12,(now-prev)/1000);prev=now;pad(dt)
 paused=page=='pause'||page=='settings';A.music(g,paused)
 if(!paused)acc+=dt
 while(acc>=1/60){
 acc-=1/60;t+=1/60
 if(!page){
 let x=+(keys[3]||keys.arrowright||0)-(keys[2]||keys.arrowleft||0),z=+(keys[1]||keys.arrowdown||0)-(keys[0]||keys.arrowup||0),v=c.walk?.075:.16
 if(x||z)move(x*v,z*v)
 else if(stay){let dx=xp(stay-1)-c.x,dz=zp(stay-1)-c.z,l=Math.hypot(dx,dz);if(l<v)stay=0;else move((dx*Math.cos(c.yaw)-dz*Math.sin(c.yaw))*v/l,(dx*Math.sin(c.yaw)+dz*Math.cos(c.yaw))*v/l)}
 }else if(page=='title'&&!cfg.still)c.yaw=-.4+.108*Math.sin(t*.104)
 }
 V.preview(page||pressed?-1:gamepad?padI:hover,pen);V.guideAt(page?-1:guide);V.show(!page?(gamepad?padI:hover>=0?hover:guide):-1)
 V.frame(t,!!page||autoHide||!!window.cleanCapture)
 if(g.framing&&!page&&t>=guideTime&&!autoHide){
 guideTime=t+.25
 let e=$('.composition strong')
 if(e){
 let n=c.walk?V.framing().length:0
 e.innerHTML=themes[g.id].slice(1).map((v,j)=>'<span class="'+(j<n?'met':'')+'">'+(j<n?'◆ ':'◇ ')+tr(motifs[v])+'</span>').join(' → ')+(c.walk?n==3?' ◎':'':tr('　步行拍摄|　Walk to frame'))
 }
 }
 if(g.hunt&&!page&&t>=guideTime&&!autoHide){
 guideTime=t+.18
 let e=$('.hunt strong')
 if(e){
 if(V.catCell<0)e.textContent=tr('先造出栖处|Build this habitat first')
 else if(!c.walk)e.textContent=tr('猫来了，步行寻铃|Ready. Walk to find it.')
 else{let h=V.catHint()
 e.textContent=h.sight?tr('◎ 拍照|◎ Photo'):h.dir+' '+Math.round(h.range)+' m'
 if(t>=ping){A.fx(h.sight?7:5);ping=t+Math.min(4,.8+h.range*.12)}
 }
 }
 }
 requestAnimationFrame(step)
}
options();home();requestAnimationFrame(step)
if(qs.has('qa'))window.qa={get g(){return g},get L(){return L},V,cmd,get page(){return page},get guide(){return guide},advance(s){t+=s;V.frame(t,!!page||autoHide||!!window.cleanCapture)},get t(){return t}}
