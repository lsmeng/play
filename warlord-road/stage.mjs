import {lens} from './lens.mjs'
import {T,canvas,V,group,clean,PI,max,min,cos,sin,rnd} from './geo.mjs'
import {textures} from './geo.mjs'
import {land,sky,glow} from './land.mjs'
import {warrior} from './warrior.mjs'
import {dragon} from './dragon.mjs'
export async function init(q){
 let low=q.has('low')||q.get('tier')==='low'||(q.get('tier')!=='high'&&(innerWidth<900||navigator.maxTouchPoints>0)),renderer,gpu=false
 let params={antialias:!low,powerPreference:'high-performance'}
 if(!q.has('gl')&&navigator.gpu){
 try{let {WebGPURenderer}=await /*again*/__again(()=>import('./res/three.webgpu.js')/*again*/);renderer=new WebGPURenderer(params);await renderer.init();gpu=!!renderer.backend.isWebGPUBackend}catch(e){console.warn(e);renderer=null}
 }
 if(!renderer){let {WebGLRenderer}=await /*again*/__again(()=>import('./res/three.module.js')/*again*/);renderer=new WebGLRenderer(params)}
 let scene=new T.Scene,camera=new T.PerspectiveCamera(36,1,.06,150)
 document.getElementById('view').append(renderer.domElement)
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15
 renderer.shadowMap.enabled=!low;renderer.shadowMap.type=T.PCFShadowMap
 renderer.info.autoReset=false
 let film=!low&&renderer.isWebGLRenderer&&!q.has("plain")&&renderer.extensions.has("EXT_color_buffer_float")?lens(renderer,scene,camera):null
 let ratio
 function resize(){
 ratio=innerWidth/innerHeight;camera.aspect=ratio;camera.updateProjectionMatrix()
 renderer.setPixelRatio(low?/*ps+*/(self.__ps?v=>__ps.ratio(v):Number)(/*ps-*/min(1.45,devicePixelRatio)/*ps+*/)/*ps-*/:crisp.ratio(min(1.5,devicePixelRatio)))
 renderer.setSize(innerWidth,innerHeight)
 }
 window.addEventListener('resize',resize);crisp.on(resize);resize()
 await Promise.all([textures(),document.fonts.load('30px brush'),document.fonts.load('20px song')])
 const amb=new T.HemisphereLight(0xffe8d6,0x938577,1.65),sun=new T.DirectionalLight(0xffe7bb,3.1),key=new T.DirectionalLight(0xfff2dc,1.67),flash=new T.PointLight(0xff9d46,0,4)
 scene.add(amb,sun,key,flash)
 sun.position.set(3.8,5,-6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.019;sun.shadow.bias=-.00028
 Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.5,far:22})
 key.position.set(-3,4,5)
 let gm=glow(),disc=new T.Sprite(new T.SpriteMaterial({map:canvas(512,512,c=>{let glow=c.createRadialGradient(256,256,0,256,256,254);glow.addColorStop(0,'#fffbe4');glow.addColorStop(.89,'#ffefd5');glow.addColorStop(.96,'#fff5deee');glow.addColorStop(1,'#fff4dc00');c.fillStyle=glow;c.fillRect(0,0,512,512)}),fog:false,transparent:true,depthWrite:false})),halo=new T.Sprite(new T.SpriteMaterial({map:gm,transparent:true,blending:T.AdditiveBlending,fog:false,opacity:.58,depthWrite:false}))
 scene.add(disc,halo)
 const festival=[-1,1].map(d=>{let l=new T.PointLight(0xff863a,0,5.8);l.position.set(d*1.8,1.93,1);scene.add(l);return l})
 const lights=[-1,1].map(s=>{let l=new T.PointLight('#ff6c2b',8,5.5);l.position.set(3*s,1.43,-1.42);scene.add(l);return l})
 const shade=()=>{let o=new T.Mesh(new T.PlaneGeometry(2.6,1.32),new T.MeshBasicMaterial({map:gm,color:0x0d0808,transparent:true,opacity:.91,depthWrite:false}));o.rotation.x=-PI/2;scene.add(o);return o}
 let sa=shade(),sb=shade(),feet=Array.from({length:4},()=>shade())
 for(let o of feet){o.scale.set(.34,.31,1)}
 sa.material.opacity=sb.material.opacity=.36
 let pool=group(scene),snow=[],sparks=[],flames=[]
 for(let i=0;i<(low?240:540);i++)snow.push([rnd(-7,7),rnd(0,7),rnd(-10,3),rnd(.009,.042),rnd(.45,1.2)])
 function swarm(n,map,color,add=false){
 let m=new T.MeshBasicMaterial({map,color,side:T.DoubleSide,transparent:true,blending:add?T.AdditiveBlending:T.NormalBlending,depthWrite:false})
 let o=new T.InstancedMesh(new T.PlaneGeometry(1,1),m,n);o.frustumCulled=false;pool.add(o);return o
 }
 let speck=swarm(snow.length,gm,'#fffbd7'),spray=swarm(105,gm,'#ffbb61',true),blaze=swarm(120,gm,'#ffad3b',true)
 let temp=new T.Object3D
 function dot(o,i,x,y,z,w,h,ang){temp.position.set(x,y,z);temp.scale.set(w,h,1);temp.rotation.z=ang;o.setMatrixAt(i,(temp.updateMatrix(),temp.matrix))}
 for(let j=0;j<105;j++)sparks.push([rnd(-5,5),rnd(-2,5),rnd(-2,2),rnd(.15,.7)])
 for(let j=0;j<120;j++)flames.push([rnd(-.205,.205),rnd(.5,1.67),rnd(),rnd(.18,.43)])
 let player,foe,current=-1,area,move,h=-1,e=-1,page,back
 let region=0,reduced=false,duel
 function update(H,E,index,P,book=0,reduce=false,state){
 duel=state?{intent:state.intent,line:state.line,stance:state.stance,broken:state.broken,chain:state.chain||0}:null
 reduced=reduce
 if(book!==region||index!==current||(page==="title")!==(P==="title")){
 if(area){clean(area);back.dispose()}
 current=index;region=book;area=group(scene);move=land(area,index,low,P==="title",book);back=sky(book===10?2:index);scene.background=back;scene.environment=back;scene.environmentIntensity=.49
 scene.fog=new T.FogExp2(['#bbd4ad','#f0b28c','#6287ae','#de7954'][index],P==="title"?.021:[.043,.031,.028,.038][index])
 amb.color.set(['#f1f9de','#ffebd5','#a3c9ed','#ffcaaa'][index])
 sun.color.set(['#fff6ad','#ffbe7a','#b5e8ff','#ff9758'][index])
 sun.intensity=[4.6,5,3.45,4][index];key.intensity=[1.35,1.46,.84,1.25][index]
 amb.intensity=index===2?.94:1.3
 halo.material.color.set(index===2?'#bce5ff':'#ff9331')
 disc.material.color.set(index===2?'#dcf8ff':index===3?'#ff9757':'#ffda8a');disc.visible=index!==0
 if(book===10){
 scene.fog=new T.FogExp2('#293044',.049)
 amb.color.set('#7e9ddb');sun.color.set('#87b7ff')
 sun.intensity=2.94;amb.intensity=.73;scene.environmentIntensity=.31
 halo.material.color.set('#ffad62');halo.material.opacity=.24
 }else halo.material.opacity=.58
 for(let l of festival)l.intensity=book===10?5.5:0
 speck.material.color.set(index===2?'#ffffff':index===0?'#f4ee83':'#ffad49')
 }
 page=P
 key.intensity=book===10?.96:P==="title"?1.02:[1.35,1.46,.84,1.25][index]
 sun.position.set(P==='title'?-.4:-2,5,-6)
  if(h!==H){if(player)clean(player.root);h=H;player=warrior(scene,h)}
 if(e!==E){if(foe)clean(foe.root);e=E;foe=warrior(scene,E>=15?[6,5,7,4,5,6,7,4,5,4,7,6,4,5,7,6,4,7,5,6][E-15]:E%5===4?[5,7,8][Math.floor(E/5)]:4+E%5,E)}
 }
 let fx=null,theta=0
 const foliage=swarm(low?40:104,canvas(128,64,c=>{
 c.fillStyle='#fff5bf';c.beginPath();c.moveTo(1,53);c.bezierCurveTo(29,-5,99,8,127,2);c.bezierCurveTo(100,40,68,61,1,53);c.fill()
 c.strokeStyle='#995130';c.lineWidth=2;c.beginPath();c.moveTo(4,51);c.lineTo(114,6);c.stroke()
 }),'#ea8b36')
 foliage.material.opacity=.9
 let leaves=Array.from({length:104},()=>[rnd(-12,10),rnd(-9,3),rnd(.06,.17),rnd(.45,1.4),rnd(0,7)])
 const birds=group(scene)
 let bodies=[]
 let wingMat=new T.MeshBasicMaterial({color:0x272023,side:T.DoubleSide,fog:false,transparent:true,opacity:.56})
 for(let j=0;j<11;j++){
 let flock=group(birds)
 for(let sign of [-1,1]){
 const tri=new T.BufferGeometry
 tri.setAttribute('position',new T.Float32BufferAttribute([0,0,0,sign*.23,.049,.05,sign*.48,-.07,.14,0,-.054,0,sign*.25,-.019,.05],3))
 tri.setIndex([0,1,4,4,1,2,4,3,0])
 flock.add(new T.Mesh(tri,wingMat))
 }
 bodies.push([flock,rnd(-4.5,3.4),rnd(2.35,3.58),rnd(-17,-12),rnd(.5,1)])
 }
 let ribbon=new T.PlaneGeometry(1,1,1,13)
 let sweep=new T.Mesh(ribbon,new T.MeshBasicMaterial({map:canvas(64,128,(c,w,h)=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){c.fillStyle='rgba(255,246,176,'+sin(x*PI/64)**2*(1-y/128)**2+')';c.fillRect(x,y,1,1)}}),blending:T.AdditiveBlending,transparent:true,side:T.DoubleSide,depthWrite:false}))
 sweep.frustumCulled=false;scene.add(sweep)
 const accent=['#ffce63','#9ceaff','#ff7a69','#c9bbff']
 // Twelve impressions rotate in a fixed pool, so a long fight cannot grow the scene.
 const tracks=Array.from({length:12},()=>{
 let o=shade();o.visible=false;o.scale.set(.135,.225,1);return o
 })
 let print=0,history=[]
 const streak=new T.Mesh(new T.PlaneGeometry(1,1,1,13),sweep.material.clone())
 streak.frustumCulled=false;scene.add(streak)

