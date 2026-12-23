// Water moves in ribbons, fixed to a heading at entry. There is no waypoint input.
const {hypot,sin,cos,abs}=Math
export function draft(g,dt,n,boost,emit){
 const biome=g.id
 if(![0,1,3].includes(biome)||g.daily||g.rescue)return
 let b=g.band
 if(!b&&n.d>(biome===3?49:72)&&g.time>=(g.bandAt||20)&&g.thrust){
  // A passing pod crosses the bow. Freezing the heading keeps the player free to peel off.
  const a=g.yaw+sin(g.time*.1)*(biome===3?.13:.27)
  g.band=b={x:g.x,z:g.z,a,t:0,length:biome===1?37:biome===3?41:29,rate:0,held:0}
 }
 if(!b)return
 const s=sin(b.a),c=cos(b.a)
 const ice=biome===1,fish=biome===3
 b.t+=dt
 const across=(g.x-b.x)*c+(g.z-b.z)*s
 const u=(g.x-b.x)*s-(g.z-b.z)*c
 const bend=x=>ice?7*sin(.036*x):fish?3*sin(x*.057):10*sin(x*.055)
 const y=x=>ice?10+3.5*sin(x*.068):fish?22+6*sin(.056*x+b.t*.25):g.floor(g.x,g.z)+6
 const target=ice?Math.max(u+17,Math.min(u+29,20+b.t*2.58)):u
 b.offset=bend(target)-across
 b.depth=y(target)
 b.dx=b.x+s*target+c*bend(target)
 b.dz=b.z-c*target+s*bend(target)
 b.along=u
 b.line=bend(u)
 b.vertical=b.depth-g.y
 const tight=fish?2.7:ice?4:3.7
 const enter=abs(b.offset)<(ice?7:5)&&abs(b.vertical)<tight
 const ok=!b.scattered&&enter&&cos(g.yaw-b.a)>.72&&!boost&&(ice?!g.light&&!g.echo:fish?!g.light:g.light)&&g.thrust
 b.rate=Math.max(0,Math.min(1,b.rate+(ok?.85:-.55)*dt))
 if(ok)b.held+=dt
 if(!b.won&&b.held>4){
  g.drafts=(g.drafts||0)+1;b.won=true
  g.cell=Math.min(100,g.cell+9)
  emit('ride')
 }
 if(n.d<35||b.t>b.length||Math.abs(across)>(fish?13:38)||u< -9){
  g.band=null;g.bandAt=g.time+(ice?34:fish?4:38)
 }
}
export function flowHint(g,en){
 const a=g.band
 if(!a)return ''
 const t=(x,y)=>en?y:x
 const label=g.id===1?t('鲸尾','Wake'):g.id===3?t('鱼层','Shoal'):t('礁流','Reef')
 if(a.scattered)return t('冲流 ','Surge ')+Math.ceil(a.length-a.t)+' s'
 if(g.id===3&&a.won&&g.echo<=5&&a.rate>.5&&g.cell>=9)return t('声呐惊散　冲流 7 秒','Ping to surge 7 s')
 const x=a.offset,v=a.vertical
 const cmd=g.id===0&&!g.light?t('开灯','Lamp on'):g.id!==0&&g.light?t('熄灯','Lamp off'):g.id===1&&g.echo?t('静默','Silence'):Math.cos(g.yaw-a.a)<.72?t('转回','Turn back'):abs(v)>2.5?(v>0?'↑ ':'↓ ')+Math.round(abs(v))+' m':abs(x)>4?(x>0?'→ ':'← ')+Math.round(abs(x))+' m':t('保持','Hold')
 return label+'   '+cmd+'   ×'+(1+a.rate*1.22).toFixed(1)
}
