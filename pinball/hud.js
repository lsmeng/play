import {warning,windup} from './duel.js'
import {height} from './layout.js'
import {skyHud,skies} from './sky.js'
import {aim,names,goal,power,need,labels} from './game.js'
let bone='#fff1cc',gold='#eec383',jade='#85ffe1',red='#ff915c'
const brush='Brush,serif',song='"Noto Serif CJK SC",serif',sans='system-ui,sans-serif',type='"Noto Serif CJK SC","Songti SC",Georgia,serif'
const TOUCH=matchMedia('(pointer:coarse)').matches
export function overlay(canvas){
 let shotGuide=0
 let g=canvas.getContext('2d'),tails=[],prev=0,tag='',notice=0,points=[]
 function say(t,x,y,size,col=bone,face=song,w=500){
  g.fillStyle=col;g.font=size+'px '+face;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y,w)
 }
 function bar(x,y,w,h,f,c){
  g.fillStyle='#e4c99254';g.fillRect(x-w/2,y,w,h);g.fillStyle=c;g.fillRect(x-w/2,y,w*Math.max(0,Math.min(1,f)),h)
 }
 function rule(x,y,w=314){
  bar(x,y,w,1,1,'#edd09b8f')
  g.save();g.translate(x,y);g.rotate(.785);g.fillStyle=gold;g.fillRect(-4,-4,8,8);g.restore()
 }
 function events(s){
  for(let [k,x,y,n] of s.events){
   if(k==='precision'||k==='pts'){
    let group=points.findLast(a=>s.t-a[3]<35&&Math.abs(a[0]-x)<103&&Math.abs(a[1]-y)<90)
    if(group){group[2]+=n;group[4]||=k==='precision'}
    else points.push([x,y,n,s.t,k==='precision'])
   }
   if(['wake','tilt','save','drain','break'].includes(k)){tag=k;notice=s.t+270}
  }
 }
 // One line of help with key caps set inline: 'Press [A] to flip'.
 function line(t,x,y,size,col,lit=0){
  let parts=t.split(/(\[[^\]]+\])/).filter(Boolean),gap=size*.3
  const face=a=>a[0]==='['?'600 '+size*.86+'px '+sans:size+'px '+type
  let wide=parts.map(a=>{g.font=face(a);return a[0]==='['?Math.max(size*1.5,g.measureText(a.slice(1,-1)).width+size*.9)+gap*2:g.measureText(a).width})
  let X=x-wide.reduce((a,b)=>a+b,0)/2
  g.textBaseline='middle';g.textAlign='center'
  parts.forEach((a,i)=>{
   if(a[0]==='[')cap(X+wide[i]/2,y,a.slice(1,-1),size*.86,wide[i]-gap*2,lit)
   else{g.font=face(a);g.fillStyle=col;g.fillText(a,X+wide[i]/2,y+size*.04)}
   X+=wide[i]
  })
 }
 function widthOf(t,size){g.font=size+'px '+type;return g.measureText(t.replace(/[[\]]/g,'')).width+(t.split('[').length-1)*size*1.5}
 function cap(x,y,t,size,w,lit=0){
  g.font='600 '+size+'px '+sans;let h=size*1.85;w=Math.max(w||g.measureText(t).width+size*.9,h)
  g.beginPath();g.roundRect(x-w/2,y-h/2+size*.16,w,h,size*.34);g.fillStyle='#5d4427';g.fill()
  g.beginPath();g.roundRect(x-w/2,y-h/2+size*.16*lit,w,h,size*.34);g.fillStyle=lit?'#ffd98c':'#fff1cc';g.fill()
  g.fillStyle='#1b1712';g.font='600 '+size+'px '+sans;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y+size*(.05+.16*lit))
 }
 // What a newcomer needs right now, in one short sentence.
 function coach(s,en,nov,keys){
  const F=(a,b)=>en?b:a,touch=nov.hand==='touch',mouse=nov.hand==='mouse',f=s.first,k='['+keys[5]+']'
  if(!s.balls.length){
   if(f&&!f.t0)return touch?F('点一下屏幕，发球','Tap anywhere to launch'):F('按 ['+keys[2]+'] 或点鼠标，发球','Press ['+keys[2]+'] or click to launch')
   if(f?.auto)return F('送你一颗，接着来','Free ball. Keep going.')
   if(f)return touch?F('点一下，再发一颗','Tap for the next ball'):F('按 ['+keys[2]+']，再发一颗','Press ['+keys[2]+'] for the next ball')
   return F('按住 ['+keys[2]+'] 蓄力，松手发球','Hold ['+keys[2]+'], let go to launch')
  }
  if(nov.want){
   let l=nov.want===1
   if(touch)return l?F('点左边，把球打回去','Tap the left side to flip'):F('点右边，把球打回去','Tap the right side to flip')
   if(mouse)return F('点一下，把球打回去','Click to flip')
   return F('按 ['+keys[l?0:1]+']，把球打回去','Press ['+keys[l?0:1]+'] to flip')
  }
  let n=need(s)-s.progress
  if(f&&!s.stage)return n>2?F('点亮三盏灯，唤醒石狐','Light 3 lanterns to wake the stone fox'):F('再点亮 '+n+' 盏，石狐就醒',n>1?n+' more lanterns to wake the fox':'One more lantern wakes the fox')
  if(s.hunt){
   if(s.magic)return s.strike?F('撞那只狐狸！','Hit the fox!'):F('用挡板打一下球，再撞它','Flip the ball, then hit it again')
   if(s.cooldown)return F('按早了，等红圈','Too early. Wait for the red ring.')
   return warning(s)?F('现在按 '+k+'！','Press '+k+' now!'):F('等圈变红，再按 '+k,'When the ring turns red, press '+k)
  }
  if(s.stage===1){
   if(!s.pulses)return F('按 '+k+' 定住狐火，再打亮的那盏','Press '+k+' to hold the light still, then hit it')
   return F('打亮的那盏，还差 '+n+' 下','Hit the lit lantern, '+n+' to go')
  }
  if(!s.stage)return F('打亮的那盏，还差 '+n+' 下','Hit the lit lantern, '+n+' to go')
  if(!s.strike)return F('先用挡板打一下球','Flip the ball first')
  if(s.magic)return F('狐心露出来了，打它！','Its heart is open. Hit it!')
  let left=Math.ceil(s.cooldown/240)
  return left?F('等 '+left+' 秒，'+k+' 就能再用',k+' is ready in '+left):F('按 '+k+'，逼出狐心','Press '+k+' to bare its heart')
 }
 function novice(s,v,nov,settings,keys,u,wide){
  let {at}=v,w=world.width,h=world.height,en=settings.en,F=(a,b)=>en?b:a,px=w/innerWidth,t=nov.now/1000,f=s.first
  let beat=(1+Math.sin(t*6))/2,fresh=f&&!f.t0
  let ramp=(a,b)=>Math.max(0,Math.min(1,(nov.wake-a)/(b-a))),away=nov.wake<0?0:ramp(0,.3)*(1-ramp(2.5,2.7)),title=nov.wake<0?0:ramp(0,.3)*(1-ramp(2.2,2.48)) // the title is gone before the hint returns
  g.globalAlpha=1-away
  // Caps on the table itself, so the first moves need no reading.
  if(nov.hand!=='touch'&&f&&!nov.idle){
   let size=Math.max(23*u,12*px)
   if(fresh){
    let [x,y]=at(352,800,30);g.font='600 '+size*1.25+'px '+sans;let cw=g.measureText(keys[2]).width+size*1.5;cap(x+cw/2,y+beat*6*u,keys[2],size*1.25,cw,beat>.8?1:0)
    let [X,Y]=at(322,640,40);g.strokeStyle=jade;g.lineWidth=7*u;g.lineCap='round'
    for(let i=0;i<3;i++){g.globalAlpha=(1-away)*(.45+.55*Math.max(0,Math.sin(t*5-i*.9)));let z=Y-i*30*u,q=X-i*5*u;g.beginPath();g.moveTo(q-17*u,z+15*u);g.lineTo(q,z);g.lineTo(q+17*u,z+15*u);g.stroke()}
    g.globalAlpha=1-away
   }else if(!s.stage&&s.balls.length)for(let i of [0,1]){
    let on=nov.want===i+1,[x,y]=at((i?1:-1)*216,922,0)
    g.globalAlpha=(1-away)*(on?1:.55)
    cap(x,y+(on?beat*5*u:0),nov.hand==='mouse'?F(i?'右键':'左键',i?'R click':'L click'):keys[i],on?size*1.35:size,0,on&&beat>.6?1:0)
   }
   g.globalAlpha=1-away
  }
  if(nov.held&&nov.want){
   let i=nov.want-1,b=s.balls[0],[x,y]=at(b.x,b.y,20)
   g.strokeStyle='#ffd98c';g.lineWidth=5*u;g.beginPath();g.arc(x,y,(30+16*beat)*u,0,7);g.stroke()
  }
  let text=nov.idle?'':coach(s,en,nov,keys),need3=need(s)
  if(wide){
   let U=Math.min(w/1640,u),x=w*.132,X=w-x,max=Math.min(x*1.77,412*U)
   if(en){say('JADE',x,h*.2,66*U,bone,'Georgia,serif',max);say('ORRERY',x,h*.2+68*U,66*U,bone,'Georgia,serif',max)}
   else say('山海弹珠',x,h*.225,86*U,bone,brush,max)
   if(!fresh){
    let S=Math.max(1,17*px/(27*U))
    say(String(s.score),x,h*.43,72*U,bone,'Georgia,serif',max)
    say(s.hot&&s.combo>1?F('连击 × ','CHAIN × ')+s.combo:F('得分','SCORE'),x,h*.43+62*U,26*U*Math.min(S,1.5),gold,sans)
    say('● '.repeat(s.left).trim(),x,h*.6,26*U,bone,sans,max);say(F('剩余的球','Balls left'),x,h*.6+42*U,22*U*Math.min(S,1.6),gold,sans)
    for(let i=0;i<need3;i++){
     let q=X+(i-(need3-1)/2)*70*U,y=h*.225,lit=i<s.progress
     g.beginPath();g.moveTo(q,y-(lit?34:20)*U);g.quadraticCurveTo(q+30*U,y+6*U,q,y+22*U);g.quadraticCurveTo(q-30*U,y+6*U,q,y-(lit?34:20)*U)
     if(lit){g.fillStyle='#ff9b3d';g.fill()}g.lineWidth=2.5*U;g.strokeStyle=lit?'#ffe2a0':'#e4c992a0';g.stroke()
    }
    if(s.stage||s.hunt)say(F('第 '+(s.hunt?4:s.stage+1)+' 阵 / 共 4 阵','Round '+(s.hunt?4:s.stage+1)+' of 4'),X,h*.225+66*U,TOUCH?Math.max(28*U,12*px):28*U,gold,song,max)
   }
   if(nov.hand!=='touch')say((keys[6]||'Esc')+'   '+F('菜单','Menu'),X,h*.94,Math.max(20*U,11*px),gold,sans)
   let size=Math.max(34*U*settings.size,15*px),room=w*(innerHeight<520?.4:.62)
   size*=Math.min(1,room/widthOf(text,size));let y=h-size*1.25,half=widthOf(text,size)/2+size*2.4
   if(!text)return g.globalAlpha=1
   let bg=g.createLinearGradient(w/2-half,0,w/2+half,0)
   for(let [q,c] of [[0,'#06151c00'],[.2,'#06151cf2'],[.8,'#06151cf2'],[1,'#06151c00']])bg.addColorStop(q,c)
   g.fillStyle=bg;g.fillRect(w/2-half,y-size*1.05,half*2,size*2.1)
   line(text,w/2,y,size,s.hunt&&warning(s)?'#ffb08a':bone,beat>.8?1:0)
  }else{
   say(fresh?F('山海弹珠','JADE ORRERY'):s.score+'   '+'●'.repeat(s.left),w/2,30*px,(fresh?30:22)*px,bone,fresh&&!en?brush:'Georgia,serif',w*.7)
   let size=20*px*settings.size;size*=Math.min(1,w*.94/widthOf(text,size));line(text,w/2,74*px,size,bone,beat>.8?1:0)
  }
  g.globalAlpha=1
  if(title){
   let q=nov.wake,[x,y]=at(0,20,60),r=h*.75,k=title
   let dark=g.createRadialGradient(x,y,r*.3,x,y,r*1.25);dark.addColorStop(0,'#02080a00');dark.addColorStop(1,'#02080aee')
   g.globalAlpha=k;g.fillStyle=dark;g.fillRect(0,0,w,h)
   if(q>.42){
    let e=q-.42,flash=Math.max(0,1-e*4);if(flash){g.globalAlpha=flash*.55;g.fillStyle='#ffe9b8';g.fillRect(0,0,w,h)}
    g.lineWidth=6*u;for(let j of [0,.18]){let z=e-j;if(z>0&&z<1){g.globalAlpha=(1-z)**2;g.strokeStyle=j?jade:gold;g.beginPath();g.arc(x,y,(120+620*Math.sqrt(z))*u,0,7);g.stroke()}}
    let word=en?['NINE TAILS']:[...'九尾狐'],big=Math.min(en?118*u:190*u,w*(en?.13:.24)),Y=h*(wide?.83:.72)
    word.forEach((c,i)=>{
     let z=Math.max(0,Math.min(1,(e-.12-i*.11)/.2));if(!z)return
     g.globalAlpha=z*k;let S=big*(1.7-.7*(1-(1-z)**3)),X=w/2+(i-(word.length-1)/2)*big*1.12
     g.lineWidth=big*.05;g.strokeStyle='#0b0f10cc';g.font=S+'px '+(en?'Georgia,serif':brush);g.textAlign='center';g.textBaseline='middle';g.strokeText(c,X,Y)
     say(c,X,Y,S,bone,en?'Georgia,serif':brush,w*.92)
    })
    if(e>.6){g.globalAlpha=Math.min(1,(e-.6)*4)*k;let sub=F('三盏狐火，唤醒了它','Three flames, and it wakes'),Z=Math.max(big*.21,15*px);g.font=Z+'px '+song;g.lineWidth=Z*.4;g.strokeStyle='#0b0f10';g.strokeText(sub,w/2,Y+big*.78);say(sub,w/2,Y+big*.78,Z,'#ffd98c',song,w*.9)}
   }
   g.globalAlpha=1
  }
 }
 function draw(s,v,settings,ghost,keys,playing=true,nov=null){
  let {at}=v,w=world.width,h=world.height,ratio=w/h,wide=ratio>=1.26
  // Phones draw the scene below screen resolution. Keep the lettering sharp.
  const fine=settings.quality<=1&&devicePixelRatio>1&&innerWidth*innerHeight<5e5?Math.min(2,devicePixelRatio)*innerWidth/w:1,cw=Math.round(w*fine),ch=Math.round(h*fine)
  if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
  g.setTransform(fine,0,0,fine,0,0)
  g.clearRect(0,0,w,h)
  document.body.classList.toggle("play",playing);if(!playing)return
  if(s.t<prev){tails=[];points=[];notice=0}prev=s.t
  let en=settings.en,S=settings.size,F=(a,b)=>en?b:a,name=names[s.level],k=need(s)
  let prompt=!s.balls.length?F('按住蓄力 · 松开发球','Hold & release'):goal(s,en)
  let shade=g.createLinearGradient(0,0,wide?w:0,wide?0:h)
  for(let [i,c] of [[0,'#030e12ed'],[wide?.155:.1,'#041519ce'],[wide?.316:.22,'#08121300'],[wide?.684:.8,'#08121300'],[wide?.845:.92,'#041419cf'],[1,'#020f12ef']])shade.addColorStop(i,c)
  if(window.capture){g.fillStyle=shade;g.fillRect(0,0,w,h)}
  const u=h/1080*(wide?1:Math.min(1,ratio/.81))
  
  if(settings.color){g.filter='saturate(.7)'}
  let level=s.level,upper=level===7?(1-(s.depth||0))*66:0
  function arrow(x,y,a,d,col){
   g.save();g.translate(x,y);g.rotate(a);g.strokeStyle=col;g.lineWidth=u*3;g.beginPath()
   g.moveTo(0,0);g.lineTo(d,0);g.lineTo(d-13*u,-7*u);g.moveTo(d,0);g.lineTo(d-13*u,7*u);g.stroke();g.restore()
  }
  if(level===5)for(let j of [-1,1])for(let i=0;i<4;i++)arrow(...at(j*183,306+81*i,12),s.magic?-1.57:1.57,32*u,bone)
  if(level===8&&!s.magic&&!s.hunt){
   let [x,y]=at(0,582,110),Y=at(0,828,110)[1]
   let c=s.axe>.65?'#ffcc73':'#ff7046'
   g.beginPath();g.moveTo(x,y-10*u)
   for(let [i,j] of [[1,y],[1,Y-34*u],[0,Y],[-1,Y-34*u],[-1,y]])g.lineTo(x+i*54*u,j)
   g.closePath();g.fillStyle='#a02418a3';g.fill();g.lineWidth=2*u;g.strokeStyle=c;g.stroke()
   for(let j=0;j<3;j++){
    g.beginPath();g.moveTo(x-33*u,y+(12+j*13)*u);g.lineTo(x,y+(24+j*13)*u);g.lineTo(x+33*u,y+(12+j*13)*u);g.stroke()
   }
   say(keys[5],x,Y-47*u,33*u,bone,song,94*u)
  }
  if(s.hunt){
   let a=s.targets[0],ready=warning(s),[x,y]=at(a.x,a.y,30+upper)
   let p=s.magic?s.magic/s.duration:1-s.guard/(windup[level]*240)
   let r=(a.r+11+(s.magic?0:p*70))*u
   g.strokeStyle=s.magic?jade:ready?'#ff4a20':gold;g.lineWidth=(ready?8:4)*u
   g.beginPath();g.arc(x,y,r,-1.571,-1.571+Math.PI*2*(s.magic?p:1));g.stroke()
   if(ready&&!s.cooldown){
    g.fillStyle='#aa2013';g.beginPath();g.arc(x,y-r,22*u,0,7);g.fill()
    say(keys[5],x,y-r,25*u,bone,song,40*u)
   }
  }
  if(s.mods)skyHud(g,s,at,u)
  let guide=aim(s)
  if(guide?.length){
   shotGuide=s.t+65
   guide.forEach(([x,y],i)=>{
    let [X,Y]=at(x,y,18)
    g.fillStyle=i%2?bone:jade;g.beginPath();g.arc(X,Y,u*(3.6-i*.17),0,7);g.fill()
   })
  }
  for(let e of v.hit)if(e.big){
   let d=(s.t-e.t)/130,[x,y]=at(e.x,e.y,64)
   g.globalAlpha=(1-d)**2;g.strokeStyle=e.k==='pulse'?jade:gold;g.lineWidth=4*u
   g.beginPath();g.arc(x,y,(38+190*d)*u,0,7);g.stroke();g.globalAlpha=1
  }
  if(nov&&nov.wake>=0)tails=[]
  s.balls.forEach((b,i)=>{
   let tr=tails[i]??=[]
   if(b.rail){tr.length=0;return}
   let [x,y]=at(b.x,b.y,20+height(s,b.y))
   if(b.ready>=s.t||b.precise>=s.t){
    g.strokeStyle=gold;g.lineWidth=4*u;g.beginPath();g.arc(x,y,23*u,-1.571,6.283*(b.ready>=s.t?(b.ready-s.t)/150:(b.precise-s.t)/360)-1.571);g.stroke()
   }
   if(b.orbit){
    arrow(x,y,b.orbit+1.571,164*u,gold)
    g.strokeStyle=gold;g.lineWidth=4*u;g.beginPath();g.arc(x,y,25*u,-1.571,6.283*(1-b.orbitTime/720)-1.571);g.stroke()
   }
   if(tr.at(-1)?.[2]!==s.t)tr.push([x,y,s.t])
   while(tr.length&&s.t-tr[0][2]>26)tr.shift()
   g.lineCap='round';g.globalCompositeOperation='source-over'
   for(let j=1;j<tr.length;j++){
    g.strokeStyle=j%2?'#ffedbd57':'#ffdd8964';g.lineWidth=(j/tr.length)*12*u
    g.beginPath();g.moveTo(tr[j-1][0],tr[j-1][1]);g.lineTo(tr[j][0],tr[j][1]);g.stroke()
   }
   g.globalCompositeOperation='source-over'
   g.beginPath();g.arc(x,y,18*u,0,7)
   g.strokeStyle='#11181ea8';g.lineWidth=5*u;g.stroke()
   g.strokeStyle='#fff9d8';g.lineWidth=2*u;g.stroke()
  })
  if(!s.balls.length)tails=[]
  if(ghost&&!ghost.end)for(let b of ghost.balls){
   let [x,y]=at(b.x,b.y,18)
   g.strokeStyle='#89eaff';g.lineWidth=3*u;g.beginPath();g.arc(x,y,15*u,0,7);g.stroke()
  }
  g.shadowColor='#000';g.shadowBlur=0
  for(let a of s.targets){
   let [x,y]=at(a.x,a.y,(level===2?91:56)+upper)
   if(a.lit&&(!s.hunt||s.strike)){
    let off=(a.r+20+6*Math.sin(s.t*.04))*u
    g.lineWidth=(settings.color?5:2.3)*u;g.strokeStyle=settings.color?'#fff':jade
    for(let d of [-1,1]){
     g.beginPath();g.moveTo(x+off*d,y-9*u);g.lineTo(x+(off-9*u)*d,y);g.lineTo(x+off*d,y+9*u);g.stroke()
    }
   }
   if(a.label){
    g.fillStyle='#192029';g.beginPath();g.arc(x,y,17*u,0,7);g.fill()
    say(a.label,x,y,24*u,a.lit?jade:gold,'Georgia,serif')
   }
  }
  points=points.filter(a=>s.t-a[3]<150)
  if(nov&&nov.wake>=0)points=[]
  let used=[]
  for(let [x,y,n,t,trick] of points.slice(wide?-4:-1).reverse()){
   let [X,Y]=at(x,y,60);Y-=u*(37+.31*(s.t-t))
   X+=(x>0?1:-1)*64*u
   while(used.some(([a,b])=>Math.abs(a-X)<155*u&&Math.abs(b-Y)<36*u))Y-=38*u
   if(Y<25*u)continue
   used.push([X,Y]);g.globalAlpha=Math.min(1,(150-s.t+t)/90)
   let label=(trick?F('定击 +','Skill +'):'+')+n
   let size=u*(n>=500?32:23);if(TOUCH)size=Math.max(size,12*w/innerWidth)
   g.strokeStyle='#130e09d1';g.lineWidth=4*u;g.font=size+'px '+brush;g.textAlign='center';g.textBaseline='middle';g.strokeText(label,X,Y,175*u)
   say(label,X,Y,size,n>=500?gold:bone,brush,175*u)
  }
  g.globalAlpha=1;g.filter='none'
  if(nov)return novice(s,v,nov,settings,keys,u,wide)
  let sky=s.mods?.map(i=>skies[i][en]).join(' × ')||''
  let ability=s.lock?F('倾斜锁定','Tilt'):s.magic?F('灵力已开','Active'):s.cooldown?(s.cooldown/240).toFixed(1)+' s':F('就绪','Ready')
  let stage=s.hunt?F('决战','Showdown'):[F('初探','Arrival'),F('变阵','Shifting'),F('兽醒','Awakened')][s.stage]
  let msg={wake:stage,tilt:F('倾斜 · 挡板锁定','Tilt · locked'),drain:F('失珠','Drained'),save:F('护珠','Saved'),break:F('破阵','Strike')}[tag]
  let timer=Math.ceil(s.clockLimit-s.clock/240)
  let stat=[s.ward?F('护珠','Ward'):'',ghost?F('影子 ','Ghost ')+ghost.score:'',s.clockLimit?timer+' s':'',s.level===6?F('火势 ','Fire ')+Math.round(s.heat||0)+'%':s.level===8?F('城防 ','Wall ')+s.integrity:''].filter(Boolean).join('   ·   ')
  
  if(wide&&TOUCH&&innerHeight<520){ // 手机横屏:原来那一版按窗口高度缩,只剩 7–8 像素
   const P=w/innerWidth;g.save();g.scale(P,P)
   const W=innerWidth,H=innerHeight,m=Math.min(210,W*.25),x=m/2+18,X=W-x,T=Math.min(1.15,S)
   say(F('卷 '+'一二三四五六七八九十'[s.level]+' / '+labels[s.mode][0],'VOL. '+(s.level+1)+' / '+labels[s.mode][1]),x,22,12,gold,song,m)
   say(name[en],x,56,38,bone,brush,m)
   say(name[2+en],x,88,14,jade,song,m)
   say(String(s.score),x,130,27,bone,'Georgia,serif',m)
   say(s.hot&&s.combo>1?F('连击 × ','CHAIN × ')+s.combo:F('得分','SCORE'),x,153,12.5,gold,sans)
   say(F('存珠 ','Balls ')+'◆ '.repeat(s.left).trim(),x,181,14,gold,song,m)
   if(stat)say(stat,x,206,13.5,jade,sans,m)
   if(notice>s.t)say(msg,x,240,26,red,brush,m)
   if(sky)say(sky,x,H-68,13,gold,brush,m)
   say((s.hunt?4:s.stage+1)+' / 4　'+stage,X-14,22,13.5,gold,song,m-40)
   say(goal(s,en),X,66,16*T,bone,en?song:brush,m)
   say('◆ '.repeat(s.progress)+'◇ '.repeat(k-s.progress),X,92,15,jade,song,m)
   say(keys[5]+'　'+power(s,en),X,126,13.5*T,bone,sans,m)
   bar(X,142,m*.85,4,s.magic?s.magic/(s.duration||960):1-s.cooldown/(s.full||1440),s.magic?gold:jade)
   say(ability,X,159,12.5,jade,sans,m)
   if(s.tilt>.15||s.lock){say(F('推台太快会锁板','Too much nudging locks'),X,190,12.5,gold,sans,m);bar(X,204,m*.85,4,s.tilt/2.55,red)}
   say(!s.balls.length?prompt:s.balls.some(b=>b.ready>=s.t)?F('金环 · 松开再击','Gold ring · release & flip'):shotGuide>s.t?F('虚线预演 · 挥板击球','Preview · flip now'):s.level===0&&s.stage===0?F('长按接球，松开再击','Hold to trap, release, flip'):s.reverse?F('上方接球','Catch at top'):s.hunt?F('定击破两印','Skill shot breaks two'):s.targets.some(a=>a.lit)?F('击打双箭标记','Aim at the chevrons'):F('留意唤灵时机','Watch spirit timing'),X,232,13*T,jade,sans,m)
   if(!s.balls.length)bar(X,250,m*.84,5,s.charge,gold)
   const urgent=s.hunt&&warning(s)||!s.hunt&&level===8&&s.axe>.65,bg=g.createLinearGradient(W/2-130,0,W/2+130,0)
   for(let [f,c] of [[0,'#06151c00'],[.2,'#06151ceb'],[.8,'#06151ceb'],[1,'#06151c00']])bg.addColorStop(f,c)
   g.fillStyle=bg;g.fillRect(W/2-130,H-29,260,25)
   say(prompt,W/2,H-16,15*T,urgent?red:s.hunt?jade:bone,en?song:brush,190)
   g.restore()
  }else if(wide){
   let U=Math.min(w/1640,u),x=w/U*.132,X=w/U-x,Y=h/U-1080,max=Math.min(x*1.77,412)
   g.save();g.scale(U,U)
   say(F('卷  '+'一二三四五六七八九十'[s.level]+'    /    '+labels[s.mode][0],'VOL. '+(s.level+1)+'   /   '+labels[s.mode][1]),x,121,22,gold,song,max)
   rule(x,155,max*.8)
   say(name[en],x,244,88,bone,brush,max)
   say(name[2+en],x,323,31,jade,song,max)
   say(String(s.score).padStart(7,'0'),x,472,64,bone,'Georgia,serif',max)
   say(s.hot&&s.combo>1?F('连击  × ','CHAIN  × ')+s.combo:F('得 分','SCORE'),x,536,27,gold,sans)
   rule(x,590,max*.82)
   say(F('存 珠','BALLS')+'     '+s.left,x,649,25,bone,song)
   say('◆  '.repeat(s.left).trim(),x,700,26,gold,song,max)
   if(stat)say(stat,x,780,32,jade,sans,max)
   if(notice>s.t)say(msg,x,861,52,red,brush,max)
   say(sky||(en?'JADE   ORRERY':'山 海 弹 珠'),x,987+Y,24,gold,brush,max)
   say('0'+(s.hunt?4:s.stage+1)+'     '+stage,X,128,28,gold,song)
   rule(X,172,max*.85)
   say(goal(s,en),X,239,32*S,bone,en?song:brush,max)
   say('◆  '.repeat(s.progress)+'◇  '.repeat(k-s.progress),X,310,32,jade,song,max)
   say(keys[5]+'   '+power(s,en),X,435,25*S,bone,sans,max)
   bar(X,475,max*.85,5,s.magic?s.magic/(s.duration||960):1-s.cooldown/(s.full||1440),s.magic?gold:jade)
   say(ability,X,517,23,jade,sans)
   say(keys[3]+' / '+keys[4]+'   '+F('左右推台','Nudge'),X,615,23*S,bone,sans,max)
   bar(X,650,max*.85,4,s.tilt/2.55,red)
   say(F('过量会锁住挡板','Too much locks flippers'),X,687,19*S,gold,sans,max)
   rule(X,754,max*.82)
   say(keys[0]+' / '+keys[1]+'   '+F('左右挡板','Flippers'),X,819,26*S,bone,sans,max)
   say(!s.balls.length?keys[2]+'  '+prompt:s.balls.some(b=>b.ready>=s.t)?F('金环 · 松开再击','Gold ring · release & flip'):shotGuide>s.t?F('虚线预演 · 挥板击球','Preview · flip now'):s.level===0&&s.stage===0?F('长按接球，松开再击','Hold to trap, release, flip'):s.reverse?F('上方接球','Catch at top'):s.hunt?F('定击破两印','Skill shot breaks two'):s.targets.some(a=>a.lit)?F('击打双箭标记','Aim at the chevrons'):F('留意唤灵时机','Watch spirit timing'),X,889,24*S,jade,sans,max)
   if(!s.balls.length)bar(X,929,max*.84,5,s.charge,gold)
   let mid=w/U*.5,foot=h/U-36,urgent=s.hunt&&warning(s)||!s.hunt&&level===8&&s.axe>.65
   let tone=urgent?red:s.hunt?jade:bone
   let bg=g.createLinearGradient(mid-300,0,mid+300,0)
   for(let [f,c] of [[0,'#06151c00'],[.23,'#06151ceb'],[.77,'#06151ceb'],[1,'#06151c00']])bg.addColorStop(f,c)
   g.fillStyle=bg;g.fillRect(mid-300,foot-24,600,48)
   say(prompt,mid,foot,27*S,tone,en?song:brush,438)
   say((keys[6]||'Esc')+'    '+F('暂停','Pause'),X,985+Y,20,gold,sans)
   g.restore()
  }else{
   let U=Math.min(w/400,h/630)
   g.save();g.scale(U,U);let W=w/U
   say(name[en]+'  '+stage+'    '+s.score+'   ◆ '+s.left,W/2,24,19,bone,song,W*.88)
   say((notice>s.t&&tag==='tilt'?msg:prompt)+'   '+s.progress+'/'+k,W/2,52,17*S,jade,sans,W*.94)
   say(power(s,en)+'  '+ability+'   '+stat,W/2,78,15,bone,sans,W*.96)
   bar(W/2,96,234,4,!s.balls.length?s.charge:s.tilt/2.55,red)
   g.restore()
  }
  g.shadowBlur=0
 }
 return {draw,events}
}
