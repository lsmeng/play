// Same score and envelopes used by Web Audio and the local cut.
const scores=[
 [0,4,7,12,9,7,4,2],[0,7,10,7,5,3,0,-2],[12,7,5,2,0,2,5,7],[0,0,3,7,0,10,7,3],
 [7,4,0,-3,0,2,4,7],[0,5,7,12,14,12,7,5],[0,3,5,7,10,5,3,5],[12,10,7,3,5,7,5,3],
 [0,7,14,10,14,7,3,-2],[3,7,0,3,5,7,10,12],[0,2,3,7,0,7,8,12],[12,7,4,0,-5,0,2,0],[7,9,12,16,14,12,7,4]]
export function music(n,i,play){
 let root=196*2**([0,2,5,-2,3,-3,7,0,5,2,-5,0,0][n]/12)
 let k=i%8,m=scores[n],f=root*2**((m[k]+[0,0,-5,2][(i>>3)%4])/12)
 if(k!==5||i%16===5){play(f*2,.65,.105);play(f*4.015,.29,.032);play(f*3,.18,.024)}
 if(!(i%4)){play(f*.5,1.62,.13);play(root*.75,1.6,.074)}
 if(i%2===0)play(101,.22,.16,39)
 if(i%8===6)play(f,1.2,.105,1.01*f)
}
export function effect(k,play){
 if(k==='hurt'){play(190,.21,.4,35);play(120,.14,.32,60)}
 if(k==='fan'||k==='dash')for(let j=0;j<6;j++)play(250+j*51,.27,.037,68+j*12)
 if(k==='shot')play(960,.12,.05,320)
 if(k==='road'||k==='burst'){play(87,.53,.31,28);play(121,.31,.23,66)}
 if(k==='boom'){play(64,.9,.5,24);play(150,.45,.3,38);for(let j=0;j<5;j++)play(420-j*60,.22,.06,60)}
 if(k==='nova')for(let i of [1,1.25,1.5,2])play(392*i,.7,.12)
 if(k==='gong'){play(98,1.9,.3,92);play(147,1.6,.16,141);play(233,1.1,.08)}
 if(k==='crack'){play(210,.12,.34,70);play(95,.3,.3,40)}
 if(k==='clink')play(1480,.07,.05,1100)
 if(k==='splash')play(520,.22,.07,140)
 if(k==='death')play(267,.11,.08,87)
 if(k==='bell'||k==='heal')for(let i of [1,2.01,3.26])play(392*i,1.4,.1/i)
 if(k==='coin')for(let i of [0,1,2,3])setTimeout(()=>play(880*[1,1.25,1.5,2][i],.22,.11),i*70)
 if(k==='news'){play(294,.7,.13);play(440,.5,.1);play(74,.6,.22,50)}
 if(k==='arc')play(1220,.15,.09,99)
}
export function audio(config,mute){
 let ctx,master,step=0,due=0,cool={},heard=0,self={}
 function wake(){
 if(mute||!window.AudioContext)return
 if(!ctx){ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.destination)}
 if(ctx.state==='suspended')ctx.resume()
 }
 function voice(f,d,v,to){
 let o=ctx.createOscillator(),a=ctx.createGain(),t=ctx.currentTime
 o.frequency.value=f;if(to)o.frequency.exponentialRampToValueAtTime(to,t+d)
 a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v,t+.009);a.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(a);a.connect(master);o.start();o.stop(t+d)
 }
 function update(g,n){
 if(!ctx||ctx.state!=='running')return
 let t=ctx.currentTime;master.gain.value=self.hush?0:config.vol/10
 if(t>=due){music(n,step++,voice);due=t+(n===12?.41:.32-.016*(n%5))}
 if(g?.news&&g.news.t!==heard){heard=g.news.t;if(g.t-heard<1)effect('news',voice)}
 if(g)for(let e of g.fx)if(e.life>e.d-.04&&!(cool[e.k]>t)){effect(e.k,voice);cool[e.k]=t+.115}
 }
 return Object.assign(self,{hush:false,wake,update,tap:()=>ctx&&voice(640,.24,.09,830)})
}
