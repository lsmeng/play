import {PI,cos,sin,clamp,min,max,abs,items,arts,fusions,dist,nearLine} from './core.mjs'
import {rites} from './oaths.mjs'
const full=2*PI,pale='#fff5d7',jade='#92faee',gold='#ffca67',red='#ff5141',dark='#1e131c'
function sprite(){
 let a=document.createElement('canvas');a.width=a.height=112;let q=a.getContext('2d'),g=q.createRadialGradient(56,56,0,56,56,56)
 for(let [f,c] of [[0,'#fff8ad'],[.1,'#ffa535da'],[.35,'#fc5b1c59'],[.68,'#ff490d18'],[1,'#ff3e0400']])g.addColorStop(f,c)
 q.fillStyle=g;q.fillRect(0,0,112,112);return a
}
const halo=sprite()
export function paint(q,v,g,W,H,time,title,settings,scene){
 const t=title?time:g.t,P=v.project,S=H/900,A=min(W/1400,H/810),B=Math.max(A,.68),F=settings.large?1.22:1,L=settings.en?1:0,tr=(a,b)=>L?b:a
 q.clearRect(0,0,W,H)
 function line(c,w,...p){q.beginPath();q.moveTo(...p[0]);for(let i=1;i<p.length;i++)q.lineTo(...p[i]);q.lineWidth=w;q.strokeStyle=c;q.stroke()}
 function fill(c,...p){q.beginPath();q.moveTo(...p[0]);for(let i=1;i<p.length;i++)q.lineTo(...p[i]);q.fillStyle=c;q.fill()}
 function text(s,x,y,size,c=pale,align='center',brush=true){
 q.font=(brush?'':'600 ')+size+'px '+(brush?'Brush,serif':'system-ui,sans-serif');q.textAlign=align;q.fillStyle=c;q.shadowColor='#0c0b1a';q.shadowBlur=0;q.shadowOffsetY=1.5;q.fillText(s,x,y);q.shadowBlur=0;q.shadowOffsetY=0
 }
 function light(x,y,r,a=1){q.globalAlpha=clamp(a,0,1);q.drawImage(halo,x-r,y-r,2*r,2*r);q.globalAlpha=1}
 function ring(p,r,c,w=2,f=1,solid=false){
 let [x,y]=P(p.x,.06,p.z),d=P(p.x+r,.06,p.z)[0]-x
 q.beginPath();q.ellipse(x,y,d,d*.74,0,-PI/2,-PI/2+full*f)
 if(solid){q.fillStyle=solid;q.fill()}
 q.strokeStyle=c;q.lineWidth=w*S;q.stroke()
 }
 q.globalCompositeOperation='lighter'
 for(let a of v.lamps){let [x,y,z]=P(...a);if(z<1&&x>-90&&x<W+90&&y>-90&&y<H+90)light(x,y,(title?65:56)*S,.74+.11*sin(t*3+a[0]))}
 let yaw=title?-.68:Math.atan2(g.dx,g.dz),[x,y]=P(g.x+1.12*(cos(yaw)*1.05+sin(yaw)*.26),1.27,g.z+1.12*(-sin(yaw)*1.05+cos(yaw)*.26))
 light(x,y,(title?170:69)*S,.78)
 q.globalCompositeOperation='source-over'
 for(let i=0;i<(title?170:55);i++){
 let w=W*((i*.618+t*.017+.019*sin(i+t))%1),h=H*((i*.317+t*(.053+.002*(i%17)))%1),a=(title?2.2:1.2)*S*(1+i%4)
 q.fillStyle=i%3?'#ffe7ba96':'#ff938c95'
 q.beginPath();q.ellipse(w,h,a,a*.45,6*sin(t+i),0,full);q.fill()
 }
 if(!title){
 let [X,Y]=P(g.x,0,g.z),U=P(g.x+1,0,g.z)[0]-X
 const danger=settings.cb?'#ffcf18':red
 let task=g.rite
 if(task&&(!task.done||t-task.done<2.8)){
 let label=task.done?tr('愿成 · 疾火十秒','Rite complete • 10s haste'):rites[task.k][L]+'  '+Math.floor(task.count)+'/'+task.need+'   '+Math.ceil(task.left)+'s'
 let size=18*B*F;q.font=size+'px Brush,serif';size*=min(1,W*.75/q.measureText(label).width)
 text(label,W*.5,115*B,size,task.done?gold:jade)
 if(!task.done){
 for(let [j,p] of task.points.entries()){
 let [x,y]=P(p.x,.15,p.z)
 if(task.k===0){
 let b=task.points[(j+1)%3]
 line(p.on&&b.on?gold:'#ffe8b962',2*B,[x,y],P(b.x,.15,b.z))
 ring(p,1.48,p.on?gold:jade,2,1,p.on?'#feac3929':'#61bfa836')
 text(p.on?'◆':'✥',x,y+7*B,26*B,p.on?gold:jade)
 }
 if(task.k===1){ring(p,3.55,jade,3,1,'#4ae8c529');ring(p,3.34,pale,5,task.count/6)}
 if(task.k===2){light(x,y,48*B);text('✦',x,y+7*B,33*B,pale)}
 if(task.k===5)for(let k=0;k<3;k++)ring(p,1.85+3*((t+k/3)%1),jade,2)
 }
 }
 }
 for(let p of g.targets){
 if(W<H&&!p.cd&&p.kind!=='hole'){
 let [u,v]=P(p.x,.6,p.z)
 if(u<0||u>W){
 let s=u<0?-1:1,a=s>0?W-7:7,d=clamp(v,94,H-144)
 fill(p.kind==='gap'?jade:gold,[a,d],[a-12*s,d-8],[a-12*s,d+8])
 }
 }
 if(p.cd){ring(p,.81,'#f8d69ba1',2,clamp(1-p.cd/(g.phase===1?20:13),0,1));continue}
 let [x,y]=P(p.x,1.52,p.z)
 if(p.polarity){
 let f=t%1;ring(p,1.45+3*(p.polarity>0?1-f:f),p.polarity>0?red:jade,2)
 }
 if(p.kind==='hole'&&g.n===4&&t-p.born<1.42){ring(p,p.r,pale,2,(t-p.born)/1.42);continue}
 if(p.kind==='hole'){ring(p,p.r,danger,2,1,'#130e29ad');continue}
 if(p.kind==='gap'&&g.n===1)continue
 if(p.kind==='gap'){ring(p,p.r,jade,3,1,'#64e7ce23');continue}
 light(x,y,U*1.69,.7);ring(p,.94+.1*sin(t*4),gold,2)
 if(p.link)text(tr('断索','Break'),x,y-U*.72,22*B,jade)
 if(p.label)text(p.label,x,y-U*.72,20*B,g.n===2?jade:pale)
 }
 if(g.ferry&&!g.ferry.done){
 const a=g.ferry,tide=a.phase===1,col=tide?jade:gold
 let [x,y]=P(a.x,2.65,a.z)
 let rx=clamp(x,30*B,W-30*B),ry=clamp(y,94*B,H-96*B)
 ring(a,tide?1.8:4.5,col,3,1,tide?'#57f5fc21':'#ffc93415')
 ring(a,tide?1.64:4.33,pale,2,a.left/(tide?25:30))
 if(tide&&!a.step){
 let b={x:-a.x,z:-a.z}
 ring(b,1.75,'#baf3e493',2)
 line('#97fefe82',2,P(a.x,.1,a.z),P(b.x,.1,b.z))
 }
 text((x<rx?'‹ ':x>rx?'› ':'')+(tide?(a.step?'Ⅱ':'Ⅰ'):tr('扇','Fan')),rx,ry,27*B,col)
 }
 for(let p of g.pick){
 let [x,y]=P(p.x,.83+sin(t*4)*.12,p.z)
 let tint=p.risk?gold:jade;ring(p,.68,tint,2);fill(tint,[x-8*B,y],[x,y-16*B],[x+8*B,y],[x,y+16*B])
 line(tint,2,[x,y],[x,y-U]);text(p.risk?tr('引妖 · 速射','Bait / Haste'):tr('灯芯','Heal'),x,y-U,18*B,tint)
 }
 for(let e of g.en){
 let [x,y]=P(e.x,e.boss?2.3:.8,e.z)
 if(!e.boss&&(x<-U*2||x>W+U*2||y<-U*2||y>H+U*2))continue
 if(e.fire){light(x,y,U*.78,.71);fill('#ffca56de',[x-U*.08,y],[x+U*.13,y],[x+U*.2*sin(t*23+e.id),y-U*(.25+.32*abs(sin(t*16+e.id)))])}
 if(e.st){let r=y-U*.41;line(jade,2,[x-3*B,r],[x+3*B,r]);line(pale,1,[x,r-4*B],[x,r+4*B])}
 if(e.wet)line(jade,1.8,[x,y-U*.45],[x+1,y-U*.3])
 if(e.raider)text('◆',x,y-U*.72,13*B,'#ffb4ed')
 if(e.moons)for(let p of e.moons)if(!p.cd){ring(p,1.64,gold,3);let [a,b]=P(p.x,2.2,p.z);text('✦',a,b,19*B,gold)}
 if(e.siege){ring(e,1.36,gold,3);text('▼',x,y-U*1.22,24*B,gold)}
 }
 let [px,py]=P(g.x,3.48,g.z)
 fill('#391311',[px-14*B,py-12*B],[px+14*B,py-12*B],[px,py+5*B])
 fill(g.fury?gold:jade,[px-11*B,py-10*B],[px+11*B,py-10*B],[px,py+3*B])
 if(g.counter)text(tr('破咒 · 风回','Parry • Fan ready'),px,py-40*B,25*B,jade)
 if(g.fury)text(tr('疾火 ','Haste ')+Math.ceil(g.fury),px,py-15*B,17*B,gold)
 for(let i of [-1,1]){
 q.beginPath();q.ellipse(X,Y,1.03*U,.76*U,0,i*1.57+1.57-.84,i*1.57+1.57+.84)
 q.strokeStyle='#073f4e';q.lineWidth=6*S;q.stroke();q.strokeStyle=jade;q.lineWidth=3.6*S;q.stroke()
 }
 if(g.dash)ring(g,1.11,pale,2,clamp(1-g.dash/(2.9-.38*g.bag[6]),0,1))
 if(g.raft){
 let a=g.raft,[x,y]=P(a.x,.25,a.z)
 for(let j=0;j<4;j++){
 let h=t*9+j*PI/2,pts=[]
 for(let i=0;i<16;i++){
 let f=i/16,u=h-3*f,d=U*(.42+f*1.37)
 pts.push([x+cos(u)*d,y+sin(u)*d*.58-f*U*2.2])
 }
 line('#ff66139c',8*B,...pts);line(j%2?'#ffb554':'#fff3bf',2*B,...pts)
 light(...pts[j*3],U*.83,.87)
 }
 }
 for(let e of g.fx){
 let f=1-e.life/e.d,[a,b]=P(e.x,.63,e.z),[c,d]=P(e.X,.7,e.Z),r=e.r*U
 q.globalAlpha=min(1,(1-f)*2)
 if(e.k==='wisp'){
 let x=a+(c-a)*f,y=b+(d-b)*f
 line('#ffd27397',3*B,[a,b],[x,y]);light(x,y,1.2*U);text('✦',x,y,24*B,pale)
 }else if(e.k==='road'||e.k==='arc'||e.k==='shot'){
 let road=e.k==='road',arc=e.k==='arc',pts=[]
 for(let j=0;j<=14;j++){
 let i=j/14*(arc?1:min(1,f*2)),shift=arc&&j&&j!==14?U*.46:0
 pts.push([a+(c-a)*i+shift*sin(j*9+t*67),b+(d-b)*i+shift*sin(j*41+t*72)])
 }
 line(arc?'#50eaff9c':'#ff572e8c',(road?40:10)*S*(1-f),...pts)
 line(arc?'#e0ffff':'#ffe481',(road?8:2)*B,...pts)
 if(road)for(let i=0;i<17;i++){let k=i/17*min(1,f*2);light(a+(c-a)*k,b+(d-b)*k,U*(.5+sin(i*8+t*29)*.31),1-f)}
 if(!arc)light(...pts.at(-1),U*.67,1-f)
 }else if(e.k==='fan'||e.k==='flare'){
 let angle=Math.atan2(e.Z,e.X),fire=e.k==='flare'
 if(fire){
 let w=1-(1-f)**3,h=e.r*.65*w
 let [xx,yy]=P(e.x+h*e.X,.5,e.z+h*e.Z)
 for(let l=0;l<44;l++){
 let z=l/44,d=U*(.4+1.2*z),angle=t*14+l*.5
 let x=xx+cos(angle)*d,y=yy-z*U*3.48+.31*sin(angle)*d
 light(x,y,U*(.76-.33*z),(1-f)*.82)
 fill(l%3===0?'#fff7b3':'#ff712fbc',[x,y],[x+cos(angle+.42)*U*.34,y-U*.38],[x+sin(angle)*U*.17,y+U*.15])
 }
 }
 // Tapered silk ribbons. Both edges follow the same projected curve.
 for(let j=0;j<3;j++){
 let outer=[],inner=[],w=1-(1-f)**3
 for(let l=0;l<=48;l++){
 let u=l/48,k=angle+(u-.5)*2.45+j*.078-.12
 let h=e.r*w*(.94-j*.071+.046*sin(6*k+f*7+j*.31))
 let y=.62+.38*sin(4*k+f*5),d=(.18-j*.032)*sin(PI*u)*(1-f)
 outer.push(P(e.x+(h+d)*cos(k),y,e.z+(h+d)*sin(k)))
 inner.push(P(e.x+(h-d)*cos(k),y,e.z+(h-d)*sin(k)))
 }
 fill(fire?['#ffda85c9','#fa641caa','#f8432177'][j]:'#9af5e3a4',...outer,...inner.reverse())
 line(fire?'#fff1be':'#dbfff9',(1-f)*1.6*B,...outer)
 }
 }else if(e.k==='burst'){light(a,b,U*1.15,.84*(1-f))}
 else if(e.k==='rain'||e.k==='bell'){
 ring(e,e.r*f,jade,4);ring(e,e.r*f*.89,pale,1)
 if(e.k==='rain')for(let i=0;i<86;i++){
 let x=a+sin(i*17)*r,y=b+((i*.619+f*4)%1-.5)*r*1.5
 line('#aae5fe91',1,[x,y],[x-6,y+21*S])
 }
 }else if(e.k==='death'||e.k==='dash'){
 for(let i=0;i<5;i++){
 let k=i*1.257+e.x,x=a+cos(k)*r*f,y=b+sin(k)*r*f-r*sin(f*PI)*.5
 line(i%2?gold:pale,3*B,[x,y],[x+7*B*cos(k),y+7*B*sin(k)])
 }
 }else text((e.k==='heal'?'+':e.k==='hurt'?'−':'')+e.v,a,b-(.62+f)*U,(e.k==='hit'?17:29)*B,e.k==='heal'?jade:e.k==='hurt'?red:pale)
 q.globalAlpha=1
 }
 }
 let vignette=q.createRadialGradient(W/2,H*.49,H*.31,W/2,H*.49,Math.hypot(W,H)*.52)
 vignette.addColorStop(0,'#06051600');vignette.addColorStop(1,g.hit&&g.hp<g.cap*.4?'#c72118aa':'#0d101c8c');q.fillStyle=vignette;q.fillRect(0,0,W,H)
 if(title)return
 let bar=q.createLinearGradient(0,0,0,130*B);bar.addColorStop(0,'#11111bf5');bar.addColorStop(1,'#100b1600')
 q.fillStyle=bar;q.fillRect(0,0,W,130*B)
 let margin=32*B,compact=W<730
 text(scene[L],margin,42*B,32*B,pale,'left')
 let width=min(228*B,W*.27)
 line('#452931',10*B,[margin,64*B],[margin+width,64*B])
 line('#e74735',8*B,[margin,64*B],[margin+width*g.hp/g.cap,64*B])
 text(Math.max(0,g.hp)+' / '+g.cap,margin,86*B,18*B,pale,'left')
 if(g.lv<17){
 let f=clamp((g.t+(g.fuel||0)-(g.lastDraft||0))/(g.next-(g.lastDraft||0)),0,1)
 line('#201c2e',6*B,[margin,99*B],[margin+width,99*B])
 line(gold,4*B,[margin,99*B],[margin+width*f,99*B])
 }
 if(g.awaken&&g.art>=0)text(arts[g.art][L]+' · '+arts[g.art][2+L],W/2,H*.23,22*B,gold)
 let stamp=s=>('0'+Math.floor(s)).slice(-2),boss=g.en.find(e=>e.boss)
 text(stamp(g.t/60)+':'+stamp(g.t%60),W*.5,40*B,33*B,pale,'center',true)
 text(boss?scene[2+L]:tr('破阵 ','Kings ')+g.bosses+' / 3',W*.5,67*B,19*B,boss?gold:pale)
 if(boss){
 const x=W*.5,w=min(W*.31,365*B),y=83*B
 const left=x-w*.5,right=left+w*boss.hp/boss.cap
 line('#211424',15*B,[left,y],[left+w,y])
 line('#c69157',12*B,[left,y],[left+w,y])
 line('#451c2c',10*B,[left,y],[left+w,y])
 line(boss.rage?'#fe6040':'#efac4f',8*B,[left,y],[right,y])
 line('#ffe8ad',1.3*B,[left,y-3*B],[right,y-3*B])
 for(let xx of [left,left+w,left+w*.52]){
 let r=(xx===left||xx===left+w?8:4)*B
 fill(pale,[xx-r,y],[xx,y-r],[xx+r,y],[xx,y+r])
 }
 }
 text(g.kills+tr('  斩',' slain'),W-93*B,40*B,25*B,pale,'right')
 if(g.chain&&g.combo>4&&!compact)text(g.combo+tr(' 连',' chain'),W-93*B,68*B,24*B,gold,'right')
 if(!compact){
 const pairs=fusions.filter(([i,j])=>g.bag[i]>=2&&g.bag[j]>=2).length
 let height=(g.bag.filter(Boolean).length*29+pairs*29+(g.art>=0?33:0)+10)*B
 let wash=q.createLinearGradient(0,0,188*B,0)
 wash.addColorStop(0,'#0c0a19de');wash.addColorStop(.73,'#100c19ac');wash.addColorStop(1,'#13081500')
 q.fillStyle=wash;q.fillRect(0,108*B,188*B,height)
 line('#e4b86a8a',1.4*B,[margin-9*B,112*B],[margin-9*B,102*B+height])
 let y=133*B
 if(g.art>=0){text(arts[g.art][L],margin,y,24*B,gold,'left');y+=33*B}
 for(let [i,n] of g.bag.entries())if(n){text(items[i][L],margin,y,20*B,pale,'left');text('◆'.repeat(n),margin+(L?81:65)*B,y,12*B,gold,'left');y+=29*B}
 for(let [i,j,cn,en] of fusions)if(g.bag[i]>=2&&g.bag[j]>=2){text(tr(cn,en),margin,y,21*B,jade,'left');y+=29*B}
 }
 bar=q.createLinearGradient(0,H-116*B,0,H);bar.addColorStop(0,'#100b1600');bar.addColorStop(1,'#100b16dc')
 q.fillStyle=bar;q.fillRect(0,H-116*B,W,116*B)
 let hint=scene[4+L]
 if(g.n===11&&g.stage){
 let a=g.stage
 line(a.held?gold:'#a4edea82',2,P(g.x,.9,g.z),P(a.body.x,1,a.body.z))
 hint=a.held?tr('回身放电 ','Return to discharge ')+Math.ceil(g.deadline-t)+'s':tr('离魂  ·  取回星火','Spirit • Retrieve the flame')
 }
 if(g.n===10&&g.stage){
 let p=g.targets[0];ring(p,3.2,gold,4,1,'#ff540735')
 hint=tr('炉温 ','Heat ')+Math.ceil(g.m)+'%   '+(g.m>80?tr('快离炉！','Leave the forge!'):hint)
 }
 if(g.n===9&&g.stage){
 let a=g.stage
 if(a.line){
 let path=[P(g.x,.5,g.z)]
 for(let j=1;j<=a.line;j++){let p=g.trail[j*4];if(p)path.push(P(p.x,.68,p.z))}
 line(jade,2,...path);hint=tr('把队尾引入青圈 ','Lead the tail into jade ')+Math.ceil(g.deadline-t)+'s'
 }else hint=tr('接魂  ·  靠近星灯','Touch the star to collect souls')
 hint+='   '+tr('送达 ','Home ')+g.goal
 }
 if(g.n===7&&g.stage){
 let a=g.stage
 hint=(a.high?tr('满潮 ','Flood '):tr('距涨潮 ','Flood in '))+Math.ceil(a.until-(a.high?0:6))+'s   '+hint
 }
 if(g.n===6&&g.stage){
 let a=g.stage;hint=tr('药性 ','Remedy ')+Math.floor(g.m)+'%   '+(a.reverse?'Ⅱ → Ⅰ':'Ⅰ → Ⅱ')+tr(' → 药炉',' → Kiln')
 if(g.focus)ring(g.focus,1.81,jade,3)
 }
 if(g.n===5&&g.stage)hint=tr('警戒 ','Alarm ')+Math.floor(g.stage.alarm)+'%   '+(g.stealth?tr('匿影 · 锁王增伤','Hidden • Stronger strikes'):tr('回青影消除警戒，踏纸扇风惊动守卫','Hide in jade • Dash and fan are loud'))
 if(!compact&&g.n===0&&!boss&&g.t>85&&g.t%300<210){
 let phase=g.phase===0?tr('甲阵 · 油或定身破甲','Armor • Oil or stun'):g.phase===1?(g.t%300<100?tr('横风 · 顺势借力','Crosswind'):tr('飞阵 · 留步避袭','Wing rush')):g.t%300<90?tr('转灯 · 引妖入线','Rotating lamps • Line up foes'):tr('剪阵 · 踏纸破线','Crossfire')
 text(phase,W-32*B,109*B,20*B,gold,'right')
 }
 if(g.n===3)hint+=tr('   城防 ','   Gate ')+Math.ceil(g.m)+'%'
 if(g.n===1&&g.cart){
 let a=g.cart
 let railX=clamp(P(a.wall,0,a.gate)[0],34*B,W-34*B)
 let railY=P(a.wall,0,a.gate)[1]
 text('‹   ›',railX,railY,42*B,jade)
 
 }
 if(!g.n&&g.t<300){
 let a=g.t<9?0:g.t<20?1:g.t<38?2:g.t<55?3:g.t<80?4:g.t<110?5:g.t<145?6:g.t<195?7:g.t<211?8:9
 hint=[tr('移动  ·  提灯自动索敌','Move · Your lantern attacks on its own'),tr('靠近两侧红灯  ·  火路横穿渡口','Touch a red lantern to ignite a lane'),g.bag[1]?tr('穿阵留下油纸  ·  火星遇油爆燃','Dash through the crowd to spread oil'):tr('取得油纸后，穿阵才会铺油','Collect Oil to leave a trail when dashing'),tr('朝火妖扇风  ·  把火传给整群','Fan a burning spirit to spread fire'),tr('捡青色灯芯回命','Collect jade wicks to heal'),tr('雨水缓行  ·  湿妖可导雷','Rain slows • Arc jumps through wet spirits'),tr('两件相配法器各升二阶便融合','Paired relics fuse at rank two'),tr('钟声定身时，穿阵更安全','Slip through when the bell stuns'),tr('避开朱圈  ·  存一次穿阵迎王','Dodge red marks • Save a dash'),tr('逼近妖王七步内，提灯锁王','Stay within seven steps to target the king')][a]
 }
 if(g.ferry&&!boss){
 let a=g.ferry,boat=a.phase===2
 let label=boat?tr('火舟','Skiff'):tr('潮莲','Lotus')
 let action=boat?tr('进金圈扇风  ·  焚尽群妖','Fan inside gold to ignite the horde'):a.step?tr('追第二朵莲  ·  引雷清场','Reach lotus II to call lightning'):tr('依次触双莲  ·  引雷清场','Touch both lotuses in order')
 hint=label+' '+(a.i+1)+'/6    '+(!a.done?action+'  '+Math.ceil(a.left)+'s':(a.done>0?tr('渡成','Clear'):tr('失渡 · 避开三道横浪','Miss • Evade three waves'))+'   '+(a.i<5?tr('下一渡 ','Next '):tr('妖王至 ','King '))+Math.ceil((a.i<5?35:36)-(g.f%9000)%1050/30)+'s')
 }
 if(g.n===0&&boss){
 if(boss.boss===1&&boss.rage)hint=tr('六瓣火莲 · 可留在中心','Six petals • The center is safe')
 if(boss.boss===2)hint=tr('触碰标记的灯 · 断索重创妖王','Touch the marked lantern to break the tether')
 if(boss.boss===3)hint=tr('踏纸撞碎环灯 · 反噬妖王','Dash into orbiting lanterns to shatter them')
 }
 if(g.cart){
 let action=boss?[null,tr('避横冲','Sidestep'),tr('穿门破甲','Gate staggers rider'),tr('走缺口躲马阵','Gap avoids herd')][boss.boss]:g.en.some(e=>e.raider)?tr('拦截粉印劫匪','Stop pink raiders'):g.phase===2?tr('当心逆行车','Avoid oncoming carts'):tr('跟车穿门','Stay close • Pass gates')
 hint=tr('驿车 ','Cart ')+Math.ceil(g.m)+' / 100    '+tr('穿门 ','Gates ')+g.goal+'    '+action
 }
 if(boss?.boss===3){
 let label=boss.open?tr('破甲 ','Exposed ')+Math.ceil(boss.open)+'s':!(g.art>=0)?tr('相配双二阶融合后，用爆燃或引雷破甲','Fuse a pair, then oil blast or arc'):tr('爆燃、传雷、碎玉、回响或引灯破甲','Oil, Arc, Shatter, Resonance or Wisp')
 text(label,W/2,110*B,18*B,boss.open?gold:jade)
 if(!boss.open)ring(boss,2.46,jade,3)
 }
 if(!g.dash&&g.traps.some(p=>p.life<.78&&nearLine(g,p)<p.r+.64))hint=tr('踏纸破咒  ·  立刻回风','Dash now to parry • Refresh fan')
 if(g.mode===1&&g.t%30>21)hint=tr('中线将裂  ·  远离横带','Rift • Leave the center lane')
 let by=H-(settings.touch?96:57*B),sz=23*B*F
 q.font=sz+'px Brush,serif';sz*=min(1,(W-20)/q.measureText(hint).width)
 text(hint,W/2,by,sz,pale)
 if(!settings.touch)text(tr('踏纸 ','Dash ')+(g.dash?g.dash.toFixed(1):settings.keys[4])+'      '+tr('长风 ','Fan ')+(g.fan?g.fan.toFixed(1):settings.keys[5]),W/2,H-21*B,21*B,jade,'center',true)
}
