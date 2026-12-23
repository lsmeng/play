import {flowHint} from './draft.mjs'
import {local,number} from './watch.mjs'
import {sounder} from './sounder.js'
import {bay} from './hold.mjs'
import {nav,clamp,need,layerTolerance,wholePercent,hasSupply} from './sim.mjs'
const mint='#a3ffde',danger='#ff8e74',white='#f5fff8'
export function map(canvas,g){
 const ctx=canvas.getContext('2d'),scale=canvas.width/400
 ctx.scale(scale,scale)
 // A smoothed bathymetric survey and marching-square contours.
 const elevations=[],step=4,ratio=g.radius/184,interval=g.drop?24:4
 for(let j=0;j<=100;j++)for(let i=0;i<=100;i++){
  let x=(i*step-200)*ratio,z=(j*step-200)*ratio
  let h=(g.floor(x,z)*2+g.floor(x+2,z)+g.floor(x-2,z)+g.floor(x,z+2)+g.floor(x,z-2))/6
  elevations.push(h)
  ctx.fillStyle='hsl(185 45% '+(19+h*(g.drop?.012:.57))+'%)';ctx.fillRect(i*4,j*4,4,4)
 }
 ctx.lineWidth=.62
 for(let j=0;j<100;j++)for(let i=0;i<100;i++){
  let k=j*101+i,a=[elevations[k],elevations[k+1],elevations[k+102],elevations[k+101]],corners=[[0,0],[1,0],[1,1],[0,1]]
  for(let z=Math.ceil(Math.min(...a)/interval);z<=Math.floor(Math.max(...a)/interval);z++){
   const h=z*interval
   ctx.beginPath();ctx.strokeStyle=z%3?'#8bc9bb50':'#add1cc94'
   let pen=false
   for(let q=0;q<4;q++){
    let b=(q+1)%4
    if((a[q]<h)===(a[b]<h))continue
    let f=(h-a[q])/(a[b]-a[q])
    const x=i+corners[q][0]*(1-f)+corners[b][0]*f,y=j+corners[q][1]*(1-f)+corners[b][1]*f
    if(pen)ctx.lineTo(x*4,y*4);else ctx.moveTo(x*4,y*4)
    pen=!pen
   }
   ctx.stroke()
  }
 }
 ctx.translate(200,200);ctx.scale(1/ratio,1/ratio)
 function circle(x,y,r,fill,outline){
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill()}if(outline){ctx.strokeStyle=outline;ctx.stroke()}
 }
 ctx.lineWidth=.65
 for(let i=-600;i<=600;i+=100){
  ctx.strokeStyle='#cdf5e829';ctx.beginPath();ctx.moveTo(i,-650);ctx.lineTo(i,650);ctx.moveTo(-650,i);ctx.lineTo(650,i);ctx.stroke()
 }
 for(let p of g.rocks)if(p.r>3.5)circle(p.x,p.z,p.r,'#05252b91')
 circle(0,0,g.radius,null,'#a3e8da77')
 for(let p of g.vents)circle(p.x,p.z,9,'#d5463080',danger)
 if(g.id===4){ctx.strokeStyle=white;ctx.lineWidth=2;ctx.strokeRect(-7,-45,14,90)}
 if(g.front!=null){ctx.fillStyle='#a54a2499';ctx.fillRect(-340,g.front,680,340-g.front)}
 for(let a of g.rings)circle(a.x,a.z,a.r,null,mint)
 ctx.scale(ratio,ratio)
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 14px Arial'
 for(let p of g.points){
  if(g.rescue&&!g.order.includes(p.index))continue
  if(!p.done&&p.kind!=='cache'&&(!local(g,nav(g,p))||p.index!==g.target))continue
  let c=p.done?'#779598':p.kind==='cache'?mint:white
  if(!g.echo&&p.kind==='maze'&&!p.done)continue
  let px=p.x/ratio,pz=p.z/ratio
  if(Math.hypot(p.x-g.x,p.z-g.z)<28*ratio){
   let sign=px>128?-1:1
   if(g.id===4&&p.index<4||g.id===12&&p.index<2)sign=p.index===0&&g.id===12||p.index===2?-1:1
   px+=32*sign;pz-=12
   ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(p.x/ratio,p.z/ratio);ctx.lineTo(px,pz);ctx.stroke()
   circle(p.x/ratio,p.z/ratio,2,c)
  }
  if(p.index===g.target)circle(px,pz,16,null,mint)
  circle(px,pz,11,c);ctx.fillStyle='#071f26';ctx.fillText(p.done?'✓':p.kind==='cache'?'+':p.kind==='box'?'◇':g.order.indexOf(p.index)+1,px,pz+.8)
 }
 ctx.fillStyle=white;ctx.fillText('N',0,-189);ctx.fillText('100 m',-164,177);ctx.fillRect(-188,188,100/ratio,2)
 ctx.translate(g.x/ratio,g.z/ratio);ctx.rotate(g.yaw);ctx.fillStyle=mint;ctx.beginPath();ctx.moveTo(0,-11);ctx.lineTo(8,9);ctx.lineTo(0,6);ctx.lineTo(-8,9);ctx.fill()
}
export function hud(canvas,g,en,touch,t,title,target,pingKey){
 let c=canvas.getContext('2d'),w=innerWidth,h=innerHeight,small=w<750||h<500,compact=w/h<1.24,unit=small?1:clamp(w/1390,.92,1.5)
 c.clearRect(0,0,w,h)
 let mid=w*.5,x=w*.032,y=h*.043,rad=Math.PI/180
 const text=(str,x,y,s=15,color=white,align='left',weight=550)=>{
  c.fillStyle=color;c.textAlign=align;c.font=weight+' '+Math.round(s*unit)+'px Arial, sans-serif'
  c.shadowColor='#001721';c.shadowBlur=4;c.fillText(str,x,y);c.shadowBlur=0
 }
 const line=(x,y,a,b,col=white,l=1)=>{c.strokeStyle=col;c.lineWidth=l;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
 let n=nav(g),speed=Math.hypot(g.vx,g.vy,g.vz)
 let d=(g.yaw/rad+360)%360
 let band=Math.min(w*.17,258*unit)
 const shade=c.createLinearGradient(0,0,0,140*unit)
 shade.addColorStop(0,'#011825aa');shade.addColorStop(1,'#01182500');c.fillStyle=shade;c.fillRect(0,0,w,140*unit)
 if(!small){
  for(let i=Math.round(d/5)-10;i<=Math.round(d/5)+10;i++){
   let q=mid+(i*5-d)*band/50
   line(q,y,q,y-(i%3?6:11)*unit,'#e2fff0b5',1.3)
   let a=(i*5+360)%360
   if(i%3===0&&Math.abs(q-mid)>33*unit)text(({0:'N',90:'E',180:'S',270:'W'})[a]||a,q,y+16*unit,12,'#d6f7ec','center')
  }
  text(String(Math.round(d)%360).padStart(3,'0')+'°',mid,y+19*unit,19,white,'center')
  line(mid,y-15*unit,mid,y+1,mint,3)
  text(title,x,y+9*unit,17)
  text((en?'Line ':'测线 ')+String(number(g.id)).padStart(2,'0')+'   /   '+g.order.filter(i=>g.points[i].done).length+' / '+g.order.length,x,y+33*unit,13,mint)
 }else{
  text(target+(local(g,n)?'  '+Math.round(n.d)+' m':''),x,27,14)
 }
 if(compact||small||touch){
  text(g.depth.toFixed(1)+' m   '+g.pressure.toFixed(2)+' MPa   '+speed.toFixed(1)+' m/s',x,small?50:104*unit,13)
  text('O₂ '+wholePercent(g.air)+(g.bottle?'% +34   ':'%    ')+(en?'CELL ':'电 ')+wholePercent(g.cell)+'%    '+(en?'HULL ':'艇 ')+wholePercent(g.hull)+'%',x,small?70:124*unit,13,Math.min(g.hull,g.air)<23?danger:mint)
 }
 let warning=g.heat>.1?(en?'HOT PLUME  /  Steer away':'高温羽流，立即绕行'):g.depth>g.limit?(en?'DEPTH LIMIT  /  Ascend':'超过耐压深度，立即上浮'):g.quake>0?(en?'SEISMIC WAVE':'地震波抵达'):g.air<24||g.hull<22?(hasSupply(g)?(en?'Locate a pod on chart':'请在航图选择补给舱'):(en?'No pods left':'补给舱已用完')):Math.hypot(g.x,g.z)>g.radius-8?(en?'Survey boundary':'已到测区边界'):''
 if(g.rescue&&g.points[2].done)text((en?'TAPE  ':'磁带  ')+wholePercent(g.payload)+'%',mid,h*.107,15,g.payload<55?danger:mint,'center')
 if(g.front!==null)warning=g.z< -50&&g.y<29?(en?'ASCEND   Debris ahead':'立即上浮，前方为碎屑带'):(en?'FRONT  ':'浊流前缘  ')+Math.round(g.front-g.z)+' m  ·  '+(en?'Boost north':'向北冲刺')
 if(warning)text(warning,mid,small?99:h*.153,16,danger,'center')
 sounder(c,g,n,en,touch,target,pingKey)
 if(g.tether){
  const u=mid,v=h*.61,r=Math.min(106*unit,.21*w)
  const slip=g.tether.slip
  c.fillStyle='#031923de';c.fillRect(u-r-5,v-21*unit,r*2+10,36*unit)
  text((en?'Tension':'拉力')+'  '+(slip>.08?(en?'HIGH':'过高'):(en?'OK':'正常')),u,v-4*unit,13,slip>.08?danger:white,'center')
  line(u-r,v+5,u+r,v+5,'#7f9997',3)
  line(u-r,v+5,u-r+2*r*clamp(g.tether.draw/6,0,1),v+5,slip>.08?danger:mint,5)
 }
 if(g.band){
  const u=small?w*.67:w*.805,v=h*(small?.546:.33),L=small?65:84*unit
  c.fillStyle='#001920c9';c.fillRect(u-L,v-21*unit,L*2,31*unit)
  text(flowHint(g,en),u,v,small?11:14,white,'center')
  line(u-L,v+10*unit,u-L+2*L*g.band.rate,v+10*unit,mint,4)
 }
 if(g.daily&&g.float){
  const a=nav(g,g.float)
  text((en?'Glider ':'翼标 ')+g.float.stage+'/3   '+Math.ceil(a.d)+' m  '+(a.delta>0?'→':'←')+' '+(a.y>0?'↑':'↓')+Math.round(Math.abs(a.y))+' m',w*.72,h*.33,14,mint,'center')
 }
 if(bay(g)||!local(g,n))return
 if(g.points[g.target].kind==='photo'){
  const r=Math.min(w,h)*.18
  for(let i of [-1,1])for(let j of [-1,1]){
   let u=mid+r*i,v=h*.5+r*.72*j
   line(u,v,u-i*r*.22,v,white,2);line(u,v,u,v-j*r*.22,white,2)
  }
  line(mid-r,h*.5+r*.8,mid-r+r*(g.eye?.lit||0)/2.4,h*.5+r*.8,(g.eye?.lit||0)>3.7?danger:mint,4)
 }
 if(g.points[g.target].kind==='layer'){
  const L=small?53:93*unit,H=small?48:62*unit
  c.save();c.translate(small?w-L-12:w*.79,small?h*.4:h*.37)
  c.fillStyle='#01171cd6';c.fillRect(-L,-H,2*L,2*H)
  for(let j=-2;j<=2;j++)line(-L,j*H*.33,L,j*H*.33,'#4c928573')
  const p=g.points[g.target],Y=v=>clamp((p.Y-v)*H/12,-H,H)
  c.beginPath();c.strokeStyle=mint;c.lineWidth=2
  for(let i=-80;i<=80;i++){
   const a=g.time+i/10
   c.lineTo(i*L/80,Y(p.Y+6*Math.sin(a*(p.index?.245:.173))+(p.index?1.8*Math.sin(.48*a):0)))
  }
  c.stroke();line(0,-H,0,H,white)
  line(-L,Y(g.y),L,Y(g.y),Math.abs(n.y)<=layerTolerance(p)?mint:danger,3)
  text(en?'SHOAL   +8 s':'鱼层预报  +8 s',0,-H-8,13,mint,'center');c.restore()
 }
 const f=h/(2*Math.tan(Math.PI/6)),z=n.d*Math.cos(n.delta)*Math.cos(n.ang)
 let dz=Math.hypot(n.x,n.z)*Math.cos(n.delta),depth=dz*Math.cos(g.pitch)+n.y*Math.sin(g.pitch)
 let X=mid+Math.hypot(n.x,n.z)*Math.sin(n.delta)*f/Math.max(.01,depth),Y=h*.5-(n.y*Math.cos(g.pitch)-dz*Math.sin(g.pitch))*f/Math.max(.01,depth)
 const off=depth<0||X<w*.085||X>w*.915||Y<h*.13||Y>h*.697
 if(off){
  X=depth<0?(n.delta>0?w*.87:w*.13):clamp(X,w*.13,w*.87);Y=clamp(depth<0?h*.43:Y,h*.26,h*.62)
 }
 c.save();c.translate(X,Y)
 let s=unit*(off?10:13),color=need(g,n)==='ready'?mint:white
 c.shadowColor='#011d25';c.shadowBlur=4
 if(off){
  c.rotate(depth<0?(n.delta>0?0:Math.PI):Math.atan2(Y-h*.5,X-mid))
  line(-s,-s,0,0,color,3);line(-s,s,0,0,color,3)
 }else{
  c.rotate(Math.PI/4)
  for(let a of [-1,1])for(let b of [-1,1]){
   line(s*a,s*b,s*.32*a,s*b,color,2);line(s*a,s*b,s*a,s*.32*b,color,2)
  }
 }
 c.restore()
 if(!small){
  let top=off?Y+32*unit:Y-(n.d<18?55:39)*unit;if(!off&&g.points[g.target].free)top-=31*unit
  let anchor=X
  if(!off&&(n.d<19||['follow','photo'].includes(g.points[g.target].kind)&&n.d<33)){
   let sign=X>mid?-1:1
   anchor=clamp(X+sign*unit*(g.target===4?219:150),w*.14,w*.86)
   line(X+sign*17*unit,Y-9*unit,anchor-sign*56*unit,top,'#c0fce88c')
  }
  top=clamp(top,small?100:118*unit,h*.72)
  let tag=target+'   '+Math.round(n.d)+' m'
  c.font='550 '+Math.round(15*unit)+'px Arial, sans-serif'
  let tw=c.measureText(tag).width
  c.fillStyle='#00191caa';c.fillRect(anchor-tw/2-6,top-16*unit,tw+12,21*unit)
  text(tag,anchor,top,15,color,'center')
  if(Math.abs(n.y)>4)text((n.y>0?'↑ ':'↓ ')+Math.round(Math.abs(n.y))+' m',anchor,top+17*unit,12,mint,'center')
 }
 if(g.float){
  const b=nav(g,g.float)
  if(g.float.stage>1){
   const remain=Math.ceil(g.float.expires-g.time)
   text((en?'GLIDER ':'翼标接力 ')+g.float.stage+'/3    '+remain+' s    '+(b.delta>0?'→':'←')+' '+(b.y>0?'↑':'↓')+Math.round(Math.abs(b.y))+' m',mid,h*.215,small?13:17,remain<=4?'#ffb282':mint,'center')
  }
  if(Math.abs(b.delta)<1.2&&Math.abs(b.ang)<.8){
   const u=clamp(mid+Math.tan(b.delta)*f*Math.cos(g.pitch+b.ang),65,w-65),v=clamp(h*.5-Math.tan(b.ang)*f,h*.15,h*.72)
   if(Math.abs(u-X)>72*unit||Math.abs(v-Y)>72*unit)
    text((en?'Wing ':'翼标 ')+Math.ceil(b.d)+' m',u,v+25*unit,13,mint,'center')
  }
 }
 if(['edge','orbit'].includes(g.points[g.target].kind)&&n.d<45){
  const a=g.arcs?.[g.target],current=Math.floor((Math.atan2(-n.x,n.z)/Math.PI+1)*12)%24
  let u=w*.19,v=h*.41,r=small?42:58*unit
  c.fillStyle='#021c24ad';c.beginPath();c.arc(u,v,r+9,0,Math.PI*2);c.fill()
  for(let i=0;i<24;i++){
   c.beginPath()
   c.arc(u,v,r-2,(i-6)*Math.PI/12+.018,(i-5)*Math.PI/12-.018)
   c.lineWidth=i===current?12:6;c.strokeStyle=i===current?white:a?.[i]===1?mint:'#477177';c.stroke()
  }
  text(Math.hypot(n.x,n.z).toFixed(1)+' m',u,v,small?12:17,white,'center')
  text(g.burst?'14 – 16':'9 – 16',u,v+17*unit,11,g.burst?danger:mint,'center')
  if(g.id===9)text((g.burst?(en?'VENT ':'喷发 '):(en?'SURGE IN ':'距喷发 '))+Math.ceil((g.burst?17:11)-g.time%17)+' s',u,v+r+27*unit,13,g.time%17>8?danger:mint,'center')
 }else if(g.work>0){
  c.strokeStyle=mint;c.lineWidth=5;c.beginPath();c.arc(X,Y,24*unit,-1.57,6.28*g.work-1.57);c.stroke()
 }
 if(g.echo>0){
  let a=clamp(g.echo/2,0,1);c.globalAlpha=a
  let labels=[],keepout=[{x:X,y:Y},{x:X,y:Y-46*unit}]
  for(let obj of [...g.points,...g.vents]){
   if(obj.kind&&obj.kind!=='cache')continue
   if(obj.done||obj.index===g.target)continue
   let b=nav(g,obj)
   if(Math.abs(b.delta)>1||Math.abs(b.ang)>.4||(!obj.kind&&b.d>86))continue
   let x=mid+Math.tan(b.delta)*f,y=h*.5-Math.tan(b.ang)*f
   if(x<w*.1||x>w*.9||y<h*.18||y>h*.68)continue
   labels.push({x,y,b,obj})
  }
  for(let {x,y,b,obj} of labels.sort((a,b)=>a.b.d-b.b.d)){
   if(keepout.some(p=>Math.abs(p.x-x)<102*unit&&Math.abs(p.y-y)<31*unit))continue
   text((obj.kind?(obj.kind==='cache'?'+':obj.kind==='box'?'◇':g.order.indexOf(obj.index)+1):'∆')+'  /  '+Math.round(b.d)+' m',x,y,14,obj.kind?mint:danger,'center')
   keepout.push({x,y})
   if(keepout.length>=(small?4:8))break
  }
  c.globalAlpha=1
 }
 if(!small&&w/h>=1.24){
  let cx=w*.92,cy=h*.45
  for(let j=-4;j<=4;j++){
   let yy=cy+j*15*unit
   line(cx-(j%2?5:12)*unit,yy,cx,yy,'#ffffffb8')
  }
  line(cx-21*unit,cy,cx+2,cy,mint,2)
  text((g.y-g.floor(g.x,g.z)).toFixed(1)+' m',cx-28*unit,cy+4*unit,13,white,'right')
  text(en?'ALT':'离底',cx-28*unit,cy-12*unit,11,mint,'right')
 }
}
