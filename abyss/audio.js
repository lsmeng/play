import {score} from './score.js'
export class Sound{
 constructor(mute){this.mute=mute}
 open(){
  if(this.mute||!window.AudioContext)return
  if(this.c){this.c.resume();return}
  const c=this.c=new AudioContext(),out=this.out=c.createGain(),lim=c.createDynamicsCompressor()
  out.gain.value=this.level??.58;out.connect(lim);lim.connect(c.destination)
  let delay=this.delay=c.createDelay(),send=c.createGain(),filter=c.createBiquadFilter()
  delay.delayTime.value=.31;filter.frequency.value=1300;send.gain.value=.31
  delay.connect(filter);filter.connect(send);send.connect(delay);send.connect(out)
  const data=this.data=c.createBuffer(1,c.sampleRate*3,c.sampleRate),x=data.getChannelData(0)
  for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1
  const loop=(freq,type='noise')=>{
   let n=type==='noise'?c.createBufferSource():c.createOscillator(),amp=c.createGain(),b=c.createBiquadFilter()
   if(type==='noise'){n.buffer=data;n.loop=true}else{n.type=type;n.frequency.value=freq}
   b.frequency.value=freq*1.7;b.Q.value=1.5;amp.gain.value=0;n.connect(b);b.connect(amp);amp.connect(out);n.start()
   return {n,amp,b}
  }
  this.air=loop(108);this.vent=loop(655);this.engine=loop(50,'triangle')
  this.last=0
 }
 toggle(){
  this.mute=!this.mute;this.open()
  if(this.c)this.out.gain.setTargetAtTime(this.mute?0:(this.level??.58),(this.time??this.c.currentTime),.06)
 }
 note(f,h,d,v=.15,offset=0,type='sine',pan=0){
  if(!this.c||this.mute)return
  const c=this.c,t=(this.time??c.currentTime)+offset,n=type==='noise'?c.createBufferSource():c.createOscillator(),amp=c.createGain(),p=c.createStereoPanner()
  let fader=n
  if(type==='noise'){n.buffer=this.data;n.loop=true;fader=c.createBiquadFilter();n.connect(fader)}
  else n.type=type
  fader.frequency.setValueAtTime(f,t);fader.frequency.exponentialRampToValueAtTime(h,t+d)
  amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(v,t+Math.min(d*.16,.19));amp.gain.exponentialRampToValueAtTime(.0001,t+d)
  p.pan.value=pan;fader.connect(amp);amp.connect(p);p.connect(this.out);p.connect(this.delay)
  n.start(t);n.stop(t+d+.04)
 }
 play(event,d=0,pan=0){
  const n=this.note.bind(this)
  switch(event){
   case 'duet':
    for(let side of [-.74,.74])[392,440,523,440,494,392,330,294].forEach((f,i)=>n(f*(1+side*.008),f,.96,.145,.49*i+(side>0?.14:0),'sine',side))
    break
   case 'ping':n(1450,925,1,.27);n(615,612,1.6,.17);n(908,906,.56,.12,.24+d/190,'sine',Math.sin(pan));break
   case 'quake':case 'lost':n(112,19,5,.87,0,'noise');n(61,24,4,.48);for(let i=0;i<8;i++)n(170,31,1.15,.26,i*.38,'triangle',Math.sin(i));break
   case 'hit':n(1800,60,.42,.51,0,'noise');n(120,30,.4,.54);break
   case 'box':case 'won':case 'ok':[293.66,440,554.37,659.25].forEach((f,i)=>n(f,f,1.3,.103,i*.119));break
   case 'error':case 'power':n(158,103,.37,.16,0,'triangle');n(158,103,.37,.16,.32,'triangle');break
   case 'hydro':n(85,210,1.5,.33);n(402,264,1.5,.19,.5);break
   case 'sample':case 'station':case 'cache':n(790,72,.57,.33,0,'noise');n(85,120,.46,.26,.17,'triangle');break
   case 'whale':n(168,55,5.6,.19);n(326,142,4.7,.12,.5);n(211,279,4,.12,2.4);break
   default:n(550,350,.085,.085);n(1750,111,.05,.12,0,'noise')
  }
 }
 frame(g,active){
  if(!this.c||this.mute)return
  const now=(this.time??this.c.currentTime),k=active?1:.26,mod=(p,v)=>p.setTargetAtTime(v,now,.2)
  mod(this.air.amp.gain,k*(.27+.11*Math.sin(now*1.4)))
  mod(this.engine.amp.gain,k*(.027+Math.hypot(g.vx,g.vy,g.vz)*.019));mod(this.engine.n.frequency,49+Math.hypot(g.vx,g.vz)*9)
  let dist=60
  for(let v of g.vents)dist=Math.min(dist,Math.hypot(g.x-v.x,g.z-v.z))
  mod(this.vent.amp.gain,k*.59*Math.exp(-dist/13))
  if(active)score(this,g,now)
  if(now>this.last){
   this.last=now+8
   if(g.zone<2&&now%32<8)this.play('whale')
   if(g.air<20||g.hull<20)this.play('power')
  }
 }
}
