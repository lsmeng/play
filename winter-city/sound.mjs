const scores=[
[2,9,14,17,16,9,5,4],[9,16,19,24,21,16,11,9],[0,7,15,12,10,7,3,7],[5,8,12,17,15,8,10,5],[2,5,11,12,5,9,17,12],[7,14,19,23,26,21,19,14],[9,12,14,9,16,17,11,7],[5,12,17,19,24,21,12,17],[4,11,12,16,19,18,11,7],[2,3,10,9,5,14,10,9],[0,9,16,19,21,19,12,9],[7,14,16,23,28,26,19,23],[2,9,17,21,16,14,12,9]]
export function orchestra(opt,mute,get){
 let c,out,step=0,when=0,current=-1,noise
 function tone(t,f,d,v,type='sine',slide=1){
 let a=c.createOscillator(),b=c.createGain()
 a.type=type;a.frequency.value=f;a.frequency.setValueAtTime(f,t);a.frequency.exponentialRampToValueAtTime(f*slide,t+d)
 b.gain.setValueAtTime(.0001,t);b.gain.linearRampToValueAtTime(v,t+Math.min(.09,d*.12));b.gain.exponentialRampToValueAtTime(.0001,t+d)
 a.connect(b);b.connect(out);a.start(t);a.stop(t+d+.01)
 }
 function air(t,d,f,v){
 let a=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain()
 a.buffer=noise;b.type='lowpass';b.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*.15);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 a.connect(b);b.connect(g);g.connect(out);a.start(t);a.stop(t+d)
 }
 function tick(){
 let {mode,s}=get(),k=mode==='home'?12:s.c,t=c.currentTime
 out.gain.setTargetAtTime((mode==='pause'?.002:.005)*opt.vol,t,.06)
 if(current!==k){current=k;when=t;step=0}
 if(when<t)when=t
 while(when<t+.22){
 let notes=scores[k],n=notes[step%8]+[0,-5,3,-2][step>>3&3],f=110*Math.pow(2,n/12)
 tone(when,f*2,2,.084);tone(when,f*4,1,.018,'triangle',.998)
 if(step%4===0){tone(when,f*.5,4.9,.115,'triangle');tone(when,f*.751,4,.086);air(when,3.3,600,.11)}
 if((k===6||k===9)&&step%2===0)tone(when,105,.58,.28,'sine',.34)
 step++;when+=[.62,.48,.83,.52,.64,.49,.32,.45,.55,.39,.75,.55,.72][k]
 }
 }
 return (a,k=0)=>{
 if(mute)return
 if(!c){
 c=new AudioContext();out=c.createGain();out.gain.value=0;out.connect(c.destination);noise=c.createBuffer(1,c.sampleRate*4,c.sampleRate)
 let data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 tick();setInterval(tick,110)
 }
 if(c.state==='suspended')c.resume().catch(()=>{})
 let t=c.currentTime
 if(a==='night'){air(t,1.38,700,.41);tone(t,130,.93,.32,'sine',.32)}
 else if(a==='bell'||a[0]==='p'){let f=220*Math.pow(2,[0,3,5,7,10,12][k%6]/12);tone(t,f,1,.26);tone(t,f*2.03,.77,.08);air(t,.21,4900,.12)}
 else if(a==='hush')return
 else if(a==='take'){air(t,.5,1800,.09);tone(t,196,.6,.08,'triangle')}
 else if(a==='blaze'){air(t,.7,2600,.5);air(t+.1,2.6,700,.28);tone(t,98,1.6,.3,'sine',.6);[0,3,7,10,12,15,19,24].slice(0,k?5:8).forEach((n,i)=>{let u=t+.35+i*(.42-.028*i),f=220*2**(n/12);tone(u,f,1.7,.17);tone(u,f*2.01,1.1,.05)});if(k)tone(t+1.5,147,2.4,.17,'triangle',.5)}
 else if(a==='hit'){air(t,.85,1200,.7);tone(t,91,.74,.5,'triangle',.36)}
 else {tone(t,360,.105,.08,'triangle',.5);air(t,.105,4500,.13)}
 }
}
