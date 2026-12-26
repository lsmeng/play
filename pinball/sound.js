let ac,out,noise,next=0,index=0,key=-1
export function audio(v){
 if(!ac){
  ac=new AudioContext({latencyHint:'interactive'});out=ac.createGain()
  let comp=ac.createDynamicsCompressor();out.connect(comp);comp.connect(ac.destination)
  noise=ac.createBuffer(1,ac.sampleRate*.15,ac.sampleRate)
  let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 }
 ac.resume();out.gain.setTargetAtTime(v/100,ac.currentTime,.02)
}
function note(hz,v,d,type='sine',fall=1,delay=0){
 let t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain()
 o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(hz*fall,t+d*.56)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.01)
}
function tap(v,h){
 let b=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain()
 b.buffer=noise;f.frequency.value=h;b.connect(f);f.connect(g);g.connect(out)
 g.gain.value=v;g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.09);b.start()
}
let modes=[[0,2,4,7,9],[0,3,5,7,10],[0,2,5,7,10]]
function scale(n,i){return 110*2**((modes[i%3][n%5]+12*Math.floor(n/5)+[0,3,-2,5,0,-5,2,0,5,-2,3][i])/12)}
const tunes=['5798735269203425','2935032579325573','5538753232537857','7975387597525035','3080387563252032','2579829532802356','7789392385753032','0257932503557925','5520033255307893','9825753279235075','2757357203257879']
export function music(i,boss){
 if(!ac||ac.state!=='running')return
 if(i!==key){index=0;key=i;next=0}
 if(ac.currentTime<next)return
 // Eight responding phrases over a shared pentatonic bass. The last bars
 // leave space for the bells and for the counter cue.
 let bar=index++%256,n=bar%32,j=bar>>5,motif=tunes[i]
 let pos=(n+(j%3)*4)%16,p=+motif[j===3||j===6?15-pos:pos]
 let shift=[0,0,2,1,3,1,2,0][j],f=scale(p+(n>=16?2:0)+shift,i)
 let beat=boss?.175:.27+i%4*.017
 next=ac.currentTime+beat
 if(p&&(n<29||j%2===0)){
  note(f,.062,j===4?.55:1.18,j===6?'sine':'triangle')
  note(f*2.006,.021,.65);note(f,.019,.6,'sine',1,beat*.92)
  if(j%2&&n%4===2)note(scale(p+4,i),.035,beat*3,'sine',1,beat*.5)
 }
 if(n%4===0){
  let a=scale(([0,3,2,0][n>>3]+shift)%5,i)
  note(a/2,.124,2);note(a,.045,2.6);note(124,.08,.35,'sine',.42)
 }
 if(j>=2&&n%8===5)note(scale(3+shift,i),.058,beat*3,'triangle')
 if(boss&&n%2)tap(.032,2750)
}
export function fx(k,n=1,c=1){
 if(!ac)return
 let v=Math.min(.26,.045+n/5300),f=scale(5+Math.min(12,c),0)
 if(k==='flip'||k==='brass'){tap(.43,4000);note(195,.17,.14,'triangle',.43);note(968,.045,.19)}
 if(k==='fox'){note(62,.3,2.4,'sine',.7);tap(.3,900);for(let i=0;i<9;i++)note(scale(3+i,0),.15,1.7,'triangle',1,.3+.07*i)}
 if(k==='warn'){note(164,.21,.42,'triangle',1.5);note(328,.19,.34,'sine',1,.16)}
 if(k==='flare'){tap(.22,1800);note(600,.19,.46,'triangle',.28)}
 if(k==='precision'){for(let i=0;i<3;i++)note(scale(10+i*2,0),.17,1.3,'triangle',1,.055*i)}
 if(k==='wood'){tap(v,1200);note(285,v,.11,'triangle',.59)}
 if(k==='rubber')note(285,.2,.24,'sine',2.3)
 if(k==='jade'||k==='bell'||k==='break'){
  tap(.11,5400);note(f,.19,.84);note(f*(k==='bell'?2.72:2.02),.055,1.1)
  if(k==='break')note(f*1.5,.16,1.3,'triangle',1,.085)
 }
 if(['launch','pulse','push','wake','win','save','ui'].includes(k)){
  tap(.19,1500);note(92,.27,.52,'sine',.6)
  for(let i=0;i<(k==='win'?9:k==='ui'||k==='push'?1:4);i++)note(scale(4+i,2),.14,.77,'triangle',1,.068*i)
 }
 if(['drain','tilt'].includes(k))note(211,.27,.7,'triangle',.31)
}
