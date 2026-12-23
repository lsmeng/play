let ac,out,prev=-1,kills=0,cut=0,lv=0,hp=0,turned=false,joined=false
const tunes=[[0,2,4,7,9],[0,3,5,7,10],[0,2,5,7,9],[0,2,3,7,8],[0,2,4,6,9],[0,3,5,8,10],[0,2,5,7,10],[0,3,6,7,10],[0,4,5,7,9],[0,2,4,7,11],[0,1,3,7,8],[0,2,3,5,7]]
export function volume(v){
 if(location.search.includes('mute=1'))return
 if(!ac){
 ac=new AudioContext();out=ac.createGain();let limiter=ac.createDynamicsCompressor(),d=ac.createDelay(),f=ac.createGain()
 d.delayTime.value=.278;f.gain.value=.22;out.connect(limiter);out.connect(d);d.connect(f);f.connect(d);f.connect(limiter);limiter.connect(ac.destination)
 }
 ac.resume();out.gain.value=v
}
function note(a,b,hz,d,v,type='sine',to=0,delay=0){
 let o=a.createOscillator(),g=a.createGain(),t=a.currentTime+delay
 o.type=type;o.frequency.setValueAtTime(hz,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g);g.connect(b);o.start(t);o.stop(t+d+.01)
}
export function track(a,b,n,i,intense){
 let tune=tunes[n],root=[146.83,130.81,164.81,110,123.47,138.59,155.56,146.83,123.47,164.81,110,98][n]
 let j=(i*3+Math.floor(i/4)*(n+2)+Math.floor(i/16))%5,h=root*2**(tune[j]/12)
 if(i%4===0)note(a,b,root*(i%16<8?.5:.75),2.25,.16,'triangle')
 if((i+n)%8!==4)note(a,b,h*(i%3?2:3),1.1,.1,'sine',h*(i%3?2:3)*.994)
 if(i%4==2)note(a,b,root*1.5,1.74,.071,'sine')
 if(intense>5||n==11)note(a,b,i%2?144:92,.32,.19,'sine',39)
 if(intense>16){note(a,b,h*4,.28,.041,'triangle',0,.11);note(a,b,h*2,.4,.07,'triangle')}
}
export function sound(s,title,t){
 if(!ac||!out.gain.value)return
 let n=title?0:s.boss?11:1+s.n,i=Math.floor(t/(.37-(n%4)*.025))
 if(prev!=i){track(ac,out,n,i,s.combo);prev=i}
 if(title)return
 if(s.dark&&s.fold&&!turned){note(ac,out,660,.22,.16);note(ac,out,990,.32,.12,'sine',0,.055)}
 if(s.dark&&s.loop>=0&&!joined)note(ac,out,1320,.48,.14)
 turned=s.dark&&s.fold;joined=s.dark&&s.loop>=0
 if(s.kills!=kills)note(ac,out,700+s.combo%7*60,.1,.09,'triangle',140)
 if(s.cut!=cut){note(ac,out,1450,.3,.13,'triangle',64);note(ac,out,128,.53,.22,'sine',35)}
 if(s.lv!=lv)for(let j of [0,1,2,3])note(ac,out,[440,660,880,1320][j],1,.14,'sine',0,j*.087)
 if(s.hp<hp)note(ac,out,115,.24,.23,'sawtooth',43)
 kills=s.kills;cut=s.cut;lv=s.lv;hp=s.hp
}
