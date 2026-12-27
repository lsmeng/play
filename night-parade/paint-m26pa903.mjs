import {PI,cos,sin,clamp,min,max,abs,items,arts,fusions,foes,odds,dist,nearLine,plan,local} from './core-m26.mjs'
import {rites} from './oaths-m26.mjs'
import {quests,K as TUNE} from './quest-m26.mjs'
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
 size=max(size*(L?.9:1),11.5);q.font=face(size,brush);q.textAlign=align;q.fillStyle=c;q.shadowColor='#0c0b1a';q.shadowBlur=0;q.shadowOffsetY=1.5;q.fillText(s,x,y);q.shadowBlur=0;q.shadowOffsetY=0
 }
 function face(size,brush=true){return L?'600 '+size+'px Georgia,"Noto Serif","DejaVu Serif",serif':brush?size+'px Brush,serif':'600 '+size+'px system-ui,sans-serif'}
 // Break a long line in two rather than shrink it below reading size.
 function lines(str,x,y,size,c,room){
 q.font=face(size);let w=q.measureText(str).width
 if(w<=room){text(str,x,y,size,c);return}
 const small=max(size*room/w,size*.8,12);q.font=face(small)
 if(q.measureText(str).width<=room){text(str,x,y,small,c);return}
 let words=L?str.split(' '):[...str],a='',b=''
 const half=str.length/2;for(const k of words){if(a.length<half)a+=k+(L?' ':'');else b+=k+(L?' ':'')}
 text(a.trim(),x,y-small*1.25,small,c);text(b.trim(),x,y,small,c)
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
 lines(label,W*.5,(W<730?142:118)*B,20*B*F,task.done?gold:jade,W*.8)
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
 if(p.cd){ring(p,.81,'#f8d69ba1',2,clamp(1-p.cd/(g.phase===1?20:plan(g).brisk?10:13),0,1));continue}
 let [x,y]=P(p.x,1.52,p.z)
 if(p.polarity){
 let f=t%1;ring(p,1.45+3*(p.polarity>0?1-f:f),p.polarity>0?red:jade,2)
 }
 if(p.kind==='hole'&&g.n===4&&t-p.born<1.42){ring(p,p.r,pale,2,(t-p.born)/1.42);continue}
 // Night three: the echo is a red pool and the true mirror a jade one, so neither reads as a pit.
 if(p.kind==='hole'&&g.v===4&&g.n===2){ring(p,p.r,danger,4,1,settings.cb?'#7a5a0088':'#9c1626a0');ring(p,p.r*.55,danger,2);continue}
 if(p.kind==='hole'){ring(p,p.r,danger,2,1,'#130e29ad');continue}
 if(g.v===4&&g.n===2){ring(p,2.1+.2*sin(t*4),jade,4,1,'#3fe0c03d');ring(p,2.1+2.6*(1-t%1),jade,2)}
 if(p.kind==='gap'&&g.n===1)continue
 if(p.kind==='gap'){ring(p,p.r,jade,3,1,'#64e7ce23');continue}
 light(x,y,U*1.69,.7);ring(p,.94+.1*sin(t*4),gold,2)
 if(p.link)text(tr('断索','Break'),x,y-U*.72,22*B,jade)
 if(p.label)text(p.label,x,y-U*.72,20*B,g.n===2?jade:pale)
 }
 if(g.v===4&&g.n===1&&g.cart?.rival&&abs(g.cart.rival.x)<15){const [x,y]=P(g.cart.rival.x,2.7,g.cart.rival.z);text(tr('逆行车','Oncoming'),x,y,22*B,'#ff8d78')}
 if(g.v===4&&g.n===4&&g.stage?.spot&&!g.won){const a=g.stage,left=a.back-g.t;if(left>0&&left<30){const [x,y]=P(a.spot.x,.2,a.spot.z);ring(a.spot,2.2,'#2f9dff',6,1,'#1c4c7a94');ring(a.spot,1.75,'#e4f6ff',5,1-left/30);ring(a.spot,1.2+1.4*(t%1),'#2f9dff',3);const low=y>345*B,rx=clamp(x,(low?96:300)*B,W-96*B),ry=clamp(y+7*B,130*B,H-150*B);text((x<rx?'‹ ':'')+tr('雪伞姬 ','Frost Veil ')+Math.ceil(left)+(x>rx?' ›':''),rx,ry,27*B,pale)}}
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
 line(tint,2,[x,y],[x,y-U]);text(p.risk?tr('引妖 · 速射','Rapid fire'):tr('灯芯','Heal'),x,y-U,18*B,tint)
 }
 for(let e of g.en){
 let [x,y]=P(e.x,e.boss?2.3:.8,e.z)
 if(e.odd==='bomb'&&e.fuse!=null){const f=1-e.fuse/1.25;ring(e,3.7,danger,2);ring(e,3.7*clamp(f,.05,1),pale,2,1,settings.cb?'#ffcf1826':'#ff402030')}
 if(e.odd==='door'&&e.door&&!g.dash&&dist(e,g)<4.5&&((g.bashed||0)<6||e.armor)){const [a,b]=P(e.x,2.9,e.z);text(tr('冲','Dash'),a,b,24*B,jade)}
 if(e.odd==='gong'){const [a,b]=P(e.x,2.9,e.z);if(a>0&&a<W&&b>0){fill('#1a0b10',[a-13*B,b-22*B],[a+13*B,b-22*B],[a,b]);fill(gold,[a-10*B,b-20*B],[a+10*B,b-20*B],[a,b-4*B])}}
 if(e.odd==='drake'&&e.seg!=null&&!e.guard){ring(e,1.15+.1*sin(t*9),gold,4);light(x,y,U*1.5,.8);fill(gold,[x-12*B,y-U*1.3-18*B],[x+12*B,y-U*1.3-18*B],[x,y-U*1.3])}
 if(e.odd&&e.odd!=='door'||e.guard){if(e.lamp)light(x,y,U*1.6,.9);continue}
 if(e.gold){
 const ex=clamp(x,26*B,W-26*B),ey=clamp(y,110*B,H-120*B),off=ex!==x||ey!==y
 if(!off){light(ex,ey,U*1.9,.75);ring(e,1.15+.12*sin(t*9),gold,4)}
 if(!off)fill(gold,[ex-13*B,ey-U*1.5-20*B],[ex+13*B,ey-U*1.5-20*B],[ex,ey-U*1.5-3*B]);if(!off)text(Math.ceil(e.gold),ex,ey-U*1.5-26*B,20*B,gold)
 }
 if(e.mini){
 const w=U*1.5,top=y-U*2.5
 line('#211424',9*B,[x-w,top],[x+w,top]);line('#ff8a4a',6*B,[x-w,top],[x-w+2*w*max(0,e.hp/e.cap),top])
 }
 if(!e.boss&&(x<-U*2||x>W+U*2||y<-U*2||y>H+U*2))continue
 if(e.fire){
 const h=U*(.75+.45*abs(sin(t*13+e.id))),k=U*.22*sin(t*19+e.id*2)
 light(x,y-U*.1,U*1.05,.62)
 fill('#ff6a1fd0',[x-U*.3,y+U*.1],[x+U*.3,y+U*.1],[x+k,y-h]);fill('#ffe28aee',[x-U*.15,y+U*.08],[x+U*.16,y+U*.08],[x+k*.8,y-h*.62])
 }
 if(e.st){let r=y-U*.41;line(jade,2,[x-3*B,r],[x+3*B,r]);line(pale,1,[x,r-4*B],[x,r+4*B])}
 if(e.wet)line(jade,1.8,[x,y-U*.45],[x+1,y-U*.3])
 if(e.raider)text('◆',x,y-U*.72,13*B,'#ffb4ed')
 if(e.moons)for(let p of e.moons)if(!p.cd){ring(p,1.64,gold,3);let [a,b]=P(p.x,2.2,p.z);text('✦',a,b,19*B,gold)}
 if(e.bare>0){const f=e.bare/14;ring(e,2.4,'#ff8f6a',4,f);text(tr('伞破','Open'),x,y-U*1.9,24*B,'#ffb08a')}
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
 }else if(e.k==='shot'){
 // A comet, not a beam: a fat burning head with a tapering tail, then a splash where it lands.
 const go=min(1,f*1.7),x=a+(c-a)*go,y=b+(d-b)*go,l=Math.hypot(c-a,d-b)||1,nx=-(d-b)/l,ny=(c-a)/l,back=max(0,go-.62),X=a+(c-a)*back,Y=b+(d-b)*back,land=max(0,f*1.7-1)/.7
 q.globalAlpha=1-land
 for(const [w,col] of [[.3,'#ff571fb0'],[.19,'#ffa030e0'],[.09,'#fff3b8']]){const r=U*w;fill(col,[X,Y],[x+nx*r,y+ny*r],[x-nx*r,y-ny*r]);q.beginPath();q.arc(x,y,r,0,full);q.fill()}
 light(x,y,U*(1.35+land*.9),1-land*.8)
 if(land){q.globalAlpha=1-land;q.beginPath();q.ellipse(c,d,U*(.3+.8*land),U*(.22+.58*land),0,0,full);q.strokeStyle='#ffb14a';q.lineWidth=4*B*(1-land);q.stroke()}
 }else if(e.k==='road'||e.k==='arc'){
 let road=e.k==='road',arc=e.k==='arc',pts=[]
 for(let j=0;j<=14;j++){
 let i=j/14*(arc?1:min(1,f*2)),shift=arc&&j&&j!==14?U*.46:0
 pts.push([a+(c-a)*i+shift*sin(j*9+t*67),b+(d-b)*i+shift*sin(j*41+t*72)])
 }
 line(arc?'#50eaff9c':'#ff572e8c',(road?52:20)*S*(1-f),...pts)
 line(arc?'#e0ffff':'#ffe481',(road?10:4.5)*B*(road?1:1-f*.6),...pts)
 if(road)for(let i=0;i<17;i++){let k=i/17*min(1,f*2);light(a+(c-a)*k,b+(d-b)*k,U*(.5+sin(i*8+t*29)*.31),1-f)}
 if(road)light(...pts.at(-1),U*.8,1-f*.8)
 }else if(e.k==='fan'||e.k==='flare'){
 // A burning fan replaces the plain gust instead of lying on top of it.
 if(e.k==='fan'&&e.r>4&&g.fx.some(o=>o.k==='flare'&&o.r>4)){q.globalAlpha=1;continue}
 let angle=Math.atan2(e.Z,e.X),fire=e.k==='flare'
 // The painted wedge is the wedge that hits: 72 degrees either side, full reach.
 // It is a wave: clear around the player, thickest at the front, so nobody loses sight of the hat.
 if(e.r>4){
 const grow=1-(1-min(1,f*2))**2.4,R=max(2.2,e.r*grow),r0=min(R-.3,1.7+R*.28),front=[],back=[],step=30
 for(let l=0;l<=step;l++){
 const u=l/step,w=angle+(u-.5)*2.5,h=R*(1+.05*sin(l*2.3+t*31)+.035*sin(l*5.1-t*23))
 front.push(P(e.x+h*cos(w),.3,e.z+h*sin(w)));back.push(P(e.x+r0*cos(w),.3,e.z+r0*sin(w)))
 }
 const g0=q.createRadialGradient(a,b,r0*U*.8,a,b,R*U*1.05)
 for(const [k,col] of fire?[[0,'#ff7a1a00'],[.45,'#ff6a1a4d'],[.8,'#ff8a2296'],[1,'#ffc04dc8']]:[[0,'#4fd8c800'],[.6,'#5fe0cf30'],[1,'#c9fff280']])g0.addColorStop(k,col)
 q.globalAlpha=1-f*f;fill(g0,...front,...back.reverse())
 if(fire)for(let l=0;l<step;l++){
 const [x,y]=front[l],h=U*(.55+.5*abs(sin(l*1.9+t*17)))*(1-f*.5),k=U*.16*sin(l*3+t*21),w=U*.3
 fill('#ff5a1ad8',[x-w,y+U*.12],[x+w,y+U*.12],[x+k,y-h]);fill('#ffe89a',[x-w*.45,y+U*.1],[x+w*.45,y+U*.1],[x+k*.8,y-h*.55])
 }
 q.globalAlpha=min(1,(1-f)*2)
 }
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
 }else if(e.k==='burst'){
 // A fireball that swells and burns out. No outline: twenty at once must read as one blaze.
 const o=U*(.35+.75*min(1,f*2.2));q.globalAlpha=(1-f)*.75
 for(const [k,col] of [[1,'#ff5a1c'],[.68,'#ff9a30'],[.36,'#fff0a8']]){q.fillStyle=col;q.beginPath();q.ellipse(a,b-U*.3*f,o*k,o*k*.8,0,0,full);q.fill()}
 light(a,b,U*(1.3+e.r*.35),.95*(1-f))
 }else if(e.k==='coin'){
 text(tr('灯油 +','+')+e.v+tr('',' oil'),a,b-U*(1+f*2.2),34*B,gold)
 for(let i=0;i<14;i++){const k=i*.449+e.x,d=U*2.4*f;fill(i%2?gold:pale,[a+cos(k)*d-5*B,b+sin(k)*d*.7],[a+cos(k)*d,b+sin(k)*d*.7-7*B],[a+cos(k)*d+5*B,b+sin(k)*d*.7],[a+cos(k)*d,b+sin(k)*d*.7+7*B])}
 }
 else if(e.k==='rain'||e.k==='bell'){
 ring(e,e.r*f,jade,4);ring(e,e.r*f*.89,pale,1)
 if(e.k==='rain')for(let i=0;i<86;i++){
 let x=a+sin(i*17)*r,y=b+((i*.619+f*4)%1-.5)*r*1.5
 line('#aae5fe91',1,[x,y],[x-6,y+21*S])
 }
 }else if(e.k==='death'){
 // Every kill pops: a hot flash, then sparks and scraps of burning paper.
 light(a,b-U*.2,U*(.7+1.1*f)*(e.r>2?2.4:1),(1-f)*.9)
 for(let i=0;i<8;i++){
 const k=i*.785+e.x*3,o=r*(.5+1.5*f)*(.7+.3*(i%3)),x=a+cos(k)*o,y=b-U*.25+sin(k)*o*.75-U*.7*sin(f*PI),z=(1-f)*(i%2?6.5:4.5)*B
 fill(i%3?i%2?'#ffb14a':'#ff6a2a':'#fff1be',[x-z,y],[x,y-z*1.3],[x+z,y],[x,y+z*1.3])
 }
 }else if(e.k==='dash'){
 for(let i=0;i<5;i++){
 let k=i*1.257+e.x,x=a+cos(k)*r*f,y=b+sin(k)*r*f-r*sin(f*PI)*.5
 line(i%2?gold:pale,3*B,[x,y],[x+7*B*cos(k),y+7*B*sin(k)])
 }
 }else if(e.k==='boom'){
 // The big one: white core, rolling fire, a hard ring at the edge that really hurts.
 const k=1-(1-f)**3,o=r*(.35+.65*k);q.globalAlpha=(1-f)**.8
 for(const [w,col] of [[1,'#d8321499'],[.8,'#ff6a1cc8'],[.56,'#ffab3ae0'],[.3,'#fff6cf']]){q.fillStyle=col;q.beginPath();q.ellipse(a,b-U*.4*f,o*w,o*w*.78,0,0,full);q.fill()}
 for(let i=0;i<16;i++){const u=i*.393+e.x,h=o*(1.02+.3*(i%3)*f),z=U*(.34-.24*f);fill(i%2?'#ffb14a':'#ff5a1c',[a+cos(u)*h-z,b+sin(u)*h*.76],[a+cos(u)*h,b+sin(u)*h*.76-z*1.5],[a+cos(u)*h+z,b+sin(u)*h*.76])}
 light(a,b,r*1.7,(1-f)*.95)
 }else if(e.k==='nova'){
 const c=['#ffac52','#efc586','#80d9c1','#8cd8fa','#c0afff','#ffd687','#9fbef1','#ffa8a5'][e.v]||gold,k=1-(1-f)**2.4,o=r*k
 q.globalAlpha=(1-f)*.34;q.fillStyle=c;q.beginPath();q.ellipse(a,b,o,o*.76,0,0,full);q.fill();q.globalAlpha=1-f
 q.strokeStyle=c;q.lineWidth=(16-11*f)*B;q.beginPath();q.ellipse(a,b,o,o*.76,0,0,full);q.stroke();q.strokeStyle=pale;q.lineWidth=3*B;q.stroke()
 for(let i=0;i<20;i++){const u=i*.314;line(c,4*B*(1-f),[a+cos(u)*o*.72,b+sin(u)*o*.55],[a+cos(u)*o*1.08,b+sin(u)*o*.82])}
 }else if(e.k==='crack'){
 for(let i=0;i<13;i++){const u=i*.483+e.x,h=U*(.4+2.6*f)*(.6+.2*(i%4)),x=a+cos(u)*h,y=b+sin(u)*h*.7-U*1.6*sin(f*PI)*(.5+.25*(i%3)),v=u+f*9*(i%2?1:-1),l=U*(.34-.08*(i%3))
 line('#3c1a10',11*B,[x-cos(v)*l,y-sin(v)*l],[x+cos(v)*l,y+sin(v)*l]);line(i%3?'#b0633a':'#d99a5c',7*B,[x-cos(v)*l,y-sin(v)*l],[x+cos(v)*l,y+sin(v)*l])}
 }else if(e.k==='clink'){
 for(let i=0;i<5;i++){const u=-.4-i*.55,h=U*(.3+.7*f);line(pale,2.5*B,[a+cos(u)*h*.5,b-U*.5+sin(u)*h*.5],[a+cos(u)*h,b-U*.5+sin(u)*h])}
 }else if(e.k==='gong'){for(const o of [0,.22,.44])if(f>o*.6)ring(e,e.r*clamp(f-o*.6,0,1),gold,5-5*o)}
 else if(e.k==='splash'){for(let i=0;i<7;i++){const u=i*.9+e.z,h=U*(.25+.8*f);line('#c8f2ff',3*B,[a+cos(u)*h,b-U*1.3*sin(f*PI)*(.5+.2*(i%3))],[a+cos(u)*h*1.1,b-U*1.3*sin(f*PI)*(.5+.2*(i%3))+8*B])}}
 else if(e.k==='tally')text(tr('一炸 ','Blast ×')+e.v,a,b-U*(1.4+f*1.2),(30+min(16,e.v))*B,gold)
 else text((e.k==='heal'?'+':e.k==='hurt'?'−':'')+e.v,a,b-(.62+f)*U,(e.k==='hit'?19:32)*B,e.k==='heal'?jade:e.k==='hurt'?red:pale)
 q.globalAlpha=1
 }
 }
 const [X,Y]=P(g.x,0,g.z),U=P(g.x+1,0,g.z)[0]-X
 if(!title&&(g.dusk>0||g.dark)){
 // Tunnel, or a stolen lantern: only fire can be seen by. Eyes stay lit.
 const k=max(g.dusk||0,g.dark?.5:0),C=paint.veil||=document.createElement('canvas'),z=.5
 C.width=max(1,W*z);C.height=max(1,H*z);const c=C.getContext('2d');c.setTransform(z,0,0,z,0,0);c.fillStyle='rgba(7,6,20,'+.8*k+')';c.fillRect(0,0,W,H);c.globalCompositeOperation='destination-out'
 const hole=(x,y,r,o=1)=>{const h=c.createRadialGradient(x,y,r*.25,x,y,r);h.addColorStop(0,'rgba(0,0,0,'+o+')');h.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=h;c.fillRect(x-r,y-r,2*r,2*r)}
 hole(X,Y-U*.6,U*(g.dark?4.2:7));let n=0
 for(const e of g.en)if((e.fire&&n++<26)||e.lamp||e.boss||e.fuse!=null){const [x,y]=P(e.x,.6,e.z);hole(x,y,U*(e.boss?4:e.fire?2.1:2.8),.9)}
 for(const e of g.fx)if(['boom','flare','nova','road','arc'].includes(e.k)){const [x,y]=P(e.x,.4,e.z);hole(x,y,U*(e.r+2),e.life/e.d)}
 if(g.cart){const [x,y]=P(g.cart.x,1,g.cart.z);hole(x,y,U*3.4,.8)}
 for(const p of g.targets)if(p.kind!=='gap'){const [x,y]=P(p.x,1.2,p.z);hole(x,y,U*2.3,.8)}
 q.drawImage(C,0,0,W,H)
 if(k>.4)for(const e of g.en)if(!e.fire&&dist(e,g)>4&&!e.odd){const [x,y]=P(e.x,.8,e.z),r=U*.055;if(x<0||x>W||y<0||y>H)continue;q.fillStyle='rgba(255,92,60,'+k*.9+')';q.beginPath();q.arc(x-r*2,y,r,0,full);q.arc(x+r*2,y,r,0,full);q.fill()}
 }
 let vignette=q.createRadialGradient(W/2,H*.49,H*.31,W/2,H*.49,Math.hypot(W,H)*.52)
 vignette.addColorStop(0,'#06051600');vignette.addColorStop(1,g.hit&&g.hp<g.cap*.4?'#c72118aa':'#0d101c8c');q.fillStyle=vignette;q.fillRect(0,0,W,H)
 if(title)return
 // The runner's marker sits above the dark edge of the screen.
 for(const e of g.en)if(e.gold){
 const [x,y]=P(e.x,.8,e.z),X=clamp(x,34*B,W-34*B),Y=clamp(y,150*B,H-130*B);if(X===x&&Y===y)continue
 const k=Math.atan2(y-Y,x-X),R=22*B;q.fillStyle='#1a0b10e6';q.beginPath();q.arc(X,Y,R,0,full);q.fill();q.strokeStyle=gold;q.lineWidth=2.5*B;q.stroke()
 fill(gold,[X+cos(k)*R*1.5,Y+sin(k)*R*1.5],[X+cos(k+.5)*R,Y+sin(k+.5)*R],[X+cos(k-.5)*R,Y+sin(k-.5)*R]);text(Math.ceil(e.gold),X,Y+8*B,22*B,gold);text(tr('金团子','Gold'),X,Y+R*2.1,19*B,gold)
 }
 for(const e of g.en)if(e.lamp){
 const [x,y]=P(e.x,.8,e.z),X=clamp(x,34*B,W-34*B),Y=clamp(y,150*B,H-130*B),[a,b]=P(g.x,1,g.z)
 for(let i=1;i<9;i++){const f=(i+t*3%1)/9;q.fillStyle='rgba(255,202,103,'+.75*f+')';q.beginPath();q.arc(a+(X-a)*f,b+(Y-b)*f,4*B,0,full);q.fill()}
 text(tr('追！','Catch! ')+Math.ceil(e.lamp),X,Y-U*1.5,28*B,gold)
 }
 if(g.hit&&g.fromT!=null&&t-g.fromT<1){
 // Red comes in from the side the blow came from. No source (poison, tide): all round.
 const a=min(1,(1-(t-g.fromT))*1.5),dx=g.from?.x||0,dz=(g.from?.z||0)*.74,l=Math.hypot(dx,dz)
 if(l>.05){
 const ux=dx/l,uz=dz/l,k=min(ux?W/2/abs(ux):1e9,uz?H/2/abs(uz):1e9),ex=W/2+ux*k,ey=H/2+uz*k,R=max(W,H)*.32
 const wash=q.createRadialGradient(ex,ey,0,ex,ey,R)
 wash.addColorStop(0,'rgba(255,38,22,'+.7*a+')');wash.addColorStop(.35,'rgba(226,28,20,'+.34*a+')');wash.addColorStop(1,'rgba(200,20,16,0)')
 q.fillStyle=wash;q.fillRect(0,0,W,H)
 }else{q.strokeStyle='rgba(235,36,24,'+.6*a+')';q.lineWidth=26*B;q.strokeRect(0,0,W,H)}
 }
 if(g.over!=null&&g.end<0){
 const k=g.killer,o=min(1,g.over*4)
 q.fillStyle='rgba(8,5,12,'+.5*o+')';q.fillRect(0,0,W,H)
 if(k){
 const [x,y]=P(k.x,k.boss?1.6:.6,k.z),X=clamp(x,60*B,W-60*B),Y=clamp(y,150*B,H-90*B),R=(k.boss?2.2:k.type<0?1.8:1.2)*(P(g.x+1,0,g.z)[0]-P(g.x,0,g.z)[0])
 q.globalCompositeOperation='destination-out';q.beginPath();q.arc(X,Y,R*1.25,0,full);q.fillStyle='#000';q.fill();q.globalCompositeOperation='source-over'
 q.strokeStyle='#ff4a34';q.lineWidth=5*B;q.beginPath();q.arc(X,Y,R*(2.2-1.0*o),0,full);q.stroke()
 text(k.odd?odds[k.odd][L]:k.boss&&k.type>=0?scene[2+L]:k.type>=0?(k.mini?tr('巨',"Giant "):'')+foes[k.type][L]:tr('朱印','Red seal'),X,Y-R*1.3-12*B,30*B,'#ffd3a2')
 }
 }
 let bar=q.createLinearGradient(0,0,0,130*B);bar.addColorStop(0,'#11111bf5');bar.addColorStop(1,'#100b1600')
 q.fillStyle=bar;q.fillRect(0,0,W,130*B)
 let margin=32*B,compact=W<730
 text(scene[L],margin,42*B,(L&&compact?26:32)*B,pale,'left')
 let width=min(228*B,W*.27)
 line('#452931',10*B,[margin,64*B],[margin+width,64*B])
 line('#e74735',8*B,[margin,64*B],[margin+width*g.hp/g.cap,64*B])
 text(Math.max(0,g.hp)+' / '+g.cap,margin,86*B,18*B,pale,'left')
 if(g.lv<17){
 let f=clamp((g.t+(g.fuel||0)-(g.lastDraft||0))/(g.next-(g.lastDraft||0)),0,1)
 line('#201c2e',6*B,[margin,99*B],[margin+width,99*B])
 line(gold,4*B,[margin,99*B],[margin+width*f,99*B])
 }
 if(g.awaken&&g.art>=0)text(arts[g.art][L]+' · '+arts[g.art][2+L],W/2,H*(g.news&&t-g.news.t<3.2&&P(g.x,1.6,g.z)[1]>=H*.46?.345:.23),22*B,gold)
 const Q=g.v===4?quests[g.n]:null
 const goal=(plan(g).brisk||Q)&&!g.news&&t>=2.5&&t<(Q?6.4:5.7)?{k:'goal',note:0,t:2.5}:null
 if((goal||g.news&&t-g.news.t<3.2)&&g.over==null){
 const n=goal||g.news,age=t-n.t,o=min(1,age*5,((goal&&Q?3.9:3.2)-age)*3),king=plan(g).kings.findIndex(k=>abs(k-n.t)<1)+1
 const [a,b]=Q&&{goal:[Q.win[L],Q.short[L]],
 king:[scene[2+L],[,tr('他挡着路。穿过栅口，撞他','He blocks the road. Pass a gate to ram him'),tr('灯火伤不了他，踩真镜','Fire barely marks him. Step on true mirrors'),tr('他直奔城门。扇风推回去','He walks at the gate. Fan him back'),tr('先用灯火打破她的伞','Burn through her umbrella first')][g.n]],
 ground:[,[tr('栅口会挪了','The gates shift'),tr('快到时再看一眼缺口','Look again just before you reach one')],[tr('镜子会漂了','The mirrors drift'),tr('红影也跟着动，多了一个','The red echoes move too, and there is one more')],[tr('妖分两路','Two gates now'),tr('看金箭头往哪边去','Watch which way the gold arrows go')],[tr('整排冰要裂','Whole rows of ice crack'),tr('红带落下前走到缺口','Get to the gap before the red bands land')]][g.n],
 bare:[tr('伞破了！','Umbrella broken!'),tr('绕着裂冰走，引她掉下去','Walk around the cracks and draw her in')],
 shut:[tr('伞又撑开了','The umbrella is back'),tr('再打破一次，早点引她上冰','Break it again and lure her sooner')],
 sunk:[tr('落水 ','Under the ice: ')+n.note+' / '+quests[4].need,n.note<quests[4].need?tr('她还会上来，先收拾小妖','She will be back. Clear the horde'):tr('冰合上了','The ice closes over her')],
 won:[[,tr('到站了','The station'),tr('镜都碎了','Every mirror broken'),tr('天亮了，门还在','Dawn, and the gate stands'),tr('冰合上了','The ice closes over her')][g.n],tr('天亮了','Dawn breaks')]}[n.k]||(Q&&n.k==='ground'&&n.note>1?[[,tr('对面来车','Oncoming carts'),tr('影子跟上来了','Your echo follows'),tr('金甲成双','Brutes in pairs'),tr('对岸也会裂','The far side cracks too')][g.n],[,tr('别站在来车道上','Stay out of their lane'),tr('它走你刚走过的路','It walks where you just walked'),tr('先撞碎近门的那个','Break the one nearest the gate first'),tr('你走过的冰，镜像也裂','Ice breaks at your mirror image as well')][g.n]]:null)||{goal:[tr('打倒三位妖王','Beat three kings'),tr('撑到天亮就赢','Hold out until dawn and you win')],gold:[tr('金团子！快追','Golden runner!'),tr('十四秒内抓住它，得灯油','Catch it in 14 s for lamp oil')],
 foe:foes[n.note]&&[tr('新妖：','New: ')+foes[n.note][L],[,,,tr('慢而厚，绕着走','Slow and tough. Walk around it'),tr('脚下起红圈就走开','Leave the red seals it draws'),tr('会突然扑过来','It lunges from the side')][n.note]],
 rite:g.rite?.k===2?[tr('追三只流萤','Chase three fireflies'),tr('抓齐了，十秒疾火','Catch all three for 10 s of rapid fire')]:[tr('点亮三枚青印','Touch the three seals'),tr('连成火网，烧遍全场','Link them to burn the whole yard')],
 king:[scene[2+L],tr('妖王 '+king+' / 3','King '+king+' of 3')],
 odd:n.k==='odd'&&[(g.n&&['bomb','door'].includes(n.note)?'':tr('新妖：','New: '))+odds[n.note][L],{bomb:tr('火越烧越胀。扇它，让它在妖堆里炸','Fan it back and let it blow up in the crowd'),door:tr('门板挡火。冲过去撞碎它','The door stops fire. Dash right through it'),thief:tr('它专偷你的灯。追上去撞它','It steals your lantern. Run it down'),gong:tr('锣一响，群妖变快。先去打它','His gong speeds up the horde. Get him first')}[n.note]],
 drake:[tr('纸龙','Paper Dragon'),tr('从尾巴烧起，一节接一节','Burn it from the tail, joint by joint')],
 raid:[tr('粉印劫匪','Pink raiders'),tr('他们冲着车来，拦在车前','They want the cart. Get in their way')],
 lane:[tr('过窄桥','Narrow bridge'),tr('把妖扇下桥去','Fan them over the edge')],
 dark:[g.n?tr('钻山洞','Into the tunnel'):tr('月亮没了','The moon goes out'),tr('点着的妖就是灯','Burning foes are your light')],
 last:[tr('天快亮了','Almost dawn'),tr('剩下的全来了，顶住','Everything left is coming. Hold on')],
 ground:g.n?n.note===1?[tr('栅口会挪了','The gates shift'),tr('快到时再看一眼缺口','Look again just before you reach one')]:[tr('对面来车','Oncoming carts'),tr('别站在来车道上','Stay out of their lane')]:g.v===3&&n.note===1?[tr('河水漫上来了','The river rises'),tr('水里的妖导雷，朝水里扇','Fan foes in the water: lightning jumps')]:n.note===1?[tr('河水漫上来了','The river rises'),tr('依次踩两朵青莲，引雷清场','Touch both lotuses to call lightning')]:[tr('夜色着了火','The night catches fire'),tr('进金圈，朝火船扇风','Enter the gold ring and fan the fire boat')],
 brute:[tr('两只巨蛮鬼','Two giants'),tr('每只灯油 +10、升级进度 +12、回血 15','Each: 10 oil, 12 fuel, 15 HP')]}[n.k]
 q.globalAlpha=o
 const y=H*(P(g.x,1.6,g.z)[1]<H*.46?.7:compact?.27:.235),wide=min(W*.9,560*B),wash=q.createLinearGradient(W/2-wide/2,0,W/2+wide/2,0)
 for(const [i,c] of [[0,'#1a0b1000'],[.25,'#1a0b10cc'],[.75,'#1a0b10cc'],[1,'#1a0b1000']])wash.addColorStop(i,c)
 q.fillStyle=wash;q.fillRect(W/2-wide/2,y-44*B,wide,84*B)
 lines(a,W/2,y,40*B,['king','brute','odd','drake','last'].includes(n.k)?'#ff9d6b':gold,W*.92);lines(b,W/2,y+27*B,20*B,pale,W*.9)
 q.globalAlpha=1
 }
 let stamp=s=>('0'+Math.floor(s)).slice(-2),boss=g.en.find(e=>e.boss)
 text(stamp(g.t/60)+':'+stamp(g.t%60),W*.5,40*B,33*B,pale,'center',true)
 const nextKing=plan(g).brisk&&!boss&&plan(g).kings.find(k=>k>t)
 if(Q){
 // One line says how far, in this night's own unit. The bar under it carries the kings.
 const done=min(Q.need,g.done),left=Math.ceil(Q.need-done)
 text([,tr('里程 ','Miles ')+Math.floor(done)+' / '+Q.need,tr('碎镜 ','Mirrors ')+done+' / '+Q.need,tr('离天亮 ','Dawn in ')+Math.floor(left/60)+':'+stamp(left%60),tr('落水 ','Falls ')+done+' / '+Q.need][g.n]+(boss?'  ·  '+scene[2+L]:''),W*.5,67*B,19*B,boss?gold:pale)
 if(!boss){const w=min(W*.27,320*B),y=82*B,l=W*.5-w/2
 line('#211424',11*B,[l,y],[l+w,y]);line(jade,7*B,[l,y],[l+w*done/Q.need,y])
 for(const k of [[],[1/3,2/3,1],[1/3,2/3,1],plan(g).wall?.map(x=>x/Q.need)||[],[.2,.4,.6,.8,1]][g.n]){const x=l+w*k;fill(done/Q.need>=k-.001?gold:pale,[x-5*B,y],[x,y-7*B],[x+5*B,y],[x,y+7*B])}}
 if(g.n===1||g.n===3){const w=min(150*B,W*.17),x=W-93*B-w,y=(compact?64:104)*B,m=max(0,g.m)/100,low=m<.35
 line('#211424',11*B,[x,y],[x+w,y]);line(low?(sin(t*9)>0?'#ff6a4a':'#ffb0a0'):'#e0b46a',7*B,[x,y],[x+w*m,y]);text((g.n===1?tr('驿车 ','Cart '):tr('城门 ','Gate '))+Math.ceil(max(0,g.m)),x+w,y+22*B,18*B,low?'#ff9d8a':pale,'right')}
 }else text(boss?scene[2+L]:nextKing?tr('妖王 '+(plan(g).kings.indexOf(nextKing)+1)+' / 3　还有 ','King '+(plan(g).kings.indexOf(nextKing)+1)+' of 3 in ')+Math.floor(Math.ceil(nextKing-t)/60)+':'+stamp(Math.ceil(nextKing-t)%60):tr('破阵 ','Kings ')+g.bosses+' / 3',W*.5,67*B,19*B,boss?gold:pale)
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
 if(g.chain&&g.combo>4&&!compact)text(g.combo+tr(' 连',' chain'),W-93*B,(68+min(22,g.combo*.16))*B,min(46,22+g.combo*.24)*B,gold,'right')
 if(!compact){
 const pairs=fusions.filter(([i,j])=>g.bag[i]>=2&&g.bag[j]>=2).length
 let height=(g.bag.filter(Boolean).length*29+pairs*29+(g.art>=0?33:0)+(g.sync?29:0)+10)*B
 let wash=q.createLinearGradient(0,0,188*B,0)
 wash.addColorStop(0,'#0c0a19de');wash.addColorStop(.73,'#100c19ac');wash.addColorStop(1,'#13081500')
 q.fillStyle=wash;q.fillRect(0,108*B,188*B,height)
 let y=133*B
 if(g.art>=0){text(arts[g.art][L],margin,y,24*B,gold,'left');y+=33*B}
 if(g.sync){const per=g.v===4?TUNE[g.n].sync:.11;text(tr('合 ×','Fit ×')+g.sync+(per?tr('　火力 +','  fire +')+Math.round(g.sync*per*100)+'%':''),margin,y,19*B,'#ffb46b','left');y+=29*B}
 for(let [i,n] of g.bag.entries())if(n){text(items[i][L],margin,y,20*B,pale,'left');text('◆'.repeat(n),margin+(L?76:65)*B,y,12*B,gold,'left');y+=29*B}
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
 if(!compact&&g.n===0&&!plan(g).brisk&&!boss&&g.t>85&&g.t%300<210){
 let phase=g.phase===0?tr('甲阵 · 油或定身破甲','Armor • Oil or stun'):g.phase===1?(g.t%300<100?tr('横风 · 顺势借力','Crosswind'):tr('飞阵 · 留步避袭','Wing rush')):g.t%300<90?tr('转灯 · 引妖入线','Rotating lamps • Line up foes'):tr('剪阵 · 踏纸破线','Crossfire')
 text(phase,W-32*B,109*B,20*B,gold,'right')
 }
 if(g.n===3&&!Q)hint+=tr('   城防 ','   Gate ')+Math.ceil(g.m)+'%'
 if(g.n===1&&g.cart){
 let a=g.cart
 let railX=clamp(P(a.wall,0,a.gate)[0],34*B,W-34*B)
 let railY=P(a.wall,0,a.gate)[1]
 text('‹   ›',railX,railY,42*B,jade)
 
 }
 if(Q)hint=task4()
 else if(plan(g).brisk)hint=boss||g.dawn?hint:''
 else if(!g.n&&g.t<300){
 let a=g.t<9?0:g.t<20?1:g.t<38?2:g.t<55?3:g.t<80?4:g.t<110?5:g.t<145?6:g.t<195?7:g.t<211?8:9
 hint=[tr('移动  ·  提灯自动索敌','Move · Your lantern attacks on its own'),tr('靠近两侧红灯  ·  火路横穿渡口','Touch a red lantern to ignite a lane'),g.bag[1]?tr('穿阵留下油纸  ·  火星遇油爆燃','Dash through the crowd to spread oil'):tr('取得油纸后，穿阵才会铺油','Collect Oil to leave a trail when dashing'),tr('朝火妖扇风  ·  把火传给整群','Fan a burning spirit to spread fire'),tr('捡青色灯芯回命','Collect jade wicks to heal'),tr('雨水缓行  ·  湿妖可导雷','Rain slows • Arc jumps through wet spirits'),tr('两件相配法器各升二阶便融合','Paired relics fuse at rank two'),tr('钟声定身时，穿阵更安全','Slip through when the bell stuns'),tr('避开朱圈  ·  存一次穿阵迎王','Dodge red marks • Save a dash'),tr('逼近妖王七步内，提灯锁王','Stay within seven steps to target the king')][a]
 }
 if(g.ferry&&!boss){
 let a=g.ferry,boat=a.phase===2
 let label=boat?tr('火舟','Skiff'):tr('潮莲','Lotus')
 let action=boat?tr('进金圈扇风  ·  焚尽群妖','Fan inside gold to ignite the horde'):a.step?tr('追第二朵莲  ·  引雷清场','Reach lotus II to call lightning'):tr('依次触双莲  ·  引雷清场','Touch both lotuses in order')
 hint=label+(plan(g).ferry[g.phase-1]>35?' '+(a.i+1)+'/'+plan(g).ferry[g.phase-1]/35:'')+'    '+(!a.done?action+'  '+Math.ceil(a.left)+'s':(a.done>0?tr('渡成','Clear'):tr('失渡 · 避开三道横浪','Miss • Evade three waves'))+'   '+(()=>{const T=plan(g),last=(a.i+1)*35>=T.ferry[g.phase-1];return (last?tr('妖王至 ','King '):tr('下一渡 ','Next '))+Math.ceil(last?T.kings[g.phase]-g.t:(a.i+1)*35-local(g))+'s'})())
 }
 if(g.n===0&&boss){
 if(boss.boss===1)hint=tr('绕着他走，灯会自己打。红圈合拢前离开','Circle him, the lantern shoots. Leave red marks')
 if(boss.boss===1&&boss.rage)hint=tr('六瓣火莲 · 可留在中心','Six petals • The center is safe')
 if(boss.boss===2)hint=tr('触碰标记的灯 · 断索重创妖王','Touch the marked lantern to break the tether')
 if(boss.boss===3)hint=tr('踏纸撞碎环灯 · 反噬妖王','Dash into orbiting lanterns to shatter them')
 }
 if(g.cart&&!Q){
 let action=boss?[null,tr('避横冲','Sidestep'),tr('穿门震晕','Gate staggers rider'),tr('走缺口躲马阵','Gap avoids herd')][boss.boss]:g.en.some(e=>e.raider)?tr('拦截粉印劫匪','Stop pink raiders'):g.phase===2?tr('当心逆行车','Avoid oncoming carts'):tr('跟车穿门','Stay close • Pass gates')
 hint=tr('驿车 ','Cart ')+Math.ceil(g.m)+' / 100    '+tr('穿门 ','Gates ')+g.goal+'    '+action
 }
 if(boss?.boss===3&&!Q){
 let label=boss.open?tr('破甲 ','Exposed ')+Math.ceil(boss.open)+'s':!(g.art>=0)?plan(g).brisk?tr('王甲未破 · 冲撞环灯最疼他','Armored • Dash into his orbiting lanterns'):tr('相配双二阶融合后，用爆燃或引雷破甲','Fuse a pair, then oil blast or arc'):tr('爆燃、传雷、碎玉、回响或引灯破甲','Oil, Arc, Shatter, Resonance or Wisp')
 text(label,W/2,110*B,18*B,boss.open?gold:jade)
 if(!boss.open)ring(boss,2.46,jade,3)
 }
 if((g.v===3||g.v===4&&(!boss||g.dark))&&!g.won&&!g.dawn&&g.over==null){
 const K=settings.keys,key=k=>k==='Space'?tr('空格','Space'):k,dash=settings.touch?tr('点「冲」','Tap Dash'):tr('按'+key(K[4]),'Press '+key(K[4])),fan=settings.touch?tr('点「扇」','Tap Fan'):tr('按'+key(K[5])+'或单击','Click or press '+key(K[5])),has=(k,r)=>g.en.some(e=>e.odd===k&&(k!=='door'||e.door)&&dist(e,g)<r)
 if(g.dark)hint=tr('灯被偷了，打不出火。追上去撞它','No lantern, no fire. Run into the thief')
 else if(has('bomb',5)&&(g.booms||0)<8)hint=fan+tr('：把胖灯笼吹进妖堆',': blow the bloat into the crowd')
 else if(has('door',6)&&(g.bashed||0)<6)hint=dash+tr('：撞碎门板',': smash the door')
 else if(has('gong',16)&&!boss)hint=tr('先打敲锣的，他一倒群妖就定住','Kill the gong fiend: the horde freezes')
 else if(g.wyrm&&!boss)hint=tr('绕到纸龙尾巴，亮着的那节能烧','Get to the tail: only the glowing joint burns')
 else if(g.lane&&g.laneOff-t>3&&!boss)hint=tr('朝桥边扇，掉下去就没了','Fan them toward the edge')+(g.cart&&!Q?tr('   驿车 ','   Cart ')+Math.ceil(g.m):'')
 }
 // Proof that the last pick worked: ten seconds of kills next to the ten before it.
 if(g.show&&!g.awaken){const [a,b]=P(g.x,3.6,g.z);text(tr('合 ','Fits ')+items[g.show.id][L]+'  '+Math.ceil(g.show.t),a,b-(g.counter?66:34)*B,23*B,gold)}
 if(g.proof&&t-g.proof.t<3&&g.proof.n>g.proof.was){q.globalAlpha=min(1,(3-(t-g.proof.t))*2);const [a,b]=P(g.x,3.6,g.z);text(tr('十秒多斩 ','More kills in 10 s: +')+(g.proof.n-g.proof.was),a,b-34*B,24*B,gold);q.globalAlpha=1}
 if(!g.dash&&g.traps.some(p=>p.life<.78&&nearLine(g,p)<p.r+.64))hint=tr('踏纸破咒  ·  立刻回风','Dash now to parry • Refresh fan')
 if(g.mode===1&&g.t%30>21)hint=tr('中线将裂  ·  远离横带','Rift • Leave the center lane')
 if(plan(g).brisk&&g.over==null&&!g.dawn){
 const near=g.en.filter(e=>dist(e,g)<4.5).length,K=settings.keys,key=k=>k==='Space'?tr('空格','Space'):k
 if((g.moved||0)<1.2)lesson(settings.touch?tr('拖动屏幕移动','Drag anywhere to move'):tr('或按住鼠标，灯火会自己打','or hold the mouse. Your lantern shoots by itself'),!settings.touch)
 else if(!g.fans&&near>2)hint=settings.touch?tr('点「扇」把火吹过去','Tap Fan to blow fire at them'):tr('单击或按 '+key(K[5])+'：把火吹向它们','Click or press '+key(K[5])+': blow fire at them')
 else if(!g.dashes&&(g.fans||g.t>14)&&g.t>9&&near>2)hint=settings.touch?tr('点「冲」穿过去','Tap Dash to slip through'):tr('按'+key(K[4])+'或右键：冲刺穿过去','Press '+key(K[4])+' or right-click: dash through')
 else if(!g.goal&&g.t>38&&g.t<62&&!boss)hint=tr('跑去碰一盏红灯，火会横扫全场','Run into a red lantern: fire sweeps the yard')
 }
 // Nights two to five: what the rule asks of you right now.
 function task4(){
 const a=g.stage||{}
 if(g.dawn||g.won)return ''
 if(g.n===1)return boss?tr('穿过栅口，撞妖王','Pass a gate to ram the king'):g.near?tr('贴着车 · 快到栅口先挪到缺口','Beside the cart • Line up with the gap'):tr('离车太远，走得慢。贴上去','Too far: the cart crawls. Get beside it')
 if(g.n===2)return a.used?tr('下一面镜子 ','Next mirror in ')+Math.ceil(a.left)+'s':(boss?tr('踩青印，重创妖王 ','Step on the jade seal to hurt him '):tr('踩青印，避红影 ','Step on the jade seal, not the red echo '))+Math.ceil(a.left||0)+'s'
 if(g.n===3)return boss?tr('扇风把妖王推离城门','Fan the king away from the gate'):g.en.some(e=>e.armor&&e.door)?tr('冲刺撞碎金甲的门板','Dash through the gilded doors'):tr('挡在城门前','Stand in front of the gate')
 if(!boss)return g.f<660&&!g.done?tr('走过的冰会裂，妖踩上去就沉','Ice cracks behind you and drowns what follows'):tr('雪伞姬从光圈里上来，先清小妖','She surfaces at the ring. Clear the horde first')
 return boss.bare>0?tr('伞破了，引她踩裂冰 ','Umbrella down: lead her onto a crack ')+Math.ceil(boss.bare)+'s':tr('打破她的伞 · 裂冰也能伤伞','Break her umbrella • Cracks tear it too')
 }
 function lesson(s,caps){
 const [px,py]=P(g.x,3.48,g.z),y=py-52*B,k=30*B
 if(caps)for(const [i,c] of settings.keys.slice(0,4).entries()){
 const x=px+[0,-1,0,1][i]*(k+5*B),Y=y-[k+5*B,0,0,0][i]
 q.fillStyle='#160d14e6';q.fillRect(x-k/2,Y-k/2,k,k);q.strokeStyle=gold;q.lineWidth=2*B;q.strokeRect(x-k/2,Y-k/2,k,k);text(c.length>2?c.replace('Arrow','')[0]:c,x,Y+7*B,20*B,pale)
 }
 hint=s
 }
 lines(hint,W/2,H-(settings.touch?compact?118:H<540?50:102:3.78*clamp(min(W*.0142,H*.0246),14,28)*(settings.large?1.25:1)+16),24*B*F,pale,W-(settings.touch&&!compact?330:24))
}
