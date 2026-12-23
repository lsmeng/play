let ctx,out,wind,melody=0,beat=0,next=0,vol=.44,silent=new URLSearchParams(location.search).get('mute')=='1'
const tunes=['02475421','42079754','75242012','04214579','24579754','75421702','02145421','47542047','02542102','45794210','74210214','24757942']
const notes=[0,2,4,7,9,12,14,16,19,21]
export function init(){
 if(silent)return
 if(ctx){ctx.resume();return}
 ctx=new AudioContext();out=ctx.createGain();out.gain.value=vol;out.connect(ctx.destination)
 let d=ctx.createDelay(),e=ctx.createGain();d.delayTime.value=.39;e.gain.value=.19;out.connect(d);d.connect(e);e.connect(d);e.connect(ctx.destination)
 let noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),a=noise.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 let n=ctx.createBufferSource();n.buffer=noise;n.loop=true
 let f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=1900;wind=ctx.createGain();wind.gain.value=.005;n.connect(f).connect(wind).connect(out);n.start()
}
export function volume(v){vol=v;if(out)out.gain.value=vol}
function pluck(hz,delay=0,dur=1.1,v=.16,type='sine'){
 if(!ctx)return
 let t=ctx.currentTime+delay,o=ctx.createOscillator(),a=ctx.createGain()
 o.type=type;o.frequency.value=hz;a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(v,t+.013);a.gain.exponentialRampToValueAtTime(.0001,t+dur)
 o.connect(a).connect(out);o.start(t);o.stop(t+dur+.03)
}
export function fx(i,delay=0){
 let f=220*2**(notes[i%10]/12)
 pluck(f,delay);pluck(f*2.003,delay,.31,.045,'triangle');pluck(i?114:71,delay,.14,.13)
 if(i==8)for(let k=1;k<=3;k++)pluck(f*(1+k*.5),delay+.17*k,1.75,.082)
}
export function music(g,pause){
 if(!ctx)return
 wind.gain.value=pause?0:g.weather==1?.105:.008
 let t=ctx.currentTime
 if(pause||t<next)return
 if(melody!=g.id){melody=g.id;beat=0}
 let i=beat++%16,n=+tunes[melody][i%8],f=196*2**((notes[n]+[0,-5,2,0,5,-3,2,-5,0,3,-2,0][melody])/12)
 if(i!=15)pluck(f*(i>=8?.5:1),0,2.4,.082,i%3?'sine':'triangle')
 if(i%4==0){pluck(f/4,0,4,.11);pluck(f*1.5,.28,2,.044)}
 if(g.weather==1)pluck(770+Math.random()*370,.2,.16,.039)
 next=t+(.47+melody%4*.052)*(i%4==3?2:1)
}
