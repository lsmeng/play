// One score per peak. Each has a bass cycle, melody, tempo and rhythmic rests.
const music=[
 [55,102,[0,5,7,4],[0,4,7,12,11,7,4,2]],
 [50,114,[0,-2,3,-5],[7,3,0,10,7,5,3,0]],
 [47,128,[0,-4,-2,-5],[12,0,7,3,10,3,7,0]],
 [57,132,[0,3,-2,5],[0,7,12,7,3,7,10,15]],
 [52,107,[0,7,5,-2],[4,9,11,16,14,11,7,2]],
 [45,144,[0,5,-2,3],[12,7,10,3,0,7,3,5]],
 [48,120,[0,4,7,9],[7,4,2,0,12,9,7,4]],
 [55,118,[0,2,5,4],[4,11,9,7,4,0,4,7]],
 [46,136,[0,-5,-2,-7],[0,3,7,3,12,10,7,5]],
 [50,96,[0,5,2,7],[9,7,4,0,2,4,7,11]],
 [49,156,[0,-2,-5,-4],[0,0,12,7,3,10,7,3]],
 [54,124,[0,5,9,7],[0,7,11,14,16,11,9,7]]
]
export function sequencer(ctx,out){
 let next=0,beat=0,prev=-1
 function pluck(t,f,gain,hold,type='sine'){
  let a=ctx.createOscillator(),b=ctx.createGain()
  a.type=type;a.frequency.value=f;b.gain.setValueAtTime(0,t)
  b.gain.linearRampToValueAtTime(gain,t+.023);b.gain.exponentialRampToValueAtTime(.0001,t+hold)
  a.connect(b).connect(out);a.start(t);a.stop(t+hold+.02)
 }
 return p=>{
  let i=p.m.i,now=ctx.currentTime
  if(i!==prev||next<now-.3){prev=i;beat=0;next=now+.021}
  if(now+.085<next)return
  let [key,bpm,cycle,mel]=music[i],j=beat%8,base=key+cycle[(beat>>3)%4],freq=n=>440*2**((base-69+n)/12)
  if(!j||j===4)pluck(next,freq(-12),.16,1.6,'triangle')
  if(!j)pluck(next,freq(7),.055,2.8)
  if((beat+i)%5||p.boost>0)pluck(next,freq(mel[j]+(p.fly?12:0)),j%2?.045:.076,p.fly?1.74:1.1)
  if(!p.fly&&p.race&&j%2===0)pluck(next,61,.12,.14)
  beat++;next+=30/bpm
 }
}
