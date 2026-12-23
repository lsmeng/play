import {listen,local} from './watch.mjs'
import {nav,clamp,sonarCost} from './sim.mjs'
const {sin,cos,PI,hypot}=Math
const sea='#a3ffde',foam='#f3fff9',hot='#ff9679'
export function sounder(c,g,n,en,touch,target,pingKey='Q'){
 const w=innerWidth,h=innerHeight,tiny=w<750||h<520,s=Math.min(w/1380,h/800)
 const near=local(g,n),sector=listen(g,n),pair=g.rings
 const R=tiny?Math.min(66,w*.16,h*.137):Math.min(147,114*s)
 const x=tiny?R+14:w*.037+R,y=tiny?Math.min(h*.41,101+R+21):h*.41
 const m=(!g.id&&!g.rescue&&!g.points[0].done)?null:g.hunter,b=m&&nav(g,m),threat=m&&b.d<57,alarm=threat&&m.mode==='hunt'
 const font=tiny?12:Math.max(13,Math.round(15*s))
 c.save();c.translate(x,y)
 function label(t,Y,col=foam,dx=0,size=font){
  c.font='600 '+size+'px Arial,sans-serif';c.textAlign='center'
  c.shadowColor='#001111';c.shadowBlur=4
  c.fillStyle=col;c.fillText(t,dx,Y);c.shadowBlur=0
 }
 function ring(x,y,r,col,l=1,fill=false){
  c.beginPath();c.arc(x,y,r,0,2*PI)
  if(fill){c.fillStyle=col;c.fill()}else{c.strokeStyle=col;c.lineWidth=l;c.stroke()}
 }
 const operating=!near||threat
 const grad=c.createRadialGradient(0,12,0,0,12,R*1.95)
 grad.addColorStop(0,'#001623e6');grad.addColorStop(.67,'#001623ac');grad.addColorStop(1,'#00162300')
 if(operating){c.fillStyle=grad;c.fillRect(-2*R,-2*R,4*R,4.3*R)}
 if(operating){
  const range=near?62:Math.max(78,...pair.map(a=>a.r*1.25),pair.length?0:185)
  const k=R/range
  c.save()
  ring(0,0,R,'#031c20d9',1,true);c.clip()
  for(let j=1;j<=4;j++)ring(0,0,j*R/4,'#a5edd635')
  for(let i=0;i<36;i++){
   c.rotate(PI/18);c.fillStyle='#bbfff778';c.fillRect(0,-R,1,i%3?3:8)
  }
  c.rotate(-g.yaw)
  if(!near&&sector!=null){
   c.save();c.rotate(sector-PI/2)
   c.beginPath();c.moveTo(0,0);c.arc(0,0,R,-PI/6,PI/6);c.closePath()
   c.fillStyle='#8effbb30';c.fill();c.lineWidth=2;c.strokeStyle='#a3ffde7c';c.stroke();c.restore()
  }
  for(let v of g.vents)ring((v.x-g.x)*k,(v.z-g.z)*k,Math.max(1.6,8*k),hot,1,true)
  for(let o of g.near||[])if(o.y+o.h>g.y-1)ring((o.x-g.x)*k,(o.z-g.z)*k,Math.max(1.4,o.r*k),'#739993',1,true)
  if(!near)pair.forEach((a,i)=>{
   let X=(a.x-g.x)*k,Z=(a.z-g.z)*k
   const last=i===pair.length-1,col=last?foam:sea
   c.setLineDash(last?[]:[4,2])
   ring(X,Z,a.r*k,col,last?2:1.6);c.setLineDash([]);ring(X,Z,2.5,col,1,true)
   if(last&&g.time-a.t<1)ring(X,Z,a.r*k*(g.time-a.t),sea)
  })
  if(threat)ring(b.x*k,b.z*k,4.6,alarm?hot:foam,1,true)
  if(g.bait&&g.time-g.bait.t<(g.bait.loop?30:11))ring((g.bait.x-g.x)*k,(g.bait.z-g.z)*k,6,sea)
  c.restore()
  ring(0,0,R,alarm?hot:'#befbebac',1.4)
  c.fillStyle=foam;c.beginPath();c.moveTo(0,-9);c.lineTo(-5,6);c.lineTo(0,4);c.lineTo(5,6);c.fill()
  if(!tiny)label(target,-R-14)
  let a=pair.at(-1)
  if(a&&!near)label('↔ '+Math.round(a.r)+' m     '+(a.h>g.y?'↑ ':'↓ ')+Math.round(Math.abs(a.h-g.y))+' m',R+font+10,foam)
 }
 const txt=(a,b)=>en?b:a
 const Y=(operating?R+(pair.length&&!near?font+9:0):-R)+font+10
 if(!tiny||operating){
  const loud=g.noise>45
  const text=(g.hush?txt('静航','HUSH'):txt('自噪','NOISE'))+' '+g.noise+'    '+(g.echo>5?pingKey+' '+Math.ceil(g.echo-5)+'s':g.blackout?'×':g.light?txt('灯亮','LIT'):txt('暗航','DARK'))
  if(tiny||!operating){c.fillStyle='#00151bc2';c.fillRect(-R*.88,Y-font-2,1.76*R,font+7)}
  label(text,Y,loud?hot:sea,0,Math.max(11,font-1))
 }
 if(threat&&!alarm){
  const side=Math.abs(b.delta)<.5?'↑':Math.abs(b.delta)>2.58?'↓':b.delta>0?'→':'←'
  const msg=side+' '+Math.round(b.d)+' m   '+({hunt:txt('追来','CLOSING'),drift:txt('游弋','ROAM'),lure:txt('追声','BAITED'),flee:txt('退避','FLEE')})[m.mode]
  c.font='600 '+font+'px Arial,sans-serif'
  const l=c.measureText(msg).width+20
  const X=tiny?0:R+22+l/2,A=tiny?-R-11:font*.4
  c.fillStyle=alarm?'#461e15ed':'#021a22dc';c.fillRect(X-l/2,A-font-5,l,font+13)
  c.fillStyle=alarm?hot:sea;c.fillRect(X-l/2,A-font-5,3,font+13)
  label(msg,A,alarm?hot:foam,X)
 }
 c.restore()
}
export function instruction(g,n,touch,en){
 const say=(a,b)=>en?b:a
 const ping=touch?say('声呐','Ping'):'Q',move=touch?say('左摇杆','Stick'):'W',turn=touch?say('拖动','Drag'):say('拖动或 ← →','Drag or ← →')
 if(g.hunter?.mode==='hunt'&&nav(g,g.hunter).d<30)return say('转向来影开灯逼退，或关灯静航','Aim the lamp at it, or go dark and quiet')
 if(g.blackout)return say('借流向北，松手静漂','Ride north and coast')
 if(g.front!==null)return say('加力冲刺，向北爬升','Boost north and climb')
 if(local(g,n))return !g.lock?(touch?say('点对准，再推摇杆','Face, then thrust'):say('F 近距对准　W 推进','F align nearby   W thrust')):move+say(' 推进   松手减速',' thrust   Release to brake')
 if(g.cell<sonarCost(g))return say('熄灯回充，扇区内搜索','Go dark to recharge. Search inside the fan')
 if(g.noise>45)return say('自噪盖住水听器，松开加力','Ease off boost to listen')
 const a=g.rings.at(-1)
 if(!a)return ping+say(' 测距   扇区是粗略方向，尖端朝上',' range   Search the fan, bow up')
 if(g.rings.length===1&&hypot(g.x-a.x,g.z-a.z)<clampRange(a.r))return (touch?say('横推摇杆','Strafe'):say('按 A 或 D 横移','A / D strafe'))+'  '+Math.ceil(clampRange(a.r)-hypot(g.x-a.x,g.z-a.z))+' m'
 if(g.rings.length===1)return ping+say(' 再测   看两圆交点',' again   Find the crossing')
 if(g.time-g.rings.at(-1).t>12&&g.thrust&&Math.abs(n.delta)<.65)return ''
 return turn+say(' 转向扇区内的交点　',' to the crossing   ')+move+say(' 推进',' thrust')
}
const clampRange=r=>clamp(r*.22,14,42)
