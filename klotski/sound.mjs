// Resonant modes of wood, bronze and stone, plus the stick-slip noise of the slide.
let audio,noise
export let mute=location.search.includes('mute=1')
export function unlock(){
 if(mute)return
 if(!audio){
  audio=new AudioContext();bus=audio.createGain();bus.gain.value=volume;bus.connect(audio.destination);setInterval(schedule,90)
  noise=audio.createBuffer(1,audio.sampleRate,audio.sampleRate)
  let d=noise.getChannelData(0)
  for(let i=0;i<d.length;i++)d[i]=(Math.random()-.5)*(.74+.26*Math.sin(i*.004))
 }
 if(audio.state==='suspended')audio.resume()
}
export function toggle(){mute=!mute;if(!mute)unlock();else audio?.suspend()}
export function sound(type,theme=0){
 if(mute)return
 if(window.recordNote)window.recordNote(type,theme)
 if(audio)synth(audio,noise,audio.currentTime,type,theme)
}
export function synth(ctx,n,t,type,m=0){
 function tone(freq,dur,vol,delay=0,wave='sine'){
  let a=ctx.createOscillator(),g=ctx.createGain(),at=t+delay;a.frequency.setValueAtTime(freq,at);a.frequency.exponentialRampToValueAtTime(.966*freq,at+dur);a.type=wave
  g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(vol,at+.004);g.gain.exponentialRampToValueAtTime(.0001,at+dur)
  a.connect(g).connect(bus||ctx.destination);a.start(at);a.stop(at+dur+.02)
 }
 function rasp(freq,dur,vol,delay=0){
  let s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=n;f.type='bandpass';f.frequency.value=freq
  g.gain.setValueAtTime(0,t+delay);g.gain.linearRampToValueAtTime(vol,t+delay+.01);g.gain.exponentialRampToValueAtTime(.0001,t+delay+dur)
  s.connect(f).connect(g).connect(bus||ctx.destination);s.start(t+delay);s.stop(t+delay+dur)
 }
 if(type==='win'){
  for(let k=0;k<6;k++){tone(121+k*11,.33,.23,k*.133);rasp(600,.38,.6,k*.128)}
  ;[196,294,392,587,659,784].forEach((f,i)=>{tone(f,2,.094,.8+i*.159);tone(f*2.004,1,.04,.8+i*.159)})
 }else if(type==='move'){
  let f=[235,689,403][m]
  rasp(535,.32,.56);rasp(1947,.19,.16,.039)
  tone(165,.14,.094);tone(f,.21+m*.25,.21,.119);tone(f*2.54,.116+m*.15,.087,.12)
 }else if(type==='bump'){tone(124,.14,.26);rasp(940,.13,.34)}
 else if(type==='hint'){tone(698,.61,.083);tone(1046,.59,.084,.094)}
 else if(type==='water'){rasp(370,.46,.58);rasp(1490,.33,.16,.08);tone(577,.27,.083,.14)}
 else if(type==='bolt'){rasp(2230,.253,.5);tone(213,.18,.16,.025);rasp(772,.231,.65,.14);tone(76,.41,.27,.13)}
 else if(type==='hooves'){for(let i=0;i<3;i++){tone(149-i*12,.16,.21,.094*i);rasp(614,.12,.37,.094*i)}}
 else if(type==='night'){rasp(804,.295,.193);tone(278,.179,.082,.089)}
 else if(type==='turn'){rasp(398,.217,.51);for(let i=0;i<3;i++)tone(392+i*49,.109,.153,i*.057)}
 else if(type==='ice'){rasp(2441,.433,.26);tone(1431,.49,.089,.19);tone(999,.28,.11,.226)}
 else if(type==='lamp'){rasp(1900,.24,.28);tone(664,.66,.082);tone(1328,.57,.045)}
 else if(type==='alarm'){tone(174,.65,.213);tone(139,.69,.174,.169);rasp(181,.438,.44)}
 else {tone(413,.135,.11);tone(975,.091,.042);rasp(1522,.086,.14)}
}

// Pluck, open fifth drones and muted drum strokes. Each tune has its own
// phrasing, tempo, bass and four-bar variation.
const scores=[
 [146.83,.295,'0543202-2035-3-2','0241'],
 [130.81,.443,'0245-754324-2-0-','0312'],
 [164.81,.218,'0203-52002035752','0204'],
 [110,.317,'432-014-565-432-','2413'],
 [123.47,.482,'6--4-31--2-0-1--','3021'],
 [146.83,.357,'013-245-356-4210','0124'],
 [196,.406,'876-53-2-457-654','4210'],
 [123.47,.268,'4-203-142-4532-1','3102'],
 [110,.384,'0-132-0-4-321-2-','1032'],
 [130.81,.514,'7-540-2-3--21-0-','0340'],
 [146.83,.435,'03-2475-43-2-0--','0342']
]
let tune=10,next=0,step=0,bus,volume=.68,music=.56
export function score(i,v,m){
 volume=v;music=m
 if(bus)bus.gain.setTargetAtTime(volume,audio.currentTime,.03)
 if(i!==tune){tune=i;step=0;next=0}
}
function schedule(){
 if(!audio||mute||audio.state!=='running'||!music)return
 let [root,dt,melody,bass]=scores[tune],now=audio.currentTime
 if(next<now-.1)next=now+.04
 function note(f,d,t,v,drum=false){
  let o=audio.createOscillator(),g=audio.createGain()
  o.frequency.value=f
  if(drum){o.frequency.setValueAtTime(f*2,t);o.frequency.exponentialRampToValueAtTime(f,t+.086)}
  g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(v*music,t+.008);g.gain.exponentialRampToValueAtTime(.00001,t+d)
  o.connect(g).connect(bus);o.start(t);o.stop(t+d+.01)
 }
 const pitch=i=>root*[1,9/8,5/4,1.5,5/3][i%5]*2**Math.floor(i/5)
 while(next<now+.22){
  let j=step%16,k=(step>>4)%4,x=melody[j],b=+bass[k]
  if(j%8===0){note(pitch(b)/2,dt*10,next,.116);note(pitch(b)*.75,dt*9,next,.049)}
  if([0,2,7,8].includes(tune)&&j%4===0)note(69,.29,next,.139,true)
  if(x&&x!=='-'){
   let f=pitch(+x+(k===2?2:k===1&&j%3===0?1:0))
   note(f,1.95,next,.124);note(f*2.004,.94,next,.055);note(f*3.011,.38,next,.023);note(f*1.002,1.36,next+dt*.72,.028)
  }
  next+=dt;step++
 }
}
