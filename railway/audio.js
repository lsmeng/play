let grains,ctx,master,wind,motor,noise,beat=0,phrase=0
function note(freq,len,vol,shape='sine',after=0,pitch=1){
 let a=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+after
 a.type=shape;a.frequency.setValueAtTime(freq,t);a.frequency.exponentialRampToValueAtTime(freq*pitch,t+len)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 a.connect(g).connect(master);a.start(t);a.stop(t+len+.02)
}
export function sound(k,silent,vol=3){
 if(!ctx&&silent)return
 if(!ctx){
  ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.destination)
  let buffer=ctx.createBuffer(1,ctx.sampleRate*6,ctx.sampleRate)
  let data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  grains=buffer
  let src=ctx.createBufferSource();noise=ctx.createBiquadFilter();wind=ctx.createGain()
  src.buffer=buffer;src.loop=true;src.connect(noise).connect(wind).connect(master);src.start()
  let a=ctx.createOscillator();motor=ctx.createGain();motor.gain.value=0;a.frequency.value=66;a.type='triangle';a.connect(motor).connect(master);a.start()
 }
 master.gain.value=silent?0:.178*vol
 if(silent)return
 if(k==='clack'){note(1250+Math.random()*180,.05,.12,'square',0,.4);note(210,.09,.2,'triangle',.012,.5)}
 else if(k==='whistle'){for(let [f,d] of [[587,0],[740,.012],[880,.02]]){note(f,.34,.05,'triangle',d,1.02);note(f,.95,.062,'triangle',.44+d,.985)}hiss(.34,.05,3200);hiss(.9,.06,3000,.44)}
 else if(k==='steam')hiss(1.1,.16,2400)
 else if(k==='cash')[1319,1568,2093].forEach((n,i)=>note(n,.5,.085,'sine',i*.07))
 else if(k==='click')note(830,.08,.096,'triangle',0,.53)
 else if(k==='order'){for(let i of [349,440,523])note(i,1.1,.113,'sine',.08,1.03)}
 else if(k==='build'||k==='repair'){for(let i=0;i<4;i++)note(148+i*39,.28,.22,'triangle',i*.089,.55)}
 else if(k==='break')note(97,2,.34,'sawtooth',0,.34)
 else (k==='end'||k==='town'?[440,554,659,880]:[784,988]).forEach((n,i)=>note(n,1.1,.117,'sine',i*.115))
}
function hiss(len,vol,freq,after=0){
 if(!ctx)return
 let t=ctx.currentTime+after,a=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain()
 a.buffer=grains;a.loop=true;f.type='bandpass';f.frequency.value=freq;f.Q.value=.7
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 a.connect(f).connect(g).connect(master);a.start(t,Math.random()*4);a.stop(t+len+.02)
}
export const chuff=v=>hiss(.17,.05+.0025*v,760+v*14)
export function ambience(time,rain,v,scene){
 if(!ctx)return
 wind.gain.value=rain?.31:.105+.035*Math.sin(.73*time)
 noise.frequency.value=rain?1910:420+Math.sin(.65*time)*158
 motor.gain.value=v*.004
 if(v>1&&time>beat){
  beat=time+4.5/v;note(118,.118,.17,'triangle',0,.45);note(139,.12,.16,'triangle',.084,.31)
 }
 let [root,pace,seq]=pieces[rain?11:scene]
 if(time>phrase){
  let i=Math.floor(time/pace)%seq.length;phrase=time+pace*.97
  note(root*2**(seq[i]/12),pace*4.4,.054,scene%3===1?'sine':'triangle')
  if(i%4===0)note(root*.5*2**(seq[i]/12),pace*6,.064)
  if(i%8===4)note(root*2**((seq[i]+7)/12),pace*3,.027,'sine',pace*.5)
 }
}
const pieces=[
 [130.81,.69,[0,7,14,16,19,23,16,14,-5,2,11,14,16,19,14,9,-3,4,12,14,16,21,12,7,-5,2,7,11,14,19,16,14]],
 [146.83,.62,[0,7,12,14,4,9,12,16,7,12,14,19,2,7,11,14]],
 [123.47,.48,[0,7,10,15,5,7,12,10,3,7,15,19,5,12,17,12]],
 [164.81,.51,[0,12,7,9,5,14,12,7,4,7,9,12,2,14,11,7]],
 [110,.82,[0,7,12,15,-2,5,10,14,-5,2,7,14,-7,0,8,12]],
 [138.59,.61,[0,4,11,14,-3,4,9,13,2,9,14,16,-5,2,9,14]],
 [98,.41,[0,7,12,7,3,10,15,10,5,12,17,12,-2,5,10,14]],
 [155.56,.67,[-5,2,7,9,0,7,14,12,5,9,12,16,2,9,14,19]],
 [174.61,.47,[0,5,9,12,7,11,14,19,4,9,12,16,2,7,11,14]],
 [116.54,.75,[0,7,15,19,3,10,17,22,-5,2,10,14,-2,5,12,17]],
 [146.83,.7,[0,7,9,14,4,11,16,19,5,12,16,21,7,14,19,23,2,9,14,21,0,7,12,19]],
 [87.31,.43,[0,7,14,15,0,7,12,14,-2,5,10,14,-5,2,7,12]]
]
