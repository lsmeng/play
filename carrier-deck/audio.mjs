// Shared score for realtime play and OfflineAudioContext capture.
const patterns=[
 [2,9,14,16,17,14,9,5],[0,7,12,15,14,10,7,3],[4,11,14,11,16,11,14,7],[2,2,5,9,10,9,17,14],
 [7,10,14,17,10,5,12,14],[5,0,7,12,8,7,3,10],[1,8,1,9,4,8,11,4],[4,7,11,14,19,16,11,7],
 [0,5,7,9,7,4,2,7],[3,6,8,10,13,8,11,6],[2,5,10,14,17,5,10,12],[0,12,7,15,5,8,10,19],
 [2,9,17,14,16,9,5,12],[5,12,16,19,17,16,12,9]
]
export function mixer(ac,level=1){
 let out=ac.createGain(),main=ac.createDynamicsCompressor()
 out.connect(main);main.connect(ac.destination);out.gain.value=level
 let buff=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),data=buff.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 function sound(t,f,e,a,d,w='sine',attack=.015,pan=0){
  let gain=ac.createGain(),node,bus=ac.createStereoPanner()
  if(w==='noise'){
   node=ac.createBufferSource();node.buffer=buff;node.loop=true
   let filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.setValueAtTime(f,t);filter.frequency.exponentialRampToValueAtTime(e,t+d)
   node.connect(filter);filter.connect(gain)
  }else{
   node=ac.createOscillator();node.type=w;node.frequency.setValueAtTime(f,t);node.frequency.exponentialRampToValueAtTime(e,t+d);node.connect(gain)
  }
  gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(a,t+attack);gain.gain.exponentialRampToValueAtTime(.0001,t+d)
  bus.pan.value=pan;gain.connect(bus);bus.connect(out);node.start(t);node.stop(t+d+.01)
 }
 function music(t,id,i){
  let a=patterns[id],b=i%32,k=b%8,drone=[0,-5,-2,-7][Math.floor(b/8)],v=110*2**((a[(k+Math.floor(i/32)*2)%8]+drone)/12)
  if(!(i%8)){
   let f=55*2**((a[0]+drone)/12)
   sound(t,f,f,.112,3.2,'triangle',.32);sound(t,f*3,f*3.003,.048,3.5,'sine',.55,-.47)
   sound(t,390,880,.062,3.8,'noise',.81)
  }
  if(!(i%2)||id%3===0||k===5){
   sound(t,v*2,v*2.002,.046,1.8,id%2?'sine':'triangle',.032,.26)
   sound(t+.214,v*2,v*2,.016,1.62,'sine',.023,-.46)
  }
  if(id<12){
   if(k===0||k===3&&id%2||k===6)sound(t,132,37,.17,.45)
   if(i%4===2)sound(t,2300,290,.072,.36,'noise')
   if(i%2)sound(t,7000,2700,.018,.115,'noise',.003)
  }
 }
 function fx(msg,t=ac.currentTime){
  if(['perfect','launch'].includes(msg)){
   sound(t,111,34,.5,.84);sound(t,570,6100,.47,3,'noise',.56);sound(t+.13,108,340,.096,2.23,'sawtooth',.54)
   if(msg==='perfect')sound(t+.08,900,1680,.081,.46)
  }else if(['late','dry','fire','lost'].includes(msg)){
   sound(t,124,42,.36,1.6,'triangle');sound(t,3210,270,.32,1.52,'noise')
   for(let j=0;j<3;j++)sound(t+.23*j,443,293,.077,.29,'square')
  }else if(msg==='caught'||msg==='raise'||msg==='lower'||msg==='taxi'){
   sound(t,160,53,.221,.46);sound(t,1400,330,.18,.87,'noise');sound(t+.06,82,110,.04,1.39,'triangle')
  }else if(msg==='radio'||msg==='call'||msg==='land'){
   sound(t,1500,3600,.092,.58,'noise');sound(t,712,712,.062,.17);sound(t+.18,966,966,.05,.32)
  }else if(['won','ready','away','safe','accept'].includes(msg)){
   for(let [i,f] of [440,660,880].entries())sound(t+i*.096,f,f,.07,.53)
  }else{sound(t,810,445,.041,.09);sound(t,4500,500,.046,.105,'noise')}
 }
 return {fx,music,out,step:id=>60/[88,105,73,116,82,127,78,120,91,111,86,124,72,98][id]/2}
}
let ac,mix,n=0,t=0
export function unlock(g){
 if(g.mute)return
 if(!ac){ac=new AudioContext();mix=mixer(ac,g.cfg.vol)}
 if(ac.state==='suspended')ac.resume()
}
export function play(msg){mix?.fx(msg)}
export function score(g){
 if(!ac||ac.state!=='running')return
 let id=g.menu==='title'||g.menu==='intro'?12:g.s.end?13:g.s.l
 mix.out.gain.value=g.cfg.vol*(g.menu==='pause'?.4:1)
 if(t<ac.currentTime)t=ac.currentTime
 while(t<ac.currentTime+.16){mix.music(t,id,n++);t+=mix.step(id)}
}
