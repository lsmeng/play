import {sequencer} from './score.mjs'
export function music(){
 let master,tune,ctx,out,hiss,wind,rumble
 function unlock(){
  if(ctx){ctx.resume();return}
  ctx=new AudioContext();out=ctx.createGain();master=ctx.createGain();out.connect(master);master.connect(ctx.destination);tune=sequencer(ctx,out);out.gain.value=0
  const pad=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),a=pad.getChannelData(0)
  for(let j=0;j<a.length;j++)a[j]=Math.random()*2-1
  function noise(f,type){
   let n=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain()
   n.buffer=pad;n.loop=true;filter.type=type;filter.frequency.value=f;g.gain.value=.001
   n.connect(filter).connect(g).connect(out);n.start();return g.gain
  }
  wind=noise(820,'lowpass');hiss=noise(4900,'bandpass');rumble=noise(110,'lowpass')
 }
 function volume(off,gain=1){if(master)master.gain.setTargetAtTime(gain,ctx.currentTime,.02);if(out)out.gain.setTargetAtTime(off?0:.55,ctx.currentTime,.05)}
 function run(p){
  if(!ctx)return
  tune(p);let t=ctx.currentTime
  wind.setTargetAtTime(p.v/69,t,.11)
  hiss.setTargetAtTime(p.h<.1?.085+Math.abs(p.lean)*.28+p.land*.5:.016,t,.045)
  rumble.setTargetAtTime(p.race?Math.max(.2,(70-p.gap)*.065):.22,t,.14)
 }
 function event(e){
  if(!ctx)return
  let notes=({hit:[740,1109],flip:[523,784,1046],win:[440,554,659,988,1318],jump:[240],miss:[155,120],land:[78]})[e]||[107,71]
  notes.forEach((f,i)=>{
   let a=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.096
   a.type=f<180?'triangle':'sine';a.frequency.value=f;g.gain.value=0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(f<180?.25:.094,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.72)
   a.connect(g).connect(master);a.start(t);a.stop(t+.77)
  })
 }
 return {unlock,run,volume,event}
}
