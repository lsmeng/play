import * as T from 'three/webgpu'
import {lighting,film,resize,puffs} from './light.js'
import {stations,open,stage,tide,quote,links,byId} from './sim.js'
import {flight,spray,boat,V,Batch,geom,track,train,cab,island,vistas,PIECES,piece,semaphore,catchOfDay} from './models.js'
const canvas=document.querySelector('#sea'),scene=new T.Scene(),cam=new T.PerspectiveCamera(46,1,.08,5200),low=JSON.parse(window.__saveStore.setup||"{}").quality===1||JSON.parse(window.__saveStore.setup||"{}").quality!==2&&(matchMedia('(pointer:coarse)').matches||innerWidth<760)
export const view={cam:'map',yaw:0,angle:1,zoom:1,x:0,z:0,side:0}
let flock,foam,boats=[],R,width=0,height=0,cache={},signals=[],models=[],room,ghost
const touch=new Map(),pt=e=>[e.clientX,e.clientY],span=()=>{let [a,b]=touch.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
let bound=(a,x,y)=>Math.max(x,Math.min(y,a))
export async function init(){
 R=new T.WebGPURenderer({canvas,forceWebGL:location.search.includes('gl=1')||!navigator.gpu})
 try{await R.init()}catch(e){R=new T.WebGPURenderer({canvas,forceWebGL:true});await R.init()}
 await lighting(scene,low)
 console.log('Renderer',R.backend.isWebGPUBackend?'WebGPU':'WebGL2',low)
 scene.userData.horizon=vistas();scene.add(scene.userData.horizon);flock=flight();scene.add(flock);foam=spray();scene.add(foam)
 for(let i=0;i<12;i++){let o=boat(i);boats.push(o);scene.add(o)}
 models=[train(0),train(1)];room=cab();room.visible=false;scene.add(room)
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onpointerdown=e=>{if(view.film)return;touch.set(e.pointerId,pt(e));canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{
  if(view.laying)return
  let a=touch.get(e.pointerId);if(!a)return
  let d=touch.size===2?span():0,dx=e.clientX-a[0],dy=e.clientY-a[1]
  touch.set(e.pointerId,pt(e))
  if(d)view.zoom=bound(view.zoom*d/span(),.14,1.72)
  if(e.buttons===2||d){
   let k=view.zoom*920/innerWidth*(d?.5:1)
   view.x=bound(view.x-k*(dx*Math.cos(view.yaw)+dy*Math.sin(view.yaw)),-400,400)
   view.z=bound(view.z-k*(dy*Math.cos(view.yaw)-dx*Math.sin(view.yaw)),-240,240)
  }else if(view.cam==='map'){view.yaw-=dx*.006;view.angle=bound(view.angle+dy*.005,.23,1.54)}
  else view.side-=dx*.006
 }
 canvas.onpointerup=canvas.onpointercancel=e=>touch.delete(e.pointerId)
 canvas.onwheel=e=>{view.zoom=bound(view.zoom*Math.exp(e.deltaY*.001),.14,1.72)}
}
// Screen position of a point in the world, in CSS pixels.
export function spot(x,y,z){let p=new V(x,y,z).project(cam);return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2,p.z]}
// The island under the pointer, or the nearest one within reach.
export function nearest(s,x,y,reach){
 let best=null
 stations.forEach((n,i)=>{
  if(!open(s,i))return
  let [u,v]=spot(n[2],n[4]+3,n[3]),d=Math.hypot(u-x,v-y)
  let b=document.querySelector('#marks [data-act="s'+i+'"]')?.getBoundingClientRect()
  if(b?.width)d=Math.min(d,Math.hypot(Math.max(b.left-x,0,x-b.right),Math.max(b.top-y,0,y-b.bottom)))
  if(d<reach&&(!best||d<best.d))best={i,d,x:u,y:v}
 })
 return best
}
// While dragging from an island, lean towards a neighbour that can take rail.
export function snap(s,from,x,y,reach){
 let [ox,oy]=spot(stations[from][2],stations[from][4]+3,stations[from][3]),len=Math.hypot(x-ox,y-oy),best=null
 for(let id of links){
  if(!id.includes(String(from)))continue
  let j=+id.replace(String(from),'');if(!open(s,j)||byId(s,id))continue
  let [u,v]=spot(stations[j][2],stations[j][4]+3,stations[j][3]),far=Math.hypot(u-ox,v-oy),d=Math.hypot(u-x,v-y)
  let turn=Math.abs(Math.atan2((x-ox)*(v-oy)-(y-oy)*(u-ox),(x-ox)*(u-ox)+(y-oy)*(v-oy)))
  let near=d<reach||turn<.5&&len>far*.42
  let score=d<reach?d*.5:d
  if(near&&(!best||score<best.score))best={id,j,score,x:u,y:v}
 }
 return best
}
let mist,cloud=[],owed=new Map()
function steam(s,delta,time){
 if(!s.old&&!cloud.length){if(mist)mist.visible=false;return}
 if(!mist){mist=puffs(260);scene.add(mist);scene.userData.mist=mist}
 mist.visible=true
 let right=new V(1,0,0).applyQuaternion(cam.quaternion),up=new V(0,1,0).applyQuaternion(cam.quaternion)
 if(s.old)for(let l of s.lines)l.trains.forEach((t,i)=>{
  let o=cache['t'+l.id+i]?.obj;if(!o?.visible)return
  let rate=(t.run&&t.v>.4?8+t.v*.42:3.4)*(low?.6:1),k=(owed.get(t)||0)+delta*rate
  let fore=new V(1,0,0).applyQuaternion(o.quaternion),at=fore.clone().multiplyScalar(10.85).add(o.position);at.y=o.position.y+4.75
  while(k>1){k--
   let hard=t.run&&t.v>.4
   cloud.push({p:at.clone().addScaledVector(fore,-t.v*.776*delta*Math.random()),v:new V((Math.random()-.5)*.8-.9,hard?4.6+Math.random()*1.4:1.7+Math.random()*.6,(Math.random()-.5)*.8+.35).addScaledVector(fore,t.v*.2),age:0,life:hard?4.6+Math.random()*2:2.6,r:hard?.42:.26,grow:hard?1.02:.5,seed:Math.random(),a:hard?.8:.5,tone:hard?.86+Math.random()*.2:1.05})
  }
  owed.set(t,k)
 })
 for(let q of s.burst?.splice(0)||[])cloud.push({age:0,seed:Math.random(),tone:1,...q,p:new V(...q.p),v:new V(...q.v)})
 if(cloud.length>260)cloud.splice(0,cloud.length-260)
 for(let q of cloud){
  q.age+=delta;q.p.addScaledVector(q.v,delta)
  if(q.spark)q.v.y-=13*delta;else{let k=Math.exp(-delta*.95);q.v.y*=k;q.v.x=q.v.x*k-1.15*(1-k);q.v.z=q.v.z*k+.5*(1-k)}
 }
 cloud=cloud.filter(q=>q.age<q.life&&(!q.spark||q.p.y>0))
 let list=cloud.map(q=>[q,q.p.distanceToSquared(cam.position)]).sort((a,b)=>b[1]-a[1])
 let {position:P,puff:A,tone:K}=mist.geometry.attributes
 list.forEach(([q],i)=>{
  let u=q.age/q.life,r=q.spark?q.r*(1-u*.6):q.r+q.grow*Math.pow(q.age,.72)*1.15,alpha=q.a*(q.spark?1-u*u:Math.min(1,q.age*7)*Math.pow(1-u,1.35))
  let near=q.p.distanceTo(cam.position);alpha*=q.spark?1:Math.min(1,Math.max(0,(near-r-1)/5))
  for(let k=0;k<4;k++){
   let x=k&1?1:-1,y=k&2?1:-1
   P.setXYZ(i*4+k,q.p.x+(right.x*x+up.x*y)*r,q.p.y+(right.y*x+up.y*y)*r,q.p.z+(right.z*x+up.z*y)*r)
   A.setXYZW(i*4+k,x,y,alpha,q.seed);K.setXY(i*4+k,q.spark?1:0,q.tone)
  }
 })
 P.needsUpdate=A.needsUpdate=K.needsUpdate=true;mist.geometry.setDrawRange(0,list.length*6)
}
export function clearSteam(){cloud=[];owed.clear()}
function yard(s,l,time){
 if(l.gap||l.laid){
  for(let i=0;i<PIECES;i++){
   let k=l.laid?.[i]||0
   if(k>0){let o=use('pc'+i,1,()=>piece(l,i)),u=Math.min(1,k);o.position.y=(1-u)*2.2-(k>1&&k<2?Math.sin((k-1)*Math.PI)*.09:0)}
   else if(l.gap){let o=use('gh'+i,1,()=>piece(l,i,true));o.position.y=.08*Math.sin(time*4-i*.7);o.visible=((time*9-i)%18+18)%18<13}
  }
 }
 if(s.arm!==undefined)use('arm',s.arm,()=>semaphore(l,l.len-52,s.arm))
 if(s.fish)use('fish',1,()=>catchOfDay(l,l.len-42.5))
}
export function reset(s){
 Object.assign(view,{angle:1.14,yaw:0,x:0,z:0,zoom:.93,side:0})
 let pts=stations.filter((_,i)=>open(s,i))
 for(let [axis,k] of [['X',2],['Z',3]]){
  let list=pts.map(a=>a[k]),min=Math.min(...list),max=Math.max(...list)
  view['mid'+axis]=(min+max)/2;view['size'+axis]=max-min
 }
}
let dirty=new Set()
function release({obj,shared}){
 scene.remove(obj)
 if(!shared)obj.geometry.dispose()
 obj.dispose()
}
function use(k,signature,build,shared=false){
 signature=String(view.chart)+"|"+signature;let entry=cache[k];dirty.delete(k)
 if(entry?.signature!==signature){
  if(entry)release(entry)
  let obj=build();scene.add(obj);cache[k]={obj,signature,shared}
 }
 return cache[k].obj
}
let dv=new V(),aim=new V(),local=new V()
crisp.on(()=>{width=0})
export function draw(s,time,style,id,focus,preview,delta){
 if(width!==innerWidth||height!==innerHeight){
  width=innerWidth;height=innerHeight
  let factor=low?/*ps+*/(self.__ps?v=>__ps.ratio(v):Number)(/*ps-*/Math.min(1.3,850/Math.max(width,height))/*ps+*/)/*ps-*/:crisp.ratio(Math.min(devicePixelRatio,1920/width,1080/height))
  R.setSize(Math.round(width*factor),Math.round(height*factor),false);resize(canvas.width,canvas.height)
  cam.aspect=width/height
 }
 dirty=new Set(Object.keys(cache))
 stations.forEach((n,i)=>{if(open(s,i))use('i'+i,stage(s.nodes[i]),()=>island(i,stage(s.nodes[i])))})
 if(preview)use('ghost',id,()=>track(quote(s,id,quote(s,id).error===2),true))
 if(s.old)yard(s,s.lines[0],time)
 let chosen,follow,which,mode=view.cam,wide=mode==='map',title=mode==='title',y=tide(s)
 for(let l of s.lines){
  let {point,angle,dx,dz,len,height:grade}=geom(l)
  use(l.id,(+l.high+2*l.broken)+(s.old?'old'+(l.gap||''):''),()=>track(s.old?{...l,broken:false,old:1}:l))
  if(!s.old)for(let i of [0,1]){
   let stop=l.broken||l.trains.some(t=>t.run&&(t.to===i||!l.signal||Math.abs(i-t.p)*l.len<50))
   let bulb=use('b'+l.id+i,+l.high,()=>{
    let b=new Batch(),d=i?l.len-34:34
    b.ball(d+(i?-.14:.14),grade(d)+2.91,-1.95,.126,.126,.126,stop?0xff1206:0x00ff86,2)
    let obj=b.mesh();obj.position.copy(point(0));obj.position.y=0;obj.rotation.y=angle;return obj
   })
   if(bulb.userData.red!==stop){
    bulb.userData.red=stop
    let color=new T.Color(stop?0xff1206:0x00ff86),attr=bulb.geometry.attributes.ink
    for(let j=0;j<attr.count;j++)attr.setXYZ(j,color.r,color.g,color.b)
    attr.needsUpdate=true
   }
  }
  l.trains.forEach((t,i)=>{
   let key='t'+l.id+i,o=use(key,s.old?'old'+t.kind:t.kind,()=>(s.old?models[2+t.kind]??=train(t.kind,true):models[t.kind]).clone(),true),sign=t.to?1:-1,d=34+len*t.p
   o.position.copy(point(d));o.rotation.set(0,angle+(sign<0?Math.PI:0),Math.atan2((grade(d+6)-grade(d-6))*sign,12),'YXZ')
   o.visible=t.run||(!t.trips&&i===0)||(!wide&&l.id===id&&i===focus)
   if(s.old)o.visible=!t.away
   if(l.id===id&&i===focus){chosen=o;follow={v:t.v,dx:dx*sign,dz:dz*sign};which=t}
  })
 }
 for(let k of dirty){release(cache[k]);delete cache[k]}
 let inside=mode==='cab'&&chosen,tar=chosen?.position||aim
 if(mode==='tour'){
  let st=stations[view.tour],a=view.side+2.57
  view.side+=view.calm?0:Math.min(delta,.05)*.068
  let dist=cam.aspect<.8?133:86
  cam.fov=cam.aspect<.8?51:40
  aim.set(st[2],st[4]+8,st[3])
  cam.position.set(dist*Math.sin(a),dist*.39,dist*Math.cos(a)).add(aim)
  cam.lookAt(aim);tar=aim;follow=null
 }else if(mode==='film'){view.film(cam,chosen,delta);tar=chosen?.position||aim
 }else if(wide||!chosen){
  cam.fov=43
  let {angle,yaw}=view,portrait=cam.aspect<.81
  if(portrait){yaw+=Math.PI/2;angle=Math.min(1.55,angle+.22)}
  let d=(portrait?Math.max((view.sizeZ+185)/cam.aspect,view.sizeX+270):Math.max((view.sizeX+165)/cam.aspect,view.sizeZ+235))*1.41*view.zoom
  if(portrait)d*=1.16
  if(!portrait&&document.body.classList.contains('panel')&&width>960)d*=1.106
  aim.set(view.midX+view.x,0,view.midZ+view.z)
  if(!portrait&&document.body.classList.contains('panel')&&width>960){
   let step=.052*d*cam.aspect
   aim.x-=Math.cos(yaw)*step;aim.z+=Math.sin(yaw)*step
  }
  cam.position.set(Math.sin(yaw)*Math.cos(angle),Math.sin(angle),Math.cos(yaw)*Math.cos(angle)).multiplyScalar(d).add(aim)
  cam.lookAt(aim);tar=aim
 }else{
  const at=(x,h,z)=>new V(x,h,z).applyQuaternion(chosen.quaternion).add(tar)
  if(inside){
   cam.fov=69;chosen.visible=false
   cam.position.copy(at(10.3,2.76+(view.calm?0:Math.sin(time*11)*.012),.206));cam.lookAt(at(50,2.49,.206))
   room.userData.pins.forEach((pin,i)=>pin.rotation.x=[.13+which.v*.014,which.red?1.54:-.28,which.v*3.6*.045-2.25,.41+Math.sin(s.time*.2)*.08,which.v*.127-2.22][i]+.008*Math.sin(time+i))
   room.userData.wipers.forEach((arm,i)=>arm.rotation.x=style===3?(.35+.35*Math.sin(time*4.2))*(i?-1:1):0)
   room.position.copy(at(10.3,2.777,0));room.quaternion.copy(chosen.quaternion)
  }else if(title){
   if(cam.aspect<.85){
    cam.fov=61;cam.position.copy(at(23.5,2.41,4.28));cam.lookAt(at(6,5.47,-.28))
   }else{cam.fov=39;cam.position.copy(at(24.1,2.65,10.2));cam.lookAt(at(5,4.84,.82))}
  }else{
   let a=(which.to?.616:-.616)+view.side
   let u=which.to?which.p:1-which.p
   let approach=1-bound(Math.min(u,1-u)*7.5,0,1);approach*=approach*(3-2*approach)
   if(cam.aspect<.8)a*=.17+.68*approach;cam.fov=cam.aspect<.8?66:43;cam.position.copy(at(23*Math.cos(a),4.02+approach*1.9,23*Math.sin(a)));cam.lookAt(at(3,2.15,0))
  }
 }
 foam.visible=!!(chosen&&follow?.v>3&&y>tar.y-.58&&!wide&&!inside)
 if(foam.visible){
  foam.position.copy(tar);foam.position.y=y-.064;foam.rotation.y=chosen.rotation.y
  foam.scale.y=(.7+Math.sin(time*15)*.22)*Math.min(1,follow.v/14)
  foam.scale.z=.94+Math.sin(time*11)*.07
 }
 let A=.079*time-.26
 flock.position.set(-183+Math.sin(A)*89,13+Math.cos(time*.52)*1.45,-12+Math.cos(A)*32)
 flock.rotation.set(Math.sin(time*.67)*.23,Math.atan2(32*Math.sin(A),89*Math.cos(A)),.05)
 flock.visible=style!==3
 boats.forEach((o,i)=>{
  let n=stations[i%7],a=time*.036+i*13,x=n[2]+Math.cos(a)*17,z=n[3]+n[5]*(68+Math.sin(a)*8)
  if(i>=7){x=-227+Math.cos(a)*33+64*(i-7);z=180+Math.sin(a)*11}
  o.position.set(x,y,z);o.rotation.set(Math.sin(time*2+i)*.073,-a-Math.PI/2,.035*Math.cos(time+i),'YXZ')
 })
 cam.updateProjectionMatrix();cam.updateMatrixWorld();steam(s,delta,time)
 dispatchMap(s,wide&&view.zoom>.48,id,preview)
 let labels=[]
 for(let b of document.querySelectorAll('#marks button')){
  let [,i,j]=b.dataset.act,A=stations[i],B=stations[j||i]
  dv.set((A[2]+B[2])/2,j?1:26,(A[3]+B[3])/2).project(cam)
  if(j&&b.textContent==='!')dv.y+=63/height
  if(!j&&width>760&&height>650)dv.y+=Math.min(.06,52/height)
  b.style.left=Math.round((dv.x+1)*width*.5)+'px';b.style.top=Math.round((1-dv.y)*height*.5-(j?0:Math.min(110,16/view.zoom)))+'px'
  if(!j&&b.lastElementChild){let n=s.nodes[i];b.querySelectorAll('span').forEach((span,k)=>{let v=String(Math.floor(n.stock[k]));if(span.textContent!==v){span.textContent=v;span.className=+v>=62?'crowd':''}})}
  let x=(dv.x+1)*width*.5,y=(1-dv.y)*height*.5-(j?0:(width>760?46:20)+Math.min(110,12/view.zoom))
  let blocked=labels.some(([u,v])=>Math.abs(u-x)<(width>760?82:53)&&Math.abs(v-y)<(width>760?48:32))
  if(!blocked)labels.push([x,y])
  b.style.visibility=(blocked||dv.z>1||dv.y>1-((j?36:Math.min(110,12/view.zoom)+73)*2/height)||Math.abs(dv.x)>1-(j?66:width>760?140:86)/width||dv.y< -1+60/height)?'hidden':'visible'
  if(b.style.visibility==='hidden'){b.style.left='50%';b.style.top='50%'}
 } 
 film(R,scene,cam,time,style,y,tar,follow,wide,inside?room:null)
}
const NS='http://www.w3.org/2000/svg'
let rails=null
function dispatchMap(s,visible,id,preview){
 if(!rails){
  rails=document.createElementNS(NS,'svg');rails.id='routes';canvas.after(rails)
 }
 rails.style.display=visible?'block':'none'
 if(!visible)return
 let list=s.lines
 if(preview)list=list.concat(quote(s,id))
 let keys=list.map(l=>l.id+l.high+l.broken+l.trains?.length).join(',')
 if(keys!==rails.dataset.keys){
  rails.dataset.keys=keys
  rails.innerHTML=list.map(l=>`<g class="${l.broken?'blocked':l.high?'elevated':!l.trains?'planned':'shore'}"><path/><path/><path/>${l.trains?.map(()=>'<path class="car" d="M-9 -5L5 -5L10 0L5 5H-9Z"/>').join('')||''}</g>`).join('')
 }
 list.forEach((l,k)=>{
  let q=rails.children[k],g=geom(l)
  const pt=d=>{let p=g.point(d).project(cam);return [(p.x+1)*width/2,(1-p.y)*height/2,p.z]}
  let [x,y,a]=pt(23),[X,Y,b]=pt(l.len-23)
  let path='M'+x.toFixed(1)+' '+y.toFixed(1)+'L'+X.toFixed(1)+' '+Y.toFixed(1)
  if(l.broken)path='M'+x+' '+y+'L'+pt(l.len*.43).slice(0,2).join(' ')+'M'+pt(l.len*.57).slice(0,2).join(' ')+'L'+X+' '+Y
  q.style.visibility=(a>1||b>1)?'hidden':'visible'
  for(let j=0;j<3;j++)if(q.children[j].getAttribute('d')!==path)q.children[j].setAttribute('d',path)
  l.trains?.forEach((t,i)=>{
   let obj=q.children[i+3],[u,v]=pt(34+t.p*g.len)
   obj.style.visibility=t.run?'':'hidden'
   obj.setAttribute('transform','translate('+u+' '+v+') rotate('+(Math.atan2(Y-y,X-x)*180/Math.PI+(t.to?0:180))+')')
  })
 })
}
