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
  if(e==='train')return whistle()
  let notes=({hit:[740,1109],flip:[523,784,1046],win:[440,554,659,988,1318],jump:[240],air:[240,360],near:[880,1175,1568],over:[784,1175,1760],arch:[392,587,880],star:[1318,1760,2637],bigstar:[784,1046,1568,2093,2637],fireball:[330,220],beat:[523,784,1175],first:[523,784,1175],second:[392,311],dark:[220,165],hurry:[880,880],bump:[95,64],tumble:[110,82,58],miss:[155,120],land:[78]})[e]||[107,71]
  notes.forEach((f,i)=>{
   let a=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.096
   a.type=f<180?'triangle':'sine';a.frequency.value=f;g.gain.value=0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(f<180?.25:.094,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.72)
   a.connect(g).connect(master);a.start(t);a.stop(t+.77)
  })
 }
 // 汽笛:三个音叠在一起,响两声
 function whistle(){
  if(!ctx)return
  for(let [at,hold] of [[0,.32],[.42,.9]])for(let f of [466,554,698]){
   let a=ctx.createOscillator(),g=ctx.createGain(),q=ctx.createBiquadFilter(),t=ctx.currentTime+at
   a.type='sawtooth';a.frequency.setValueAtTime(f*.96,t);a.frequency.linearRampToValueAtTime(f,t+.08);a.frequency.linearRampToValueAtTime(f*.955,t+hold+.2);q.type='lowpass';q.frequency.value=1500
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+.06);g.gain.setValueAtTime(.05,t+hold);g.gain.exponentialRampToValueAtTime(.0001,t+hold+.22)
   a.connect(q).connect(g).connect(master);a.start(t);a.stop(t+hold+.25)
  }
 }
 // 贴身擦过:一声风
 function whoosh(){
  if(!ctx)return
  let n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),t=ctx.currentTime,b=ctx.createBuffer(1,ctx.sampleRate*.4,ctx.sampleRate),a=b.getChannelData(0)
  for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
  n.buffer=b;f.type='bandpass';f.Q.value=1.1;f.frequency.setValueAtTime(700,t);f.frequency.exponentialRampToValueAtTime(3200,t+.14);f.frequency.exponentialRampToValueAtTime(500,t+.38)
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.55,t+.12);g.gain.exponentialRampToValueAtTime(.0001,t+.38)
  n.connect(f).connect(g).connect(master);n.start(t)
 }
 // 捡雪花:连着捡,音越来越高
 let lastPick=0,rise=0
 function pick(){
  if(!ctx)return
  let t=ctx.currentTime;rise=t-lastPick<.6?Math.min(rise+1,11):0;lastPick=t
  let a=ctx.createOscillator(),g=ctx.createGain()
  a.type='sine';a.frequency.value=988*2**([0,2,4,7,9,12,14,16,19,21,24,26][rise]/12)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.075,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+.24)
  a.connect(g).connect(master);a.start(t);a.stop(t+.25)
 }
 const sleep=on=>{if(ctx)on?ctx.suspend():ctx.resume()}
 return {whistle,unlock,run,volume,event,whoosh,pick,sleep}
}
