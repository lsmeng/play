const notes=[
 [0,2,4,7,9,12,9,7,4,2,7,4],[4,7,11,12,7,4,2,-1,2,4,7,2],
 [0,3,5,7,10,7,5,3,10,12,10,5],[0,5,7,2,9,2,7,9,12,9,7,5],
 [0,7,4,9,12,16,9,7,4,0,-3,2],[-5,0,1,5,8,5,1,0,7,1,5,0],
 [7,0,3,2,7,5,3,2,10,5,3,-2],[9,14,12,9,7,4,7,9,16,14,12,7],
 [0,3,7,12,10,7,3,0,-2,3,0,5],[0,4,7,12,14,16,19,16,14,9,12,7],
 [0,7,9,12,4,2,4,7,0,2,7,9]]
export class Sound{
 start(volume){
  if(!this.ctx){
   let c=this.ctx=new AudioContext()
   this.bus=c.createGain();this.bus.connect(c.destination)
   let b=this.buf=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0)
   for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
   this.wind=this.noise(520,.04,0)
  }
  this.ctx.resume();this.bus.gain.value=volume
 }
 noise(freq,amp,len){
  let c=this.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain()
  f.type='bandpass';f.frequency.value=freq;s.buffer=this.buf;s.loop=true;s.connect(f).connect(g).connect(this.bus);g.gain.value=amp
  s.start();if(len){g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+len);s.stop(c.currentTime+len)}
  return g
 }
 tone(f,amp,len,delay=0,type='sine',end=0){
  let c=this.ctx,o=c.createOscillator(),g=c.createGain(),t=c.currentTime+delay
  o.type=type;o.frequency.setValueAtTime(f,t);if(end)o.frequency.exponentialRampToValueAtTime(end,t+len)
  g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(amp,t+.014);g.gain.exponentialRampToValueAtTime(.0001,t+len)
  o.connect(g).connect(this.bus);o.start(t);o.stop(t+len)
 }
 fx(e,p={}){
  if(!this.ctx)return
  let F=(...a)=>this.tone(...a)
  if(e==='pump')F(294,.24,.32,0,'triangle',1176)
  if(e==='hook'){this.noise(2900,.53,.23);F(186,.31,.11,0,'triangle',733);F(120,.34,.2,.06)}
  if(['loose','land','under'].includes(e)){this.noise(480,.54,.34);F(154,.18,.27,0,'sine',47)}
  if(['bullseye','star','perfect','ride','dash','kick'].includes(e)){
   this.noise(1100,.21,.48)
   let a=392*2**([0,2,4,7,9,12][(p.chain||0)%6]/12)
   F(a,.22,.83);F(1.5*a,.12,.88,.08);F(a*2.02,.056,.42)
  }
  if(['thread','chime','gate','windgate','seal','win','menu'].includes(e))for(let i=0;i<(e==='win'?6:2);i++)F([523,784,988,1174,1318,1568][i],.14,1,i*.114)
  if(e==='fail'){F(245,.27,.58,0,'triangle',55);this.noise(92,1,.89)}
 }
 tick(zone,speed,vol){
  if(!this.ctx)return
  let now=this.ctx.currentTime
  this.bus.gain.setTargetAtTime(vol,now,.08)
  this.wind.gain.setTargetAtTime(speed**2*.00013,now,.15)
  if(this.zone!==zone){this.zone=zone;this.beat=0;this.next=now}
  if(now>=this.next){
   let i=this.beat++,mel=notes[zone],f=196*2**((mel[i%12]+[0,-5,2,0][Math.floor(i/24)%4])/12)
   this.next=now+[.29,.28,.24,.22,.26,.2,.41,.254,.33,.215,.48][zone]
   if(i%8!==7){this.tone(f*2,.075,1.43,0,'triangle');this.tone(f*4.016,.025,.51)}
   if(i%6===0){this.tone(f*.5,.16,3.8);this.tone(f*.752,.089,3.4)}
   if(i%4===0&&speed>14)this.tone(147,.21,.38,0,'sine',46)
  }
 }
}
