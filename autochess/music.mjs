// Twelve five-note modes played with plucked partials, breath and drum.
let ctx,master,step=0,scene=0,pace=0,next=0,noise
const lines=['0476420132640712','0235742057231420','7402347520321234','0347210142543671','0123402176432045','0710354507420651','6432670521673401','0412573264710253','3256432012563427','2310421253256721','7240723043210564','4326751207642103','0243576404210352']
const scale=[0,2,4,7,9,12,14,16]
function tone(freq,delay,duration,amp,type='sine',end=1){
 if(!ctx||!master.gain.value)return
 const o=type==='noise'?ctx.createBufferSource():ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay
 if(type==='noise')o.buffer=noise
 else{o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*end,t+duration)}
 o.connect(g).connect(master);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+.007);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 o.start(t);o.stop(t+duration+.02)
}
function pluck(f,d,a){
 tone(f,d,2,a);tone(f*2.003,d,.61,a*.47,'triangle');tone(f*3.97,d,.25,a*.36);tone(0,d,.065,a*.29,'noise')
}
export function sound(k){
 if(k==='hit'||k==='cast'){tone(210,0,.34,.37,'triangle',.19);tone(0,0,.176,.24,'noise');tone(821,0,.17,.078);if(k==='cast')pluck(634,.05,.4)}
 else if(k==='win'||k==='loss'||k==='merge')for(let i=0;i<4;i++)pluck((k==='win'?290:k==='merge'?420:180)*2**(scale[k==='loss'?4-i:i+1]/12),.135*i,.29)
 else if(k==='buy')pluck(510,0,.23)
 else{tone(650,0,.09,.14,'triangle',.52);tone(0,0,.045,.057,'noise')}
}
export function music(c,battle){
 if(c!==scene){step=0;scene=c}
 pace=battle
}
export function unlock(v){
 if(!ctx){
  ctx=new AudioContext()
  master=ctx.createGain();master.connect(ctx.destination)
  noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
  let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
  setInterval(()=>{
   let t=ctx.currentTime
   if(next<t)next=t+.03
   while(next<t+.14){
    let d=next-t,j=step%16,i=+lines[scene][j],base=[146,130,164,110,138][scene%5]
    if(j%4===0)tone(base*(j===8?.75:.5),d,3,.16,'triangle')
    if(j%4!==3||pace)pluck(base*2**(scale[i]/12)*(step%64>=48?2:1),d,.125)
    if(j%8===2)tone(base*2*2**(scale[i]/12),d,1.68,.069,'sine',1.009)
    if(pace&&j%2===0)tone(133,d,.36,.27,'sine',.32)
    step++;next+=pace?.245:.376+scene%4*.026
   }
  },75)
 }
 if(ctx.state==='suspended')ctx.resume()
 master.gain.value=location.search.includes('mute=1')?0:v/100
}
