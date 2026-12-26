let ac,bus,echo,last=-1,note=0,vol=.5
export function sound(v){
 vol=new URLSearchParams(location.search).has('mute')?0:v
 if(!ac&&vol){
 ac=new AudioContext();bus=ac.createGain();echo=ac.createDelay();echo.delayTime.value=.31
 let send=ac.createGain();send.gain.value=.28;bus.connect(ac.destination);bus.connect(echo).connect(send).connect(ac.destination);send.connect(echo)}
 if(ac){ac.resume();bus.gain.value=vol*.46}}
function noteAt(f,len,pow,wave='sine',delay=0,end=f){
 if(!ac||!vol)return
 let t=ac.currentTime+delay,a=ac.createOscillator(),b=ac.createGain()
 a.type=wave;a.frequency.setValueAtTime(f,t);a.frequency.exponentialRampToValueAtTime(end,t+len)
 b.gain.setValueAtTime(.0001,t);b.gain.exponentialRampToValueAtTime(pow,t+Math.min(.06,len*.14));b.gain.exponentialRampToValueAtTime(.0001,t+len)
 a.connect(b).connect(bus);a.start(t);a.stop(t+len+.03);a.onended=()=>{a.disconnect();b.disconnect()}
}
export function fx(k,c=0){
 let f=[294,330,392,440,523,587,660][c%7]
 if(k==='win'||k==='page'){[1,1.5,2,2.5].forEach((a,i)=>noteAt(261*a,2,.25,'sine',i*.11));noteAt(94,1.9,.32,'triangle',0,43)}
 else if(k==='chain'){let v=[196,220,261.6,294,349,392,440,523,587,698,784,880][c%12];noteAt(v,1.9,.2);noteAt(v*2.76,.7,.07);noteAt(v*5.4,.26,.035,'triangle')}
 else if(k==='open'){noteAt(98,1.3,.34,'triangle',0,49);[392,523,784].forEach((f,i)=>noteAt(f,1.2,.13,'sine',i*.07))}
 else if(k==='dawn'){[131,196,261.6,392,523,659,784].forEach((f,i)=>noteAt(f,4.2-i*.3,.17-.012*i,'sine',i*.05));noteAt(65,3.4,.4,'triangle',0,49);noteAt(1568,2.2,.04,'sine',.4)}
 else if(k==='fail'){noteAt(156,.9,.42,'triangle',0,58);noteAt(110,.5,.28)}
 else if(k==='step')noteAt(100,.13,.12,'triangle',0,36)
 else if(k==='turn'){noteAt(f,.4,.09);noteAt(80,.09,.2,'triangle',0,42)}
 else {noteAt(f,1.34,.22);noteAt(f*2.003,.68,.09);noteAt(f*3.01,.45,.08,'triangle')}
}
const tunes=['0142353421403210','3246540354210342','0415246135204321','2031456142604532','4565423021342031','1032401564305210','5352404130421201','4213565341203021','0430123524654230','6503415032421032','0123456024565431','3041536024153264']
export function music(l){
 if(!ac||!vol||ac.currentTime<last)return
 let beat=.32+(l%5)*.064
 last=ac.currentTime+beat;let n=note++%16,k=+tunes[l][n],f=[220,247,294,330,370,440,494][k]*[1,.75,1.125,1.333][l%4]
 if(n%4===0){noteAt(f/4,3,.18);noteAt(f*3/8,3,.08,'triangle');noteAt(85,.8,.21,'sine',0,42)}
 if(n%5!==3){noteAt(f,2.3,.106);noteAt(f*2.01,.81,.026,'triangle');if(n%4===2)noteAt(f*1.5,1,.052,'sine',beat/2)}
}
