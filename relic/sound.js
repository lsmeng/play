// All sound sources are synthesized locally, including the room impulse.
let c,out,bus,noise,send,stream,enabled=false
export function audio(on){
 enabled=on
 if(!on&&!c)return
 if(!c){
  c=new AudioContext()
  out=c.createGain();out.gain.value=.8
  let limit=c.createDynamicsCompressor();limit.threshold.value=-15;limit.ratio.value=4
  bus=c.createGain();bus.connect(limit);limit.connect(out);out.connect(c.destination)
  stream=c.createMediaStreamDestination();out.connect(stream)
  let ir=c.createBuffer(2,Math.ceil(c.sampleRate*1.33),c.sampleRate)
  for(let j=0;j<2;j++){
   let x=ir.getChannelData(j)
   for(let k=0;k<x.length;k++)x[k]=(Math.random()*2-1)*Math.pow(1-k/x.length,4)
  }
  send=c.createGain();send.gain.value=.225
  let room=c.createConvolver();room.buffer=ir;send.connect(room);room.connect(bus)
  noise=c.createBuffer(1,c.sampleRate,c.sampleRate)
  let x=noise.getChannelData(0);for(let k=0;k<x.length;k++)x[k]=Math.random()*2-1
 }
 if(c.state==='suspended')c.resume()
 out.gain.setTargetAtTime(+on*master,c.currentTime,.014)
}
export function audioTrack(){return stream?.stream}
function pulse(hz,level,dur,delay=0,end=hz,type='sine',pan=0,attack=.003){
 if(!enabled||!c)return
 let t=c.currentTime+delay,g=c.createGain(),s
 if(type==='bandpass'){
  let f=c.createBiquadFilter();f.type=type;f.frequency.value=hz;f.Q.value=2
  s=c.createBufferSource();s.buffer=noise;s.connect(f);f.connect(g)
 }else{
  s=c.createOscillator();s.type=type;s.frequency.setValueAtTime(hz,t);s.frequency.exponentialRampToValueAtTime(end,t+dur);s.connect(g)
 }
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(level,t+attack)
 g.gain.exponentialRampToValueAtTime(.0001,t+dur)
 let p=c.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(bus);p.connect(send);s.start(t);s.stop(t+dur+.05)
}
function dust(f,a,d,t=0){pulse(f,a,d,t,f,'bandpass')}
function strike(f,g,t=0){
 dust(f*3,g*1.1,.064,t)
 pulse(f,g,.11,t,f*.73,'triangle');pulse(f*2.89,g*.32,.173,t)
 pulse(f*4.13,g*.2,.22,t)
}
export function bell(j,t=0,g=.14){
 let f=[293.66,329.63,369.99,440,493.88][j]
 for(let [r,v,l] of [[1,1,2.7],[2.01,.41,1.9],[2.64,.24,1.5],[4.08,.15,.77],[5.37,.13,.38],[.503,.32,1.26]])
  pulse(f*r,g*v,l,t,f*r*.999,'sine',(j-2)*.23)
 dust(2000,.094,.14,t)
}
export function click(k=0){strike(783+Math.random()*68+k*117,.047)}
export function action(i,j,ok){
 if(!enabled)return
 if(i===5)bell(j)
 if(!ok||ok==='mistake'){strike(124,.22);strike(105,.154,.067);return}
 if(i===1){
  if(ok==='select')strike(956,.11)
  else{
   dust(570,.25,.58)
   for(let n=0;n<11;n++){let f=450+Math.random()*435;pulse(f,.048,.127,n*.038,f*1.93)}
   strike(309,.094,.43)
  }
 }else if(i===2){
  dust(536,.34,.29);dust(288,.23,.32);pulse(133,.204,.18,.063,67,'triangle');strike(198,.118,.092)
 }else if(i===4){strike(381,.166);strike(806,.063,.12);pulse(166,.12,.34,0,68)}
 else if(i!==5){strike(i===3?1277:462,.113);strike(251,.079,.055)
  if(i===7&&j>3){dust(473,.204,.37);strike(318,.14,.29)}
 }
 if(ok==='win'){
  dust(143,.35,.84,.08);pulse(84,.25,.97,.09,39,'triangle')
  for(let k=0;k<7;k++)strike(244+k*44,.084,.098+k*.058)
  strike(109,.24,.529);[0,2,4].forEach((k,n)=>bell(k,.54+n*.169,.084))
 }
}
let master=.8,next=0,bar=0,lastScene=-1
export const volume=x=>{master=x}
const scores=[
 [50,57,62,64,69,66,62,57],[45,52,48,55,59,52,60,55],[43,50,55,51,50,46],[52,59,64,66,71,69,66,62,59],[41,48,53,58,55,53,48],
 [50,54,57,62,64,66],[47,54,59,61,62,66,61,54],[43,46,50,51,58,55,50,46],[45,52,57,60,64,67,69,64,60,57],[38,45,50,57,62,64,57,54]]
