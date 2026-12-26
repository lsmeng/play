const scores=['02473240','03476153','05743274','24574205','04695742','03185316','01735432','04707427','24697543','05342752','47593270','02467974']
let ctx,bus,next=0,count=0
export function start(volume){
 if(location.search.includes('mute=1')||!window.AudioContext)return
 if(!ctx){ctx=new AudioContext();bus=ctx.createGain();bus.connect(ctx.destination)}
 ctx.resume();bus.gain.value=volume*.055
}
function tone(f,vol=1,d=.3,delay=0,type='sine',end=f){
 if(!ctx)return
 let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay
 o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g);g.connect(bus);o.start(t);o.stop(t+d+.04)
}
export function music(ch){
 if(!ctx||ctx.currentTime<next)return
 let i=count++%32,j=i%8,f=[220,246.94,196,293.66,174.61,261.63][ch%6]*2**((+scores[ch][j]+[0,5,7,3][i>>3])/12)
 tone(f,.32,1.12,0,ch%2?'triangle':'sine');tone(f*2.005,.11,.67)
 if(i%4===0)tone(f*.5,.55,1.6)
 if(ch%3===1)tone(f*1.5,.18,.43,.13)
 next=ctx.currentTime+.41-.025*(ch%7)
}
export function sound({k,n}){
 if(k==='ring'||k==='star'||k==='key'||k==='win'){
 let f=k==='star'?1046:k==='key'?784:440*2**([0,4,7,12,14,16,19,21,24][n%9]/12)
 tone(f,1,1.65);tone(f*2.012,.42,1);tone(f*3.76,.16,.32)
 if(k==='win')for(let i=0;i<5;i++)tone(440*2**([0,4,7,12,19][i]/12),.94,2,.12*i)
 }else if(k==='note'){
 let f=440*2**([0,4,7,9,12,16,19,21,24,21,19,16,12,9,7,4][n%16]/12)
 tone(f,.62,.62,0,'triangle');tone(f*3.01,.12,.16);tone(300,.36,.06,0,'triangle',120)
 }else if(k==='fail')tone(292,.64,.63,0,'triangle',93)
 else if(k==='tap'||k==='wood'){tone(k==='wood'?327:660,.73,.12,0,'triangle',89);tone(1492,.28,.21)}
 else if(k==='send'||k==='launch'){tone(165,.75,.34,0,'triangle',718);tone(110,1.35,.23,0,'sine',45)}
 else tone(612,.41,.085,0,'triangle',398)
}
