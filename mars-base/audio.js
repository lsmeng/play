let ctx,master,beat=0,wind
export function audio(volume){
 if(!ctx){ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.destination)
 let b=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),v=b.getChannelData(0)
 for(let i=0;i<v.length;i++)v[i]=Math.random()*2-1
 let source=ctx.createBufferSource(),filter=ctx.createBiquadFilter();source.buffer=b;source.loop=true;filter.type='lowpass';filter.frequency.value=320;wind=ctx.createGain();wind.gain.value=.09;source.connect(filter).connect(wind).connect(master);source.start()}
 ctx.resume();master.gain.value=volume/100
}
function tone(hz,duration,amp,wave='sine',delay=0,bend=1){
 if(!ctx)return
 let o=ctx.createOscillator(),g=ctx.createGain(),now=ctx.currentTime+delay;o.type=wave;o.frequency.setValueAtTime(hz,now);o.frequency.exponentialRampToValueAtTime(hz*bend,now+duration)
 g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(amp,now+Math.min(.06,duration/9));g.gain.exponentialRampToValueAtTime(.0001,now+duration)
 o.connect(g).connect(master);o.start(now);o.stop(now+duration+.05)
}
export function cue(k){
 if(k=='wheel'){tone(410,.16,.2,'square',0,.55);tone(1240,.3,.1,'triangle',.05,.8);tone(92,.4,.34,'sine',.12,.5);return}
 if(k=='burst'){tone(120,.7,.5,'triangle',0,.28);tone(61,.9,.42,'sine',0,.5);return}
 if(k=='fill'){tone(180,1.5,.2,'sawtooth',0,2.1);return}
 if(k=='break'||k=='alarm'||k=='bad'){tone(131,1,.28,'triangle',0,.33);tone(523,.38,.1,'sine',.24,.7);return}
 tone(k=='build'?158:750,.17,.15,'triangle',0,.62)
 if(k=='build'||k=='loot'){tone(96,.61,.3,'sine',0,.4);tone(630,.54,.11,'sine',.12,1.5)}
}
export const scores=[[0,7,14,15,10,7,2,3],[0,3,10,7,14,12,5,2],[0,5,8,15,8,12,7,5],[0,2,3,10,2,15,14,7],[0,7,12,14,19,14,16,9],[0,4,5,12,17,9,4,2],[0,8,13,7,1,5,10,8],[0,3,7,15,12,10,7,14],[0,12,7,6,0,1,6,7],[0,5,12,17,14,9,12,7]]
export function music(s,mode){
 if(!ctx)return
 let k=mode=='title'?0:s.end==1?9:s.shake||s.storm||s.rad||s.hp<65?8:mode=='car'?7:1+s.l%6,i=beat++,root=[55,49,61.74,51.91,65.41,73.42,46.25,55,41.2,65.41][k],note=n=>root*2**(n/12)
 wind.gain.setTargetAtTime(s.storm?.64:.1+Math.abs(s.car.speed)*.025,ctx.currentTime,.24)
 if(i%8==0){tone(root,5,.23,'triangle');tone(note(7),4,.12);tone(note(12),4,.1)}
 if(i%2==0||k>=7){let f=note(scores[k][(i>>1)%8]+(i%2?24:12));tone(f,2,.116);tone(f*2.002,1.7,.04,'triangle',.19)}
 if((i%4==0&&mode!='title')||s.shake)tone(76,.73,.22,'sine',0,.32)
}
export function arrivals(delays){
 delays.forEach((ms,i)=>{tone(98+i*49,.65,.28,'triangle',ms*.1,.65);tone(62,.8,.21,'sine',ms*.1+.08,.42)})
}
// Escaping gas for the opening: band-passed noise whose level follows the leaks.
let gas
export function hiss(level){
 if(!ctx)return
 if(!gas){
 if(!level)return
 const n=ctx.sampleRate*2,b=ctx.createBuffer(1,n,ctx.sampleRate),v=b.getChannelData(0);for(let i=0;i<n;i++)v[i]=Math.random()*2-1
 const src=ctx.createBufferSource(),f=ctx.createBiquadFilter();src.buffer=b;src.loop=true;f.type='bandpass';f.frequency.value=2600;f.Q.value=.45;gas=ctx.createGain();gas.gain.value=0;src.connect(f).connect(gas).connect(master);src.start()
 }
 gas.gain.setTargetAtTime(Math.min(.5,level*.42),ctx.currentTime,.07)
}
export function thump(){tone(74,1.1,.6,'sine',0,.32);tone(147,.35,.3,'triangle',0,.3);[523,659,784].forEach((f,i)=>tone(f,1.5,.11,'sine',.5+i*.13))}
