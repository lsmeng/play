// 头一分钟:开场两件器物的字、手势、灯光和对上以后的那一下。只有 s.first 的盘面会用到。
import * as T from 'three'
import {M,V,PI,tau,mesh,group,canvasMap,rng} from './shop.js'
const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}

export function lines(i,won,L){
 if(i===0)return won?
  '<small>'+L('遗物监测局|RELIC BUREAU')+'</small><h2>'+L('回潮档案|The Returning Tide')+'</h2><p>'+L('今晚是我第一次值夜。<br>三年前的交班簿上，为什么有我的签名？|My first night here. Why is my name in a log signed three years ago?')+'</p>':
  '<p>'+L('转动外圈，让玉星对准金针|Turn the ring. Bring the star to the pointer.')+'</p>'
 return '<p>'+(won?L('匣子里是十三号值班牌。<br>三年前，它就是我的。|Badge 13.<br>Three years ago, it was mine.'):L('转动一只，<br>另一只也跟着转。<br>让玉针都朝上。|Turn one wheel,<br>another turns with it.<br>Point every needle up.'))+'</p>'
}

// 头一件在暗处,对上才来灯:先冲亮一下再稳住
export function dim(s,i,cover,u){
 if(cover||!s.first||i!==0)return 1
 return u<=0?.13:.66+.6*Math.exp(-u*1.5)
}

