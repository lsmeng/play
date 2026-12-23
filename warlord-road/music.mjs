let ctx,out,idx=0,interval,noise
const motif=[0,7,12,9,4,7,2,0, -3,4,7,12,14,9,7,4, 2,9,12,16,14,12,9,7,4,7,2,0,-5,-3,0,7]
const scores=[
 motif,
 [0,2,7,9,7,2,0,-5,2,7,9,14,9,7,2,4,0,2,4,7,9,4,2,0,7,9,12,14,7,2,0,-5],
 [-5,0,2,0,4,2,7,9,4,0,-3,0,4,7,2,-3,-5,0,2,7,9,4,7,2,0,4,7,12,9,7,4,0],
 [0,-5,7,4,-3,2,0,9,2,-3,0,4,9,12,7,2,0,-3,4,9,7,12,14,4,2,7,0,7,4,12,0,-5],
 [0,0,7,0,2,4,7,4,0,0,12,9,7,4,7,2,-3,4,2,0,-5,7,0,7,-3,4,2,7,9,4,2,0],
 [7,4,7,9,12,14,12,4,7,9,14,16,12,9,7,9,7,9,12,16,19,16,14,7,9,7,4,2,7,4,2,0],
 [12,9,7,2,9,7,0,-3,4,7,4,0,2,0,-5,-3,0,4,7,0,-3,2,0,-5,0,-3,-5,0,2,-5,-3,0],
 [0,4,2,0,7,4,0,7,2,4,9,7,12,7,9,7,12,14,16,12,9,14,7,9,7,2,4,0,7,4,2,0],
 [7,7,9,2,7,2,0,2,7,9,7,4,9,7,12,9,14,12,7,9,14,7,4,2,0,-3,0,4,7,4,2,0],
 [0,7,4,12,2,9,7,14,4,12,9,16,7,14,9,16,12,19,16,14,9,12,7,9,4,7,2,4,7,4,0,-5]
]
let cue=0,volume=.48
export function score(page,index,rank,level){
 const next=page==='fight'?(rank===2?4:rank===1?8:index):page==='map'?7:page==='win'?9:page==='lose'?6:page==='title'?0:5
 if(cue!==next){idx=0;cue=next}
 volume=.48*level/4
 if(out&&out.gain.value)out.gain.value=volume
}
export function audio(on){
 if(!on){if(out)out.gain.value=0;return}
 if(!ctx){
 ctx=new AudioContext();out=ctx.createGain();out.connect(ctx.destination)
 noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);let a=noise.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 const beat=()=>{
 interval=setTimeout(beat,[510,462,613,314,252,574,660,497,308,439][cue])
 if(!out.gain.value)return
 let n=scores[cue][idx%32],f=[146.83,164.81,123.47,146.83,110,174.61,130.81,146.83,164.81,196][cue]*2**(n/12)
 if(!(idx%4)){tone(f/2,.18,3);tone(78,.28,.45,40)}
 if(idx%8!==7){tone(f,.14,1.8);tone(f*2.006,.046,.84);tone(f*3,.024,.5)}
 if([3,4,8].includes(cue)&&idx%2)tone(225,.21,.21,62)
 if(cue===2||cue===6)tone(f*1.5,.055,2.5,f*1.501,.24)
 if(cue===9)tone(f*2,.06,.83,f*2,.12)
 idx++
 };beat()
 }
 ctx.resume();out.gain.value=volume
}
function tone(f,v,d,to=f,delay=0,type='sine'){
 const g=ctx.createGain(),t=ctx.currentTime+delay,o=type==='noise'?ctx.createBufferSource():ctx.createOscillator()
 if(type==='noise'){o.buffer=noise;let q=ctx.createBiquadFilter();q.type='bandpass';q.frequency.setValueAtTime(f,t);q.frequency.exponentialRampToValueAtTime(to,t+d);o.connect(q).connect(g)}
 else{o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);o.connect(g)}
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(out);o.start(t);o.stop(t+d)
}
export function sound(k){
 if(!ctx||!out.gain.value)return
 if(k==='drum')tone(149,.65,.48,46)
 if(k==='stick')tone(730,.44,.13,452)
 if(k==='bell')tone(1170,.35,1.23,1120)
 if(k==='tap')tone(580,.15,.13,300)
 if(k==='charge'){tone(84,.52,.55,307);tone(380,.37,.47,7400,.03,'noise')}
 if(k==='crack'){tone(1670,.24,.6,1430);tone(224,.39,.23,58,.046)}
 if(k.startsWith('link'))tone([880,659,440][Number(k.at(-1))],.21,.41)
 if(k==='swish')tone(620,.52,.32,6800,.03,'noise')
 if(k==='guard'||k==='hit'||k==='gong'){
 tone(132,.7,.43,33);tone(3200,.7,.22,450,0,'noise')
 for(let n of [1,1.53,2.95,4.71])tone((k==='gong'?174:k==='guard'?520:310)*n,.13/n,k==='gong'?2:.53)
 }
}
