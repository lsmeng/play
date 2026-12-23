import {nextRing,course,clamp,sweet} from './sim.mjs'
export function clock(t){
 const tenths=Math.round(t*10)
 return Math.floor(tenths/600)+':'+((tenths%600)/10).toFixed(1).padStart(4,'0')
}
export function hud(ctx,p,cam,opt,T,hint,toast){
 let W=ctx.canvas.width,H=ctx.canvas.height,L=Math.min(W/1300,H/740)
 if(W<H)L=W/650
 ctx.save();ctx.scale(L,L);W/=L;H/=L
 const gold='#ffda6f',aqua='#7ffff1',ink='#291519',white='#fffaf1'
 if(!opt.calm&&(p.route.z===1||p.route.z===5||p.route.z===0)){
  const rain=p.route.z===5,blossom=p.route.z===0
  ctx.fillStyle=rain?'#deebff81':blossom?'#ffa19cb3':'#ffffffe6'
  ctx.beginPath()
  for(let i=1;i<(rain?280:blossom?36:120);i++){
   let u=(Math.sin(i*39.65)+1.18+p.t*(rain?.56:blossom?.13:.28))%1
   let x=W*((i*.5339+u*.15+Math.cos(i))%1),y=H*((i*.133+u)%1)
   if(rain){
    ctx.moveTo(x-7,y-27);ctx.lineTo(x-5.5,y-27)
    ctx.lineTo(x+7,y+27);ctx.lineTo(x+5.5,y+27);ctx.closePath()
    continue
   }
   const r=1+i%3,angle=p.t*2+i
   ctx.moveTo(x+r*Math.cos(angle),y+r*Math.sin(angle))
   ctx.ellipse(x,y,r,blossom?1.7:2,angle,0,Math.PI*2)
  }
  ctx.fill()
 }
 ctx.shadowColor='#170606';ctx.shadowBlur=0;ctx.shadowOffsetY=1.7
 function label(str,x,y,size,align='center',col=white,edge=0){
  ctx.font='bold '+size+'px post,sans-serif';ctx.textAlign=align
  if(edge){ctx.lineJoin='round';ctx.lineWidth=edge;ctx.strokeStyle='#170d0bd9';ctx.strokeText(str,x,y)}
  ctx.fillStyle=col;ctx.fillText(str,x,y)
 }
 function line(x,y,x1,y1,w,col){
  ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x1,y1);ctx.stroke()
 }
 function arc(x,y,r,start,end,w,col){
  ctx.beginPath();ctx.arc(x,y,r,start,end);ctx.lineWidth=w;ctx.strokeStyle=col;ctx.stroke()
 }
 let x=clamp((1+cam.me.x)*.5*W,110,W-110),y=clamp((1-cam.me.y)*.5*H-42,180,H-130)
 if(!p.wait){
  if(p.anchor){
   let a=-2.88,b=-.26,end=a+(b-a)*clamp((p.s-p.anchor.s+20)/33,0,1),yes=sweet(p)
   const g0=a+(b-a)*22/33,g1=a+(b-a)*29/33
   ctx.shadowOffsetY=0;ctx.lineCap='round'
   arc(x,y,62,a,b,19,'#170d0bd9')
   ctx.lineCap='butt'
   arc(x,y,62,a,b,9,'#6b5a50d0')
   arc(x,y,62,g0-.012,g1+.012,yes?17:14,'#ffae17')
   arc(x,y,yes?68:66.5,g0-.012,g1+.012,2.4,'#fff3bd')
   arc(x,y,62,a,end,5,white)
   if(!p.branch&&!p.anchor.zap&&(p.slack>=.35||p.pump)){arc(x,y,77,g0,g1,7,'#0c1f1fd9');arc(x,y,77,g0,g1,4,aqua)}
   line(x+48*Math.cos(end),y+48*Math.sin(end),x+76*Math.cos(end),y+76*Math.sin(end),9,'#170d0bd9')
   line(x+50*Math.cos(end),y+50*Math.sin(end),x+74*Math.cos(end),y+74*Math.sin(end),5,white)
   ctx.shadowOffsetY=1.7
   label(p.anchor.zap?T('断！','CUT'):yes?T('放！','LET GO'):p.s-p.anchor.s>9?T('迟','LATE'):T('拉住','HOLD'),x,y-15,yes?31:19,'center',yes?'#ffc93c':white,yes?6:4)
  }else if(cam.sel){
   let a=clamp((1+cam.sel.x)*.5*W,64,W-64),b=clamp((1-cam.sel.y)*.5*H,73,H-135)
   let dir=cam.a.branch>0?'▷':cam.a.branch?'◁':''
   label(dir+Math.round(cam.a.s-p.s)+' m',a,b+42,21,'center',dir?aqua:white,4)
  }

 }
 let grad=ctx.createLinearGradient(0,0,0,135);grad.addColorStop(0,'#15111991');grad.addColorStop(1,'#120d1100')
 ctx.fillStyle=grad;ctx.fillRect(0,0,W,135)
 const n=p.route.nodes[p.idx]
 label(opt.name,38,53,30,'left')
 label(clock(p.t)+'    '+Math.ceil(Math.max(0,p.route.end-p.s))+' m',39,85,21,'left')
 label(Math.floor(p.v)+' m/s',W-38,53,31,'right')
 const pop=p.flash>0&&p.chain>0&&!p.wait
 label(T('分 ','PTS ')+p.score,W-38,84,21,'right',pop?gold:white)
 if(p.chain>0&&!p.wait){
  // Keep the sight line clear between the needle and the next lantern.
  const long=W>820,tag=(pop&&long?(p.t-p.pumped<.46?T('蹬索 ','Kick '):p.boost?T('借风 ','Gust '):T('凌空 ','Surge ')):'')+'×'+p.chain
  const left=long?W-275:W-254,Y=long?63:61
  ctx.fillStyle=pop?'#831e17dd':'#231718a6'
  ctx.beginPath()
  ctx.moveTo(left-11,Y-23);ctx.lineTo(left+101,Y-23)
  ctx.lineTo(left+88,Y+15);ctx.lineTo(left-24,Y+15);ctx.fill()
  label(tag,left+38,Y+4,long?23:20,'center',pop?p.boost?aqua:gold:white)
 }
 if(W>820){
  line(40,18,277,18,3,'#ffffff74')
  line(40,18,40+237*p.s/p.route.end,18,4,gold)
  if(!opt.calm&&p.v>31){
   ctx.shadowBlur=0
   for(let i=0;i<16;i++){
    let t=(p.t*2.1+i*.608)%1,h=(Math.sin(i*47)*.39+.5),k=i%2?1:-1
    let xx=W*(.5+k*(.33+.26*t))
    line(xx,h*H,xx+76*k,h*H+(h-.5)*59,1.6,'rgba(255,255,255,'+(.4*Math.sin(t*3.14)*(p.v-31)/13)+')')
   }
  }
 }
 for(let i=0;i<3;i++){
  let X=44+23*i
  line(X,115,X+12,103,7,i<p.charge?gold:'#777571')
 }
 if(p.charge===3)label(opt.burst,119,116,17,'left',gold)
 const meter=(s,col)=>{
  const y=158
  ctx.fillStyle='#1a141ccc'
  ctx.beginPath();ctx.moveTo(32,y-30);ctx.lineTo(242,y-30);ctx.lineTo(228,y+10);ctx.lineTo(18,y+10);ctx.fill()
  label(s,38,y,23,'left',col)
 }
 const wing=n.gale?n:p.route.nodes[p.idx+1]?.gale?p.route.nodes[p.idx+1]:p.route.nodes[p.idx+2]
 if(wing?.gale&&p.trigger<wing.i){
  const col=p.v>=wing.gale?aqua:gold
  meter(T('风门 ','Gate ')+Math.floor(p.v)+' / '+wing.gale+' m/s',col)
 }
 if(n.clock){
  const left=Math.max(0,n.clock+(p.bell||0)+p.sector-p.t)
  meter((p.bell?'+2   ':n.sprint?T('急潮  ','RUSH  '):'')+left.toFixed(1)+' s',left<2?'#ff9071':p.bell?aqua:gold)
 }
 if(n.quota)meter(T('火种 ','Fire ')+p.fire+' / '+n.quota,gold)
 if(opt.extra)label(opt.extra,W-38,118,19,'right',aqua)
 if(!n.lock&&n.gate&&p.s<n.s&&Math.abs(p.x-n.x)>n.width*.73)
  label((p.x<n.x?'≫  ':'≪  ')+T('过门','GATE'),W*.5,W>820?135:192,27,'center',gold,5)
 let txt=p.wait?opt.failure:hint||toast
 if(txt){
  const fs=(opt.font||1)*(W>820?24:22),bottom=H-(opt.touch?(W<H?310:195):54)
  ctx.font='bold '+fs+'px post,sans-serif'
  let size=Math.min(fs,fs*(W-60)/ctx.measureText(txt).width)
  let width=ctx.measureText(txt).width*size/fs+55
  ctx.fillStyle=p.wait?'#992114d9':'#25181bcb';ctx.beginPath()
  ctx.moveTo((W-width)/2+13,bottom-1.25*size);ctx.lineTo((W+width)/2,bottom-1.25*size);ctx.lineTo((W+width)/2-13,bottom+.55*size);ctx.lineTo((W-width)/2,bottom+.55*size);ctx.fill()
  label(txt,W/2,bottom,size)
 }
 ctx.restore()
}
export function cue(p,T,b){
 let n=p.route.nodes[p.idx],a=p.anchor||n,d=n.s-p.s
 const stream=course(p)
 if(stream){
  const hoop=nextRing(p,stream)
  if(!hoop)return ''
  const dx=hoop.x-p.x
  return (Math.abs(dx)<2.7?T('稳住','Steady'):dx>0?T('右摆 ▷','Right ▷'):T('◁ 左摆','◁ Left'))+(hoop.low?T('　橙圈 '+b.dive+' 俯冲','   Amber · Dive '+b.dive):T('　青圈 '+b.glide+' 展衣','   Teal · Glide '+b.glide))
 }
 if(n.drift?.[0].low)return T('橙圈！松索后按住 '+b.dive+' 俯冲','Amber! Release then dive with '+b.dive)
 if(n.drift)return T('松开加劲，过灯松索，按住 '+b.glide+' 展衣横摆','Ease off push. Release, hold '+b.glide+' and steer')
 if(p.gulf)return T('失速！立即按 '+b.glide+' 展衣','Stalling! Glide now with '+b.glide)
 if(p.ride>p.s)return T('展衣不要松，随鸢过谷','Keep holding glide to ride')
 if(n.gale&&d>-11){
  if(p.v>=n.gale)return T('保持速度，金弧放手','Keep speed. Release on gold')
  if(p.charge===3||p.charge===2&&p.anchor)return T('金弧放手后按 '+b.dash+' 穿云','Release on gold then burst with '+b.dash)
  return T('风门！金弧松手提速','Wing gate! Release on gold for speed')
 }
 const next=p.route.nodes[n.i+1]
 const sideLamp=next?.gale>35?n:p.route.nodes[n.i+2]?.gale>35?next:null
 if(sideLamp?.side){
  if(p.last===sideLamp.i){
   if(!p.anchor&&p.branch&&p.boost)return T('已借风，保持速度','Tailwind! Keep your speed')
   if(p.anchor&&p.branch)return T('挂上青灯，金弧放手借风','Teal hooked. Release on gold')
   return T('留三羽在风门穿云','Save a burst for the gate')
  }
  return (sideLamp.side>0?T('右青灯 ▷','Teal RIGHT'):T('◁ 左青灯','Teal LEFT'))+T('  借风，或留三羽穿云','  Ride the gust or save a burst')
 }
 if(next?.gale>35&&n.wheel)return T('借上行轮，或留三羽穿云','Catch a rising wheel or save a burst')
 if(n.lock&&d>-11)return (n.lock>0?T('右绕 ▷','Go RIGHT'):T('◁ 左绕','Go LEFT'))+(p.charge===3?T('  或松索按 '+b.dash+' 破索','  or release and burst '+b.dash):'')
 if(n.zap&&d>0)return T('雷灯！还剩 8 m 前松索','Lightning! Detach before 8 m')
 if(n.watch)return n.watch>0?T('向右摆  ▷  避开红灯','Steer RIGHT of the patrol'):T('避开红灯  ◁  向左摆','Steer LEFT of the patrol')
 if(n.ceiling)return T('塔尖！靠近时松索，按住 '+b.dive+' 下潜','Spire! Release near it. Hold '+b.dive+' to dive')
 if(n.span)return T('松索后按住 '+b.dive+' 踩板','Release, then hold '+b.dive+' to kick')
 if(n.kite)return T('松索后按住 '+b.glide+' 搭鸢','Release, then hold '+b.glide+' to ride')
 if(n.snow)return p.duck===n.i?T('已压低，过灯松索','Low enough. Release past the lamp'):T('雪墙  '+b.dive+' 俯冲，或'+(n.snow>0?'右绕 ▷':'◁ 左绕')+'借风','Snow  Dive '+b.dive+' or ride wind '+(n.snow>0?'RIGHT ▷':'◁ LEFT'))
 if(n.wind)return T('风口  按 '+b.dive+' 俯冲','Gust  Dive with '+b.dive)
 if(n.clock&&!p.bell&&(n.sprint||n.i<6)){
  let lamp=p.route.nodes.slice(p.idx,p.idx+2).find(t=>t.side&&t.i>p.last&&Math.floor(t.i/6)===Math.floor(n.i/6))
  if(lamp)return (lamp.side>0?T('右青灯 ▷','Teal RIGHT'):T('◁ 左青灯','Teal LEFT'))+T('  金弧续两秒','  Gold earns 2 s')
  if(p.charge===3&&n.sprint)return T('离索按 '+b.dash+' 穿云赶潮','Release and burst with '+b.dash)
 }
 if(n.leap)return T('长峡！金弧松手，错过就按 '+b.glide+' 展衣','Gulf! Release on gold or glide with '+b.glide)
 if(n.wheel&&a.rise>0)return T('轮灯上行，金弧加速','Rising wheel! Gold boosts speed')
 if(p.route.mode==='score'&&n.side)return T('偏向青灯拉索，金弧收灯','Steer toward the side lamp and release on gold')
 // 新动作一关只教一两个,教完留一段安静的路自己练
 const at=(id,from,to)=>p.route.id===id&&p.idx>=from&&p.idx<to
 if(at(0,0,4))return T('按住 '+b.hook+' 拉索，指针进金弧就松手','Hold '+b.hook+' to cast. Release as the needle enters gold')
 if(at(0,7,11))return T('松手后按住 '+b.glide+' 展衣缓降','After release hold '+b.glide+' to glide')
 if(p.route.id<3&&n.gate)return T('左右摆入门内','Steer between the pillars')
 if(at(1,0,6))return T('按住 '+b.push+' 加劲。每次新钩都要松开再按','Hold '+b.push+' for speed. Press again for each hook')
 if(at(1,14,24)&&p.charge===3)return T('三羽齐，松索后按 '+b.dash+' 穿云','Full feathers! Release then press '+b.dash+' to burst')
 if(at(2,0,6))return T('青灯在侧，出索前先向它横摆','Steer toward the teal side lamp before casting')
 if(at(2,17,25))return T('蹬索  松开 '+b.push+' 蓄力，金弧放手时再按','Rest '+b.push+' then tap it on gold for a kick')
 if(at(3,0,6))return T('连续金弧，连段分数最高八倍','Chain gold for up to 8× points')
 return ''
}
