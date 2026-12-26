let ctx
export function sound(id,v){
 const state=window.game.s;if(state.silent||!state.save.volume)return
 if(!ctx){if(!navigator.userActivation.hasBeenActive)return;ctx=new AudioContext()}
 const t=ctx.currentTime
 function tone(f,to,d,a,type='sine',delay=0){
  let o=ctx.createOscillator(),b=ctx.createGain(),u=t+delay
  o.type=type;o.frequency.setValueAtTime(f,u);o.frequency.exponentialRampToValueAtTime(to,u+d)
  b.gain.setValueAtTime(.0001,u);b.gain.linearRampToValueAtTime(a*state.save.volume/100,u+.008);b.gain.exponentialRampToValueAtTime(.0001,u+d)
  o.connect(b).connect(ctx.destination);o.start(u);o.stop(u+d+.01)
 }
 if(id==='bell')tone(330*2**(v/5),330*2**(v/5),1,.16)
 if(id==='tap')tone(720,220,.085,.09)
 if(id==='build'){tone(150,50,.32,.3,'triangle');tone(1930,1850,.44,.055,'sine',.035)}
 if(id==='rumble')tone(45+Math.random()*34,30,.28,v*.21,'triangle')
 if(id==='win'||id==='start')[330,495,660,990].slice(0,id==='win'?4:2).forEach((f,i)=>tone(f,f,.8,.13,'sine',.13*i))
 if(id==='rewind')tone(90,620,.7,.1,'triangle')
 if(id==='fail')tone(210,64,.76,.2,'triangle')
 if(id==='crash')for(let i=0;i<75;i++)tone(i%3?65+Math.random()*180:1800+Math.random()*4400,24+Math.random()*40,.2+Math.random(),i%3?.085:.024,'sawtooth',Math.random()*1.6)
}
// One ostinato per station, separate voicing, pedal, meter and transposition.
const motifs=['04879c974270','07439870','0385a357','0279c9724792','479c974502','07cba75b','2597c975','038a57c8','0c7a3573','07c38753a738','49b74027','057c9e975247']
let beat=0,next=0,track=-1
export function music(s){
 if(!ctx||!s.save.music||s.silent||s.save.volume===0)return
 let i=s.phase==='title'?11:s.i,t=ctx.currentTime
 if(track!==i){track=i;beat=0;next=t}
 if(t<next)return
 const seq=motifs[i],step=[.37,.22,.26,.42,.3,.48,.25,.4,.34,.23,.29,.33][i]*(s.phase==='run'?.78:1),root=[55,50,48,50,57,48,53,50,55,46,48,53][i],note=parseInt(seq[beat%seq.length],16)
 next=t+step
 const voice=(p,d,v,w='sine')=>{
  let o=ctx.createOscillator(),a=ctx.createGain(),f=440*2**((p-69)/12)
  o.type=w;o.frequency.value=f;a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(v*s.save.volume/100,t+.036);a.gain.exponentialRampToValueAtTime(.0001,t+d)
  o.connect(a).connect(ctx.destination);o.start(t);o.stop(t+d+.02)
 }
 voice(root+note+12,step*4,.045,i%3?'sine':'triangle')
 if(beat%4===0){let base=root-12+[0,-5,-3,-5][Math.floor(beat/seq.length)%4];voice(base,step*7,.075,'triangle');voice(base+19,step*6,.029)}
 if(beat%3===0)voice(root+note+24,.62,.016)
 beat++
}