// 他要往哪一路砍:一道刀光从他的刀口反复扫到你身上那一路
 const N=26,threat=new T.Mesh(new T.PlaneGeometry(1,1,1,N-1),new T.MeshBasicMaterial({map:canvas(16,64,(c,w,h)=>{
 const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(255,84,20,0)');g.addColorStop(.3,'rgba(255,104,28,.82)');g.addColorStop(.62,'rgba(255,226,150,1)');g.addColorStop(.8,'rgba(255,250,226,1)');g.addColorStop(1,'rgba(255,170,70,0)');c.fillStyle=g;c.fillRect(0,0,w,h)
 }),transparent:true,side:T.DoubleSide,depthWrite:false,depthTest:false,fog:false,toneMapped:false})),mark=new T.Sprite(new T.SpriteMaterial({map:gm,color:'#ff8a34',transparent:true,depthWrite:false,depthTest:false,fog:false,toneMapped:false,blending:T.AdditiveBlending}))
 threat.frustumCulled=false;threat.renderOrder=6;mark.renderOrder=7;scene.add(threat,mark)
 function menace(t,on,ax,line){
 threat.visible=mark.visible=on>.01
 if(!threat.visible)return
 const from=foe.tip(.9),aim=V(ax+.3,[1.5,1.02,.56][line],.42),mid=from.clone().lerp(aim,.5)
 mid.y+=[.66,.22,.26][line];mid.z+=.7
 const u=(t%1.5)/1.5,ez=x=>{x=min(1,max(0,x));return x*x*(3-2*x)}
 let head=reduced?1:ez(u*2.1),tail=reduced?.12:ez(u*2.1-.75)*.9,life=reduced?.8:1-ez((u-.62)/.3)
 const p=threat.geometry.attributes.position,q=k=>{const a=(1-k)*(1-k),b=2*k*(1-k),c=k*k;return V(from.x*a+mid.x*b+aim.x*c,from.y*a+mid.y*b+aim.y*c,from.z*a+mid.z*b+aim.z*c)}
 for(let j=0;j<N;j++){
 const k=tail+(head-tail)*j/(N-1),c=q(k),d=q(min(1,k+.02)).sub(q(max(0,k-.02))),l=Math.hypot(d.x,d.y)||1,w=.27*Math.pow(sin(PI*min(1,j/(N-1)*.94+.03)),.8)
 p.setXYZ(j*2,c.x-d.y/l*w,c.y+d.x/l*w,c.z);p.setXYZ(j*2+1,c.x+d.y/l*w*.35,c.y-d.x/l*w*.35,c.z)
 }
 p.needsUpdate=true;threat.material.opacity=on*life
 const g=reduced?.8:ez((u-.26)/.12)*(1-ez((u-.5)/.42))
 mark.position.copy(aim);mark.scale.setScalar(.5+.55*g);mark.material.opacity=on*(.42+.58*g)
 }
 let wyrm
 function strike(a){
 fx=a;flash.position.set(a.enemy?-1.78:a.guard?-1.94:1.86,1.16,.5)
 }
 function draw(t,a){
 let title=page==='title',fight=page==='fight',narrow=ratio<1,night=current===2
 let dt=a?a.time-a.impact:-1,scarKill=a?.enemy&&a.fall===2,enemy=a?.enemy&&!scarKill,heavy=a?.special,guard=a?.guard,dead=a?.fall,impact=dt<0?0:max(0,1-dt/.34),wind=a?min(1,a.time/(a.impact*.57)):0
 const ease=x=>{x=min(1,max(0,x));return x*x*(3-2*x)}
 let pose=ease((dt+.18)/.18)*(1-ease((dt-.081)/.37)),prep=wind*(1-ease((dt+.19)/.16)),lunge=ease((dt+.25)/.245)*(1-ease((dt-.12)/.38)),hurt=impact*sin(min(1,dt*18)*PI/2),fall=dead?ease((dt-.13)/.49):0
 const moveID=a?.special?[2,1,0,1][h]:enemy?(a?.line??e%3):a?.to>=0?a.to:1
 const settle=a?ease((dt+.036)/(guard?.25:.39)):0
 const slice=ease((dt+.044)/.19)
 if(heavy){
 prep=Math.max(prep,wind*(1-ease((dt+.16)/.14)));pose=pose**.77
 // Four arts: a weighted chop, a drawn-back thrust, a turning cut and a low charge.
 lunge=lunge**[1.24,2.05,.82,.63][h]
 if(h===2||h===3)hurt*=1.32
 }

 let atk={slice,twist:heavy&&h===2?sin(PI*pose)*.75:0,back:dt>0,lunge:guard?0:lunge,hit:0,prep:guard?0:prep,attack:guard?0:pose,variant:moveID,guard:guard?wind*(1-ease(dt/.28)):0,heavy:+!!heavy}
 if(scarKill){atk={};lunge=0;prep=0;pose=0;flash.position.set(1.94,1.12,0)}
 let def={hit:guard?0:hurt*(a?.cut?1.22:enemy&&!a.damage?.36:1),guard:enemy&&!a.damage?pose:0,fall,variant:moveID}
 if(fight&&duel){
 let hero=enemy?def:atk,other=enemy?atk:def
 hero.level=a?(enemy?a.player:a.from):duel.stance
 hero.finish=enemy?-1:a?.to??hero.level
 other.level=duel.line;other.finish=a?.nextLine??duel.line
 // Carry the foe through the interruption. Change their grip during recovery, before input resumes.
 const shift=a?ease((dt+.015)/(guard?.27:.39)):0
 const weightOf=(kind,broken)=>broken?0:kind===0?1:kind===2?-1:0
 const start=weightOf(duel.intent,duel.broken)
 const finish=weightOf(a?.nextIntent??duel.intent,a?.nextBroken??duel.broken)
 other.tell=(start+(finish-start)*shift)*(1-(enemy?max(prep,pose):hurt))
 other.stagger=(+!!duel.broken*(1-shift)+ +(a?.nextBroken??duel.broken)*shift)*(1-(enemy?max(prep,pose):0))
 const brace=(intent,broken)=>intent===1&&!broken?.48:0
 other.guard=(other.guard||0)+(brace(duel.intent,duel.broken)*(1-shift)+brace(a?.nextIntent??duel.intent,a?.nextBroken??duel.broken)*shift)*(1-pose)
 other.loom=duel.broken&&!a?0:(enemy||a?.cut?1:1-+!!duel.broken)
 if(!enemy&&a?.cut){
 // 他真的砍过来,被这一刀磕开
 const swing=ease((dt+.21)/.17)*(1-ease((dt-.01)/.1)),raise=ease((dt+.31)/.12)*(1-ease((dt+.18)/.12))
 other.attack=swing;other.prep=raise;other.slice=ease((dt+.06)/.12);other.tell*=1-swing
 }
 if(!enemy&&a?.cut)other.twist=sin(shift*PI)*[.53,-.36,.4][moveID]
 hero.mix=settle;other.mix=shift
 if(a?.pivot)hero.guard=wind*(1-ease(dt/.19))
 }
 let dist=2.03,travel=(1.814+(enemy?0:.085))*lunge-.14*prep
 if(enemy?foe.type===2:h===2)travel+=lunge*.63
 // Keep ground gained by linked forms. Only an art, a reset or the foe's reply opens distance again.
 const gap=(stance,chain)=>stance>=0?.35+.19*min(2,chain):0
 let held=fight&&duel?gap(duel.stance,duel.chain):0
 let target=a?(enemy||a.pivot||heavy?0:gap(a.to,a.link?(duel?.chain||0)+1:0)):held
 const weight=a?(guard?ease(a.time/a.length):ease((dt+.09)/.49)):0
 const gain=held+(target-held)*weight
 if(guard){atk.stepIn=(target-held)*sin(weight*PI);travel=0}
 if(enemy){def.stepIn=-held*sin(weight*PI);travel-=gain*lunge}
 if(!enemy&&!guard)travel-=gain*lunge
 let ax=fight?-dist+gain+(!enemy&&!guard?travel:0)-(enemy?.321*hurt:0):0,bx=dist+(enemy?-travel:guard?0:.31*hurt)
 if(!fight)atk.rest=title?0:page==='map'?.86:1.4
 player.root.rotation.y=title?-.316:fight?(h===2?-.29:.115)+pose*(moveID===0?-.19:moveID===2?.13:0):page==='map'?-.51:-.71
 foe.root.rotation.y=PI+.16
 player.pose(t,ax,fight?.32:0,enemy?def:atk);foe.root.visible=sb.visible=fight
 if(fight)foe.pose(t,bx,-.14,enemy?atk:def)
 let actor=enemy?foe:player
 const roar=fight&&a?.special&&h===0
 if(roar)wyrm||=dragon(scene)
 wyrm?.run(roar?dt:9,bx)
 menace(t,fight&&duel&&!a&&!duel.broken?1:0,ax,duel?.line??1)
 // Align the last portion of the edge with the opposing silhouette at impact.
 if(fight&&a&&!guard&&!scarKill&&pose>0){
 let pt=actor.tip(.965),dir=enemy?-1:1,blend=pose**2
 let adjust=((enemy?ax:bx)-dir*.14-pt.x)*blend
 actor.root.position.x+=adjust
 actor.root.position.z+=((enemy?.32:-.14)+.12-pt.z)*blend
 if(enemy)bx+=adjust;else ax+=adjust
 }
 sweep.visible=fight&&!scarKill&&!guard&&dt>-.19&&dt<.154
 streak.visible=sweep.visible&&!!(heavy||a?.cut)
 if(fight&&a&&!guard&&!scarKill&&dt>=0&&dt<.05){
 let p=actor.tip(.957)
 flash.position.set(p.x,max(.33,min(1.96,p.y)),p.z+.24)
 }
 if(sweep.visible){
 sweep.material.color.set(heavy?accent[h]:a?.cut?'#ffdd86':a?.link?'#99ecde':'#fff4d7')
 streak.material.color.copy(sweep.material.color)
 let tip=actor.tip(),base=actor.tip(heavy?.32:.669)
 history.unshift([base,tip]);history.length=Math.min(9,history.length)
 if(dt>=0&&dt<.08){flash.position.copy(actor.tip(.97));flash.position.z+=.119}
 let p=ribbon.attributes.position
 for(let j=0;j<14;j++){
 let seg=history[Math.min(history.length-1,j)]
 seg=[seg[0].clone().lerp(seg[1],j/14),seg[1]]
 for(let k=0;k<2;k++){
 let n=j*2+k,point=seg[k]
 p.setXYZ(n,point.x,point.y,point.z)
 if(streak.visible)streak.geometry.attributes.position.setXYZ(n,point.x-.14,point.y+.11+j*.012,point.z+.16)
 }
 }
 p.needsUpdate=true;sweep.material.opacity=(heavy?.93:.54)*(1-ease(dt/.154))
 if(streak.visible){streak.geometry.attributes.position.needsUpdate=true;streak.material.opacity=sweep.material.opacity*.43}
 }else history.length=0
 sa.position.set(ax,.019,fight?.32:0);sb.position.set(bx,.022,-.14)
 for(let i=0;i<4;i++){
 let shadow=feet[i]
 shadow.visible=i<2||fight
 if(!shadow.visible)continue
 const p=(i<2?player:foe).feet[i%2].localToWorld(V(.07,0,0))
 if(night&&fight&&a&&i===(enemy?3:0)&&dt>=0&&!a.tracked&&!guard){
 a.tracked=true
 for(let boot of actor.feet){
 let v=boot.localToWorld(V(.09,0,0)),mark=tracks[print++%tracks.length]
 mark.position.set(v.x,.027,v.z);mark.rotation.z=boot.rotation.y;mark.userData.born=t;mark.visible=true
 }
 }
 shadow.position.set(p.x,.026,p.z);shadow.material.opacity=.94*(1-min(.74,p.y*4))
 }
 for(let mark of tracks)if(mark.visible){
 mark.material.opacity=.68*max(0,1-(t-mark.userData.born)/11)
 if(!night||!fight||!mark.material.opacity)mark.visible=false
 }
 move(t)
 // On a break, push towards the meeting point. Let the weapon lead the camera back out.
 const clash=fight&&a&&!reduced&&!narrow&&!guard&&!scarKill&&(a.cut||a.ambush||heavy||enemy&&!a.damage)
 const close=clash?ease((dt+.2)/.21)*(1-ease((dt-.095)/.386)):0
 let zoom=guard||reduced?0:lunge*(heavy?.145:.064)+close*(heavy?.103:.172),shake=(guard||low||reduced?0:impact*(heavy?.13:.068)),az=.14*sin(t*.53)+pose*(reduced?0:.31)
 if(title){
 camera.fov=narrow?48:36
 camera.position.set(-.72+.24*sin(t*.41),.85+.076*cos(t*.69),narrow?6.92:5.23)
 camera.lookAt(0,1.07,0);camera.setViewOffset(innerWidth,innerHeight,-innerWidth*(narrow?.083:.119),innerHeight*(narrow?.07:-.018),innerWidth,innerHeight)
 }else{
 camera.clearViewOffset()
 let reach=fight?min(9,max(7.03,11.15/ratio)):min(9,max(7,8/ratio))
 camera.fov=narrow?2*Math.atan((fight?3.14:2.38)/(reach*ratio))*180/PI:36
 const angle=duel&&!reduced&&!narrow?([.19,-.17,.31,-.26,.04][e%5]+(region===1?.12:0)):0
 let yaw=fight?az*.68-.14+angle+close*(enemy?.39:-.39):sin(t*.32)*.56-.67
 camera.position.set(sin(yaw)*reach*(1-zoom)+shake*sin(130*t),fight?1.43+angle*1.48+.12*cos(t*.76)-zoom*2+shake*cos(t*144):1.51,cos(yaw)*reach*(1-zoom))
 camera.lookAt(fight?(enemy?-1:1)*(lunge*.43+close*.64):0,fight?(narrow?-.46:.56)+zoom*.71+(moveID===2&&!guard&&!reduced?.32*prep:0):.38,0)
 }
 if(!narrow&&(page==='reward'||page==='shop'||page==='field')){
 camera.setViewOffset(innerWidth,innerHeight,innerWidth*.291,0,innerWidth,innerHeight)
 }
 if(roar&&!narrow&&!reduced){const k=ease((dt+.45)/.3)*(1-ease((dt-.45)/.4));camera.position.multiplyScalar(1+.07*k);camera.position.y=max(min(camera.position.y,.6),camera.position.y-.62*k);camera.lookAt(.35*k+(1-k)*(lunge*.43+close*.64),.56+zoom*.71+.62*k,0)}
 camera.updateProjectionMatrix()
 let dir=V(title?.75:0,0,-1)
 disc.position.copy(camera.position).add(V(title?-.021:.054,title?.197:.112,-1).normalize().multiplyScalar(81))
 disc.scale.setScalar(title?10.95:8.03);halo.scale.setScalar(64);halo.position.copy(disc.position)
 for(let [j,l] of lights.entries())l.intensity=region===10?8:(current===0?2:night?8:5.9)*(1+.14*sin(17*t+j))
 for(let i=0;i<snow.length;i++){
 let [x,y,z,r,k]=snow[i],d=(y+7+((night?-1:1)*t*k)%7)%7
 dot(speck,i,x+sin(t*k+y),d,z,r*(night?3.4:1.9),r*(night?4.1:2.65),t)
 }
 speck.instanceMatrix.needsUpdate=true
 birds.visible=title
 if(title)for(let [bird,x,y,z,w] of bodies){
 bird.position.set(x+6.4*sin(t*.117)-.6,y+.36*sin(t*w),z)
 bird.scale.setScalar(w*.58)
 bird.children.forEach((wing,i)=>wing.rotation.z=(i?1:-1)*(.16+.49*sin(t*5*w+x)))
 }
 foliage.visible=!night;foliage.material.color.set(current===0?'#97ac31':'#f07627')
 if(!night){
 leaves.slice(0,foliage.count).forEach(([x,z,r,k,y],i)=>{
 let u=(y+t*.7*k)%7
 dot(foliage,i,x+u*1.2+sin(t*k*2+x),6.6-u+.12*sin(3*t+x),z,r,.48*r*cos(t*4*k),t*.79+x)
 })
 foliage.instanceMatrix.needsUpdate=true
 }
 blaze.visible=current!==0&&!night&&!title
 if(blaze.visible)for(let i=0;i<120;i++){
 let [x,y,z,r]=flames[i],u=(t*y+z)%1
 dot(blaze,i,(i%2?1:-1)*(i<60?3.15:2.16)+x*(1-u)+u*.15*sin(11*t+i),1.18+u*.82,(i<60?-1.72:-5.6)+.12*cos(i),r*(1-u),.78*(1-u),sin(i+t*6)*.37)
 }
 blaze.instanceMatrix.needsUpdate=true
 flash.intensity=a?.pivot?0:impact**2*(heavy?6:2.7);flash.color.set(heavy?accent[h]:guard?'#8fffda':a?.cut?'#ffdf91':'#ffb656');spray.visible=!a?.pivot&&dt>=0&&dt<.7
 if(spray.visible){
 spray.material.color.copy(flash.color)
 sparks.forEach(([x,y,z,r],i)=>{
 let d=dt*.94,sz=(heavy?1.38:a?.cut?.92:.76)*max(0,1-d/r)
 dot(spray,i,flash.position.x+x*d,flash.position.y+y*d-5*d*d,flash.position.z+.19+z*d,.038*sz,.267*sz,-Math.atan2(x,y-9*d))
 })
 spray.instanceMatrix.needsUpdate=true
 }
 if(renderer.info.reset)renderer.info.reset();if(film)film(title?4.87:fight?6.62:6.9);else renderer.render(scene,camera)
 }
 return {update,draw,strike,info:()=>({gpu,low,geometries:renderer.info.memory?.geometries,textures:renderer.info.memory?.textures,film:!!film,canvas:[renderer.domElement.width,renderer.domElement.height],calls:renderer.info.render.calls,tris:renderer.info.render.triangles})}
}