export function music(scene,t,quiet){
 if(!enabled||!c||quiet)return
 if(lastScene!==scene){next=t;bar=0;lastScene=scene}
 if(t<next)return
 const a=scores[scene],k=bar++%a.length,f=m=>440*2**((m-69)/12),b=f(a[k]+[0,5,-2,0][Math.floor(bar/a.length)%4])
 next=t+[.83,.66,.59,.69,.84,.81,.54,.74,.56,.96][scene]
 if(!k){pulse(b/2,.051,5,0,b/2,'sine',0,.45);pulse(b*.75,.025,4,0,b*.75,'sine',.35,.37)}
 pulse(b,.032,3.6,0,b*.998,'sine',Math.sin(bar)*.42,.073)
 pulse(b*2,.012,2,.014,b*2,'triangle',-.17,.026)
 if(k%3===1)pulse(b*1.5,.012,2,.29,b*1.5,'sine',.3,.11)
}
export function alarm(n){
 if(!enabled)return
 if(n===0){pulse(568,.175,.64,0,35,'triangle');dust(154,.25,.49);pulse(138,.093,1.2,.53,122)}
 else if(n===1){dust(494,.21,1.52);pulse(119,.207,1.32,0,68)}
 else if(n===2||n===8)for(let t of [0,.183,.577]){strike(112,.27,t);dust(529,.32,.19,t)}
 else for(let j=0;j<3;j++)bell((n+j)%5,.26*j,.08)
}

// 头两件对上的那一下。0:钟体苏醒,一串上行的铃;1:三只轮子咬紧、越转越快,匣子弹开
export function awaken(i,d=0){
 if(!enabled)return
 strike(196,.26,d-.02);strike(98,.24,d)
 pulse(72,.42,1.5,d,34,'sine');dust(120,.4,1.1,d)
 if(i===0){
  dust(900,.05,1.6,d+.1);dust(2600,.032,2.3,d+.35)
  for(const [n,m] of [[0,50],[.02,57],[.05,62],[.09,66]])pulse(440*2**((m-69)/12),.052,5.2,d+.12+n,440*2**((m-69)/12),'sine',(n-.04)*6,.5)
  ;[0,1,2,3,4].forEach((k,n)=>bell(k,d+.24+n*.21,.105))
  bell(2,d+1.5,.08);bell(4,d+1.52,.08)
  for(let k=0;k<16;k++)strike(1500+(k%2)*260,.018,d+.7+k*.19)
 }else{
  for(let k=0,x=d+.1;k<22;k++){strike(330+k*17,.05,x);x+=Math.max(.05,.17-k*.009)}
  strike(140,.3,d+.62);dust(300,.3,.4,d+.62)
  ;[1,3,4].forEach((k,n)=>bell(k,d+.95+n*.17,.11))
 }
}