let halo
const flare=(p,color,size)=>{
 halo??=canvasMap(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#fff');g.addColorStop(.16,'#ffffffb0');g.addColorStop(.42,'#ffffff38');g.addColorStop(1,'#fff0')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 const m=mesh(p,new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({map:halo.clone(),color,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}))
 m.userData.live=true;m.renderOrder=5;return m
}
const glint=(p,color,r,w)=>{
 const m=mesh(p,new T.RingGeometry(r-w,r,96),new T.MeshBasicMaterial({color,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))
 m.userData.live=true;m.renderOrder=4;return m
}

// 三圈铜环离开底盘,绕着太阳各转各的;底盘上的星一颗颗升起来
export function armillary(plate,small=false){
 const g=group(plate);g.userData.live=true
 const light=new T.PointLight(small?0x7fffe0:0xffc27a,0,9,1.6);light.position.set(0,0,small?1.5:1.35);g.add(light)
 const core=flare(g,new T.Color(1.5,.86,.36),small?5.5:6.4),wave=glint(g,new T.Color(.5,1.5,1.25),1,.05),wave2=glint(g,new T.Color(1.5,1.05,.5),1,.03)
 const n=small?70:190,r=rng(913),seeds=Array.from({length:n},()=>{const a=r()*tau,q=Math.sqrt(r());return {a,q:q*2.35,delay:r()*1.1,up:.5+r()*2.5,out:r()**2*2.1,s:.012+r()**3*.034,w:(r()-.4)*.35,p:r()*tau}})
 const stars=[0,1].map(k=>{const m=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),k?M.light:M.lamp,Math.ceil(n/2));m.frustumCulled=false;m.userData.live=true;m.visible=false;g.add(m);return m})
 const mat=new T.Matrix4(),axis=V(),q=new T.Quaternion(),z=V(0,0,1),lift=1.18
 // 没对上之前,金针和玉星一呼一吸
 const mark=small?null:glint(g,new T.Color(1.5,1.1,.5),.42,.035);mark?.position.set(0,2.5,.42)
 // 潮轮:哪枚玉针到了顶,哪枚就亮;三枚都亮,停一拍再开
 const tips=small?[[-1.037,.585],[0,-1.166],[1.037,.585]].map(([x,y])=>{const m=flare(g,new T.Color(.5,1.6,1.3),1.15);m.position.set(x,y+.7,.62);m.userData.k=0;return m}):[]
 return {
  tips(d,t,won,u){tips.forEach((m,j)=>{const at=Math.abs(d[j]-12*Math.round(d[j]/12))<.09;m.userData.k+=((at?won?1:.5:0)-m.userData.k)*.16;m.material.opacity=m.userData.k*(u>.3?Math.max(0,1-(u-.3)*2):1);m.scale.setScalar((won?1.5:1)+.1*Math.sin(t*5))})},
  ring(a,j,d,t,u){
   if(u<=0){
    // 外圈隔一会儿自己往金针那边探一下,又被弹簧拉回来
    if(j===0){const k=(t%2.6)/2.6,e=k<.3?Math.sin(k/.3*PI)**2:0;if(Math.abs(d[0]-11)<.02)a.rotation.z-=.05*e}
    return
   }
   const e=ease((u-.12)/1.7),spin=[.16,-.34,.62][j]*Math.max(0,u-.1)*e
   const tilt=[.33,.6,1.02+.16*Math.sin(u*.9)][j]*e,w=[.21,-.33,.5][j]*u+[.6,2.5,4.4][j]
   axis.set(Math.cos(w),Math.sin(w),0)
   q.setFromAxisAngle(axis,tilt)
   a.quaternion.setFromAxisAngle(z,-tau*d[j]/12+spin).premultiply(q)
   a.position.z=.061+j*.062+(lift-.061-j*.062)*e
  },
  sun(o,t,u){
   const e=ease((u-.05)/1.3)
   if(mark){mark.material.opacity=u<=0?.35+.3*Math.sin(t*3.4):0;mark.scale.setScalar(1+.07*Math.sin(t*3.4))}
   if(o){o.position.z=.18+(lift-.18)*ease((u-.12)/1.7);o.rotation.z=t*.044+u*.5}
   light.intensity=(small?16:22)*e*(1+.45*Math.exp(-u*2))
   core.position.z=small?.72:lift+.3;core.material.opacity=e*(small?.3:.42)*(.62+.05*Math.sin(t*5)+1.1*Math.exp(-u*1.7))
   for(const [m,d0,k] of [[wave,0,3.1],[wave2,.16,2.5]]){
    const x=(u-d0)/1.15;m.visible=x>0&&x<1
    if(m.visible){m.scale.setScalar(.3+k*(1-(1-x)**3)*1.25);m.material.opacity=.9*(1-x)**2;m.position.z=.45+x*.4}
   }
   for(const m of stars)m.visible=u>0
   if(u>0)seeds.forEach((b,j)=>{
    const x=ease((u-b.delay)/2.1),R=b.q+b.out*x,a=b.a+b.w*u*x
    const size=b.s*Math.min(1,x*4)*(.72+.28*Math.sin(t*3+b.p))
    mat.makeScale(size,size,size).setPosition(R*Math.sin(a),R*Math.cos(a),.02+b.up*x+.05*Math.sin(t+b.p))
    stars[j%2].setMatrixAt(j>>1,mat)
   })
   for(const m of stars)m.instanceMatrix.needsUpdate=true
  }
 }
}
// 三只轮子咬着一起越转越快,再慢下来匀速走
export const spin=(j,u)=>(j===1?1:-1)*(u<=0?0:2.6*(u-(1-Math.exp(-1.5*u))/1.5)*Math.exp(-.28*u)+.3*u)

// 航标点亮:一圈光推开水面,灯开始扫海
export function beacon(p,x,y,n,was,s){
 const g=group(p,x,y,.2);g.userData.live=true
 const wave=glint(g,new T.Color(1.5,1.05,.5),1,.09),glow=flare(g,new T.Color(1.5,.95,.42),1.9)
 const fan=new T.Shape();fan.moveTo(0,0);fan.lineTo(-.34,2.1);fan.lineTo(.34,2.1);fan.closePath()
 const geo=new T.ShapeGeometry(fan),c=[];for(let k=0;k<geo.attributes.position.count;k++){const f=geo.attributes.position.getY(k)>1?0:1;c.push(1.5*f,f*.86,f*.3)}
 geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
 const beam=mesh(g,geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}),0,0,.12)
 beam.userData.live=true;beam.renderOrder=4;let since=was>n?-9:null,cut=null
 return (v,t)=>{
  const lit=v[1]>n;if(!lit)since=null;else if(since===null)since=t
  // 靠岸就断电:灯挣扎两下灭掉
  if(!s.won)cut=null;else cut??=t
  const c=cut===null?0:t-cut-.9,on=c<=0?1:c<.7?(Math.sin(c*38)>0?.75:.12):0
  const u=lit?t-since:0,x=u/1.3
  wave.visible=lit&&x<1;if(wave.visible){wave.scale.setScalar(.25+1.7*(1-(1-x)**3));wave.material.opacity=.95*(1-x)**2}
  glow.visible=beam.visible=lit&&on>0
  glow.material.opacity=lit?.5+.9*Math.exp(-u*2)+.05*Math.sin(t*6):0;glow.material.opacity*=on;glow.position.z=.2
  beam.material.opacity=.85*Math.min(1,u)*on;beam.rotation.z=-t*.85-n*2.4
 }
}

// 手势:沿着该走的弧线滑一遍,或在该点的地方点一下。人一动手就收
let plan=null,key=''
export function hand(svg,{s,i,d,root,xy,view,suggest,idle,on,back}){
 const wait=i===0?.5:i===6&&s.first?.8:i===6?s.moves?2:1:i===9?2.4:s.moves<2?2.6:7
 if(!on||idle<wait){svg.style.opacity=0;return}
 const k=i+'/'+s.moves+'/'+s.v;if(k!==key){key=k;plan=suggest(s)}
 if(!plan){svg.style.opacity=0;return}
 const [track,flow,g]=svg.children,f=((idle-wait)%2.3)/2.3
 const at=(r,a,c=[0,0],z=.35)=>xy(root.localToWorld(V(c[0]+r*Math.sin(a),c[1]+r*Math.cos(a),z)))
 const draw=(pts,e)=>{
  const a=pts.at(-1),b=pts.at(-3)||pts[0],u=Math.atan2(a.y-b.y,a.x-b.x),w=q=>(a.x+15*Math.cos(u+q)).toFixed(1)+' '+(a.y+15*Math.sin(u+q)).toFixed(1)
  const line='M'+pts.map(o=>o.x.toFixed(1)+' '+o.y.toFixed(1)).join('L')
  track.setAttribute('d',line+'M'+w(2.55)+'L'+a.x.toFixed(1)+' '+a.y.toFixed(1)+'L'+w(-2.55));flow.setAttribute('d',line)
  flow.setAttribute('pathLength',1);flow.style.strokeDasharray=e.toFixed(3)+' 2'
 }
 let p,press=1
 if(i<9){
  const [j,n]=plan,c=i===0?[0,0]:[[-1.037,.585],[0,-1.166],[1.037,.585]][j],r=i===0?2.139-j*.609:.66
  const from=(s.v[j]>6?s.v[j]-12:s.v[j])*tau/12,to=from+n*tau/12,pts=[]
  for(let m=0;m<=24;m++)pts.push(at(r,from+(to-from)*m/24,c))
  const e=ease((f-.16)/.56);p=at(r,from+(to-from)*e,c)
  draw(pts,e)
  press=f>.1&&f<.8?.86:1
 }else if(i===9&&!s.locked){
  // 连星仪:从亮着的星往下连一颗
  const spot=id=>{const h=view.hits.find(o=>o.id===id);return h&&xy(h.a.getWorldPosition(V()))},A=spot(s.v.at(-1)),B=spot(plan[0]);if(!A||!B)return
  const e=ease((f-.16)/.56),mix=q=>({x:A.x+(B.x-A.x)*q,y:A.y+(B.y-A.y)*q});p=mix(e);draw([0,.25,.5,.75,1].map(mix),e);press=f>.1&&f<.8?.86:1
 }else if(i===9&&!back){
  track.setAttribute('d','');flow.setAttribute('d','')
  const q=document.querySelector('#repeat').getBoundingClientRect();p={x:q.x+q.width*.6,y:q.y+q.height*.55};press=(f*2)%1<.3?.8:1
 }else{
  track.setAttribute('d','');flow.setAttribute('d','')
  const h=view.hits.find(o=>o.id===plan[0]);if(!h)return
  p=xy(h.a.getWorldPosition(V()));press=(f*2)%1<.3?.8:1
 }
 g.setAttribute('transform','translate('+p.x.toFixed(1)+' '+p.y.toFixed(1)+')scale('+press+')')
 g.classList.toggle('down',press<1)
 svg.style.opacity=f<.07?f/.07:f>.93&&i<20&&!s.locked?(1-f)/.07:1
}
