import {gear,links} from './data.js'
export const HZ=20,dt=1/HZ,pi=Math.PI,TAU=2*pi,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),sq=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2,norm=p=>Math.sqrt(p.x*p.x+p.z*p.z),pt=(a,r,p={x:0,z:0})=>({x:p.x+r*Math.cos(a),z:p.z+r*Math.sin(a)})
export function line(p,a,b){
 let x=b.x-a.x,z=b.z-a.z,k=clamp(((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z||1),0,1)
 return (a.x+x*k-p.x)**2+(a.z+z*k-p.z)**2
}
export const OR={x:0,z:0}
function cap(p,r=25){let l=norm(p);if(l>r){p.x*=r/l;p.z*=r/l}return p}
export function create(n=0,starter=0,seed=723,mode=0,gift=-1){
 let s={gift,n,starter,seed,init:seed,mode,t:0,k:0,p:{x:0,z:0},a:{x:0,z:0},v:{x:0,z:0},face:0,hp:100,ward:36,oil:100,dark:false,lock:0,hide:0,inv:0,cut:0,best:0,combo:0,streak:0,hit:0,damage:0,
 xp:0,lv:1,req:16,choices:[],reroll:3,G:Array(24).fill(0),cd:Array(24).fill(0),bag:[starter],fx:[],fields:[],shots:[],m:[],drops:[],haz:[],serial:0,spawn:0,kills:0,
 oaths:[],fate:false,stage:0,count:0,total:0,passed:0,target:null,wait:0,hold:0,carry:false,home:100,
 bell:0,round:0,altar:null,power:0,trades:0,elite:0,boss:null,win:false,over:'',last:'',event:0,msg:'',msgT:0,stat:Array(18).fill(0)}
 if(gift==0)s.reroll+=2;if(gift==5)s.power=.08;s.earned=0;s.duels=0;s.G[starter]=1;newGoal(s);for(let i=0;i<14;i++)spawn(s,i%4===3?1:0,pt(i*2.4,8+i%5));return s
}
export function rng(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296}
export function say(s,msg,d=3){s.msg=msg;s.msgT=s.t+d;s.event++}
export function fx(s,type,p,r,c,time=.4,q=null,label=0){if(s.fx.length<380)s.fx.push({type,x:p.x,z:p.z,r,c,t:s.t,d:time,q:q&&{x:q.x,z:q.z},label})}
export function linked(s,i){let [a,b]=links[i];return !!(s.G[a]&&s.G[b])}
export function draft(s){
 let pool=gear.map((_,i)=>i).filter(i=>s.G[i]<5&&(s.G[i]||s.bag.length<6))
 let partners=links.flatMap(([a,b])=>s.G[a]&&!s.G[b]?[b]:s.G[b]&&!s.G[a]?[a]:[])
 s.choices=[]
 while(s.choices.length<3){
 let group=pool.filter(i=>s.choices.length==0?partners.includes(i):s.choices.length==1?s.G[i]:true)
 if(!group.length)group=pool
 let id=group.length?group[Math.floor(rng(s)*group.length)]:-1
 if(id<0)while(s.choices.includes(id))id--
 s.choices.push(id);pool=pool.filter(i=>i!==id)
 }
}
export function choose(s,i){
 if(!s.choices.length)return
 if(s.fate){if(i>2)return;s.oaths.push(s.stage*3+i);s.fate=false;s.choices=[];return}
 if(i===3){if(s.reroll){s.reroll--;draft(s)}return}
 let g=s.choices[i];if(g===undefined)return
 if(g<0){if(g==-1)s.hp=Math.min(100,s.hp+20);if(g==-2)s.power+=.06;if(g==-3)s.ward=Math.min(40,s.ward+25)}
 else {if(!s.G[g])s.bag.push(g);s.G[g]++;s.cd[g]=0}
 s.lv++;s.xp-=s.req;s.req=Math.floor(22+s.lv*5.4+s.lv*s.lv*.34);s.choices=[]
 fx(s,'ring',s.p,5,g<0?0xffffff:gear[g][5])
}
function hurt(s,n,reason){
 if(s.inv>0||s.over)return
 let d=n*(s.mode===1?1.5:s.mode===2?1.18:1)
 if(!s.dark){let ab=Math.min(s.ward,d);d-=ab;s.ward-=ab}
 s.hp=Math.max(0,s.hp-d);s.inv=s.oaths.includes(5)?1.16:.83;if(reason==="boss")s.inv+=.41;s.hit=s.t;s.damage+=d;s.last=reason
 fx(s,'ring',s.p,2,d>0?0xf83b32:0x64ffe2,.3,null,-Math.ceil(n))
 if(!s.hp&&s.gift===4&&!s.revived){s.hp=1;s.inv=3;s.revived=true;say(s,'revive')}else if(!s.hp)s.over=reason
}
function hit(s,e,d,src=-1){
 if(e.hp<=0)return
 if(e.crest&&e.plates>0){
 if(src!==-2)return
 e.plates--;e.flash=s.t+.25;fx(s,'ring',e,3,0x7dfff2)
 if(!e.plates){s.duels++;s.power+=.045;s.ward=40;say(s,'unmask');e.freeze=s.t+2}
 }
 if(e.boss&&e.shield&&src!==-2){d*=.003}
 d*=1+s.power+(e.mark>s.t?.5:0)
 e.hp-=d;e.flash=s.t+.13
 if(e.boss||e.elite||s.fx.length<14)fx(s,'hit',e,1,src<0?0xffdd87:gear[src][5],.36,null,Math.ceil(d))
 if(e.hp>0)return
 if(e.boss){s.boss=null;s.deadBoss=true;s.shots=[];s.haz=[];say(s,'slain',6)}
 if(e.elite){s.elite++;s.reroll++;s.hp=Math.min(100,s.hp+9)}
 s.kills++;s.combo=s.t<s.streak?s.combo+1:1;s.streak=s.t+1.05;s.best=Math.max(s.combo,s.best)
 if(s.oaths.includes(2)&&s.combo%15===0)s.hp=Math.min(100,s.hp+2);
 if(s.drops.length<260)s.drops.push({x:e.x,z:e.z,t:s.t,val:e.elite?18:e.boss?80:e.swarm?.1:1})
 else s.xp+=e.swarm?.1:.5
 fx(s,'death',e,e.boss?6:e.elite?2:1,src<0?0xffc273:gear[src][5],.65)
}
function field(s,p,r,kind,c,d,life=3,q=null){
 s.fields.push({x:p.x,z:p.z,q,r,c,d,end:s.t+life,kind})
}
function shift(e,p,f){if(e.boss)return;let a=Math.atan2(e.z-p.z,e.x-p.x);e.x+=Math.cos(a)*f;e.z+=Math.sin(a)*f}
function attack(s,id,source=s.p,echo=false){
 let g=s.G,t=s.t,L=g[id]||1,c=gear[id][5],D=(11+5*L)*(1+s.lv*.054)*(s.dark?.66:1),r=2.1+.24*L,o=source
 if(id==5){o=s.dark?s.a:s.p;D*=1.21;r+=1.02;if(!s.dark&&sq(s.a,s.p)>4)fx(s,'bolt',s.a,.16,c,.3,s.p)}
 if(id==6)o={x:-s.p.x,z:-s.p.z}
 let nearest,dist=Infinity
 for(let e of s.m)if(e.hp>0){let v=sq(e,o);if(id===13)v=Math.abs(v-80);if(e.boss&&v<180)v*=.002;if(v<dist){dist=v;nearest=e}}
 if(!nearest)return
 let b={x:nearest.x,z:nearest.z},z=b,ray=null,count=0
 if(id==3||id==12||id==17||id==18){z=o;r+=(id==17?5:id==3?4:2)}
 if(id==4||id==23||id==10&&g[9]){ray=pt(Math.atan2(b.z-o.z,b.x-o.x),15,o);r=id==4?2:1.25;fx(s,'beam',o,r,c,.32,ray)}
 else if(o!==z)fx(s,'bolt',o,.16,c,.27,b)
 if(id===0){D*=1.24;r+=.64}
 if(id===2){D*=1.18;r+=.85}
 if(id===22)r+=.34
 if(id===10&&!g[9]){hit(s,nearest,D*1.7,id);return}
 function proc(i){s.stat[i]++}
 if(id==4&&g[0]){field(s,o,1.65,'fire',gear[0][5],D*.52,3,ray);proc(2)}
 if(id==1)field(s,z,4,'oil',c,D*.24,5)
 if(id==8)field(s,z,4,'rain',c,D*.24,5)
 if(id==14&&g[15]){field(s,z,4,'toxin',gear[15][5],D*.48,4);proc(8)}
 if(id==16)field(s,z,4,'sand',c,D*.34,4)
 if(id==18){s.ward=Math.min(40,s.ward+2.5);if(g[19]){s.hp=Math.min(100,s.hp+.8);D*=2;proc(10)}}
 if(id==19)s.hp=Math.min(100,s.hp+.52)
 if(id==20){field(s,z,4,'lure',c,0,2);if(g[21]){proc(11);field(s,z,5,'bomb',gear[21][5],D*4,1.8)}}
 let burst=null
 function splash(at,size,amount,color){
 fx(s,id===3?'ice':'blast',at,size,color,.44)
 for(let e of s.m)if(e.hp>0&&sq(e,at)<size*size)hit(s,e,amount,id)
 }
 if(id==3&&g[2]){for(let e of s.m)if(e.freeze>t&&sq(e,o)<144){z={x:e.x,z:e.z};break}}
 if(id==0||id==7)for(let f of s.fields)if(f.kind==(id==0?'oil':'rain')&&sq(f,o)<225){z=f;break}
 if(!ray)fx(s,[0,1,15,22].includes(id)?'blast':[2,3,7,11].includes(id)?'ice':'ring',z,r,c,.36)
 else if(id===4)fx(s,'gust',o,1.2,c,.39,ray)
 for(let e of s.m){
 if(e.hp<=0||(ray?line(e,o,ray):sq(e,z))>r*r)continue
 let d=D
 switch(id){
 case 0:e.burn=t+3;if(e.oil>t||z.kind=='oil'){burst=e;e.oil=0;proc(0)}break
 case 1:e.oil=t+6;if(g[15]){e.poison=t+6;proc(15)}break
 case 2:e.freeze=t+1.9+.24*L;break
 case 3:shift(e,z,1);if(e.freeze>t&&g[2]){burst=e;e.freeze=0;proc(1)}break
 case 4:shift(e,o,1);if(g[8]&&e.wet>t){e.freeze=t+2;proc(13)}break
 case 7:if(e.wet>t||z.kind=='rain'){burst=e;proc(4)}break
 case 9:shift(e,z,-Math.min(2,Math.sqrt(sq(z,e))));e.slow=t+3;break
 case 10:proc(5);break
 case 11:e.freeze=t+1.8;if(g[10]){d*=3;proc(6);fx(s,'bolt',pt(1,3,e),.2,gear[10][5],.25,e)}break
 case 14:e.freeze=t+1.8;break
 case 15:e.poison=t+5;break
 case 17:if(g[16]){e.freeze=t+2.6;proc(9)}break
 case 18:shift(e,o,2);break
 case 21:e.mark=t+5;break
 }
 hit(s,e,d,id);count++
 }
 if(burst){splash(burst,5,D*2.6,0xffebc7);if(id===3&&s.starter===2)s.ward=Math.min(40,s.ward+5)}
 if(id==7){let k=0;for(let e of s.m)if(e.hp>0&&sq(e,b)<60&&k++<3+L){fx(s,'bolt',b,.16,c,.23,e);hit(s,e,D,id);b=e}}
 if(id==22){D*=.77;for(let j=0;j<2;j++)splash(s.m[Math.floor(rng(s)*s.m.length)],r,D,c);if(g[23]){splash(z,5,D*2,gear[23][5]);proc(12)}}
 if(!echo){
 if(id==5&&g[6]){proc(3);attack(s,s.starter,s.a,true)}
 if(id==12&&g[13]){attack(s,13,o,true);proc(7)}
 if(id==6&&g[13]){attack(s,13,o,true);proc(17)}
 if(id==3&&g[17]){attack(s,17,o,true);proc(16)}
 }
}
function waveFields(s){
 for(let f of s.fields){
 if(f.kind=='bomb'&&s.t+.25<f.end)continue
 if(f.kind=='bomb')fx(s,'ring',f,f.r,f.c)
 for(let e of s.m)if(e.hp>0&&(f.q?line(e,f,f.q):sq(e,f))<f.r*f.r){
 if(f.kind=='oil'){e.oil=s.t+3;if(s.G[15]){e.poison=s.t+4;s.stat[15]++}}
 if(f.kind=='rain')e.wet=s.t+3
 if(f.kind=='sand')e.slow=s.t+2
 if(f.d)hit(s,e,f.d)
 }
 }
 for(let e of s.m)if(e.hp>0&&(e.burn>s.t||e.poison>s.t))hit(s,e,3+s.lv*.42)
}
export const quota=s=>[3,4,5][s.stage]
function newGoal(s){
 let a=rng(s)*TAU,r=8+rng(s)*10
 s.target=pt(a,r);s.target.a=a;s.target.r=r;s.hold=0;s.carry=false;s.wait=0
 if(s.n===6)s.target={...OR,a:0,r:0}
 if(s.n===9)s.shadow=pt(a+pi,12)
 if(s.n===7)s.target.x=Math.abs(s.target.x)+2
 if(s.n===5)s.target.r=16
 if(!s.n)s.twin=pt(a+.44,r)
 if(!s.t&&!s.n){s.target={x:5,z:-2,a:-.38,r:5.4};if(!s.n)s.twin={x:9,z:-3.6}}
}
function score(s){
 s.count++;s.total++;s.wait=s.t+(s.count%3?15:23);s.xp+=12+s.lv;s.oil=100;s.ward=40;s.hp=Math.min(100,s.hp+(s.gift===6?10:6));fx(s,'ring',s.target,7,0x74ffdd,.65)
 say(s,'seal');s.target=null;s.twin=null;s.carry=false;s.hold=0
}
function goal(s,cut){
 let {n,p,t,dark,target:m,stage:j}=s
 if(t>=810)return
 if(!m){if(t>=s.wait)newGoal(s);return}
 let d=sq(p,m),near=d<6.25,v=Math.floor(t/90)%3
 if(n&&cut&&n!==5&&n!==8&&n!==9)return
 if(n==1){let a=m.a+t*(.18+j*.055),r=10+v*2
 m.x=Math.cos(a)*r;m.z=Math.sin(a*(j===2?2:1))*r
 if(near&&!dark)s.hold+=dt;else s.hold=Math.max(0,s.hold-dt*.45)
 if(s.hold>=3+j)score(s);return}
 if(n==2){if(d<22&&!dark&&t>10){hurt(s,11,'spotted');s.hold=0}
 if(near&&dark)s.hold+=dt;else s.hold=0
 if(s.hold>=.85+j*.32+v*.12)score(s);return}
 if(n==3){let beat=4-j*.5
 s.bell=(beat-t%beat)%beat
 if(near&&dark)s.armed=true
 if(s.armed&&!dark){if(near&&(s.bell<.5||s.bell>beat-.5))score(s);else if(near)hurt(s,10,'beat');s.armed=false}
 if(!near)s.armed=false;return}
 if(n==4){if(!s.carry&&near&&!dark){s.carry=true;s.origin={...m};s.target={...OR};s.oil=100}
 else if(s.carry){s.oil-=dt*(2+j*2);if(dark){s.target=s.origin;s.carry=false}else if(near)score(s)};return}
 if(n==5){if(dark&&near&&norm(s.v)>4.2+j*.45)score(s);return}
 if(n==6){if(!dark&&d<16)s.hold+=dt
 if(s.hold>7+j*2){s.home=Math.min(100,s.home+25);score(s)};return}
 if(n==7){if(j){m.z=12*Math.sin(t*(.17+j*.065)+m.a)}
 if(!dark&&sq({x:-p.x,z:p.z},m)<6.25)s.hold+=dt;else s.hold=Math.max(0,s.hold-dt)
 if(s.hold>1.5+j*.46)score(s);return}
 if(n==8){let a=m.a+t*(.25+.05*j)
 m.x=15*Math.cos(a);m.z=(10+v)*Math.sin(a*1.3)
 if(cut&&line(m,s.a,p)<6.25)score(s);return}
 if(n==9){let h=s.shadow,d1=Math.sqrt(sq(h,m))||.01
 h.x+=(m.x-h.x)*dt*(1.6+j*.65)/d1;h.z+=(m.z-h.z)*dt*(1.6+j*.65)/d1
 if(cut&&line(m,s.a,p)<6.25)score(s)
 else if(d1<1){hurt(s,23,'echo');newGoal(s)};return}
 if(n===0){
 if(j===1){m.x=m.r*Math.cos(m.a+t*.23);m.z=m.r*Math.sin(m.a+t*.23)}
 if(j===2&&!cut){let a=t*.34+m.a;m.x=13*Math.cos(a);m.z=9*Math.sin(2*a)}
 if(j&&s.twin)s.twin=pt(Math.atan2(m.z,m.x)+.49,norm(m))
 if(cut&&line(m,s.a,p)<5.3){
 let twice=s.twin&&line(s.twin,s.a,p)<5.3
 score(s);if(twice){s.count++;s.total++;s.power+=.035;s.wait=t+6;say(s,'twin')}
 }
 }
}
function toggle(s){
 if(s.lock>0)return
 let p=s.p
 if(!s.dark){s.dark=true;s.hide=s.t;s.lock=.24;s.a={...p};s.inv=Math.max(s.inv,.23);return}
 s.dark=false;s.lock=s.oaths.includes(3)?.32:.65
 let l=Math.sqrt(sq(s.a,p)),full=l>=2
 if(!full){say(s,'short',1.4);return}
 s.inv=Math.max(s.inv,.56);s.cut++;s.oil=Math.min(100,s.oil+5);s.ward=Math.min(40,s.ward+(s.gift===8?8:4))
 let mult=s.G[5]&&s.G[11]?2:1
 if(mult===2)s.stat[14]++
 let r=2.1+s.G[4]*.15+(s.oaths.includes(0)?1.4:0)
 fx(s,'cut',s.a,r,0xffda80,.52,p)
 for(let e of s.m)if(line(e,s.a,p)<(r+(e.boss?1.35:0))**2){
 if(e.boss){e.shield=false;e.open=s.t+5;fx(s,'ring',e,6,0xffdfb6)}
 hit(s,e,(28+s.lv*3+Math.min(16,l)*2)*mult*(s.gift===9?1.3:1),-2)
 }
 let reflected=s.shots.filter(b=>line(b,s.a,p)<=(s.gift===3?30:14))
 if(s.starter===2){for(let e of s.m)if(!e.boss&&sq(e,p)<25)e.freeze=Math.max(e.freeze,s.t+1.2)}
 if(s.starter===0)field(s,p,3,"fire",gear[0][5],6+s.lv*.7,2)
 if(s.starter===22)for(let b of reflected)fx(s,"blast",b,2,gear[22][5])
 if(s.starter===22&&reflected.length)s.ward=Math.min(40,s.ward+5)
 if(s.oaths.includes(6))for(let b of reflected){for(let e of s.m)if(sq(e,b)<144)hit(s,e,250);fx(s,'ring',b,6,0xffeacf)}
 s.shots=s.shots.filter(b=>line(b,s.a,p)>(s.gift===3?30:14))
 if(s.oaths.includes(1))field(s,s.a,2,'fire',gear[0][5],15+s.lv,4,{...p})
 if(s.oaths.includes(4))field(s,s.a,5,'lure',0x6ad9dd,0,3)
 if(s.oaths.includes(7)){for(let e of s.m)if(sq(e,p)<49)e.freeze=s.t+1.8}
 if(s.oaths.includes(8)&&s.hp>25){s.hp-=3;for(let e of s.m)if(sq(e,p)<81)hit(s,e,270);fx(s,'ring',p,9,0xfe5031)}
 
 goal(s,true)
}
export function spawn(s,type=0,pos=null,swarm=false){
 let t=s.t,elite=type===4,boss=type===5
 let v=pos||pt(rng(s)*TAU,13+rng(s)*5,s.p)
 let hp=(boss?14600:elite?155:swarm?4:[14,11,26,19][type])*(boss?1:1+t/168)*(s.mode===1?1.38:s.mode===2?1.16:1)
 let e={...v,id:++s.serial,hp,max:hp,type,boss,elite,swarm,flash:0,angle:0,next:t+2,shield:boss,open:0,freeze:0,slow:0,burn:0,poison:0,oil:0,wet:0,mark:0}
 s.m.push(e);if(boss)s.boss=e;return e
}
export function parade(s,num=1120){
 for(let i=0;i<num;i++){let a=i*2.39996;spawn(s,0,pt(a,4+Math.sqrt(i/num)*10,s.p),true)}
}
function fire(s,o,a,speed=5,size=.32){s.shots.push({x:o.x,z:o.z,vx:Math.cos(a)*speed,vz:Math.sin(a)*speed,r:size,end:s.t+6})}
function danger(s,p,r,delay,life,q=null){s.haz.push({x:p.x,z:p.z,r,q:q&&{...q},start:s.t+delay,end:s.t+delay+life})}
function bossMove(s,e){
 let t=s.t,p=s.p
 if(t>=e.open)e.shield=true
 if(e.next>t)return
 let a=Math.atan2(p.z-e.z,p.x-e.x),k=s.round++
 e.next=t+(e.hp<e.max/2?3:4)
 if(s.n==1){for(let z=-18;z<=18;z+=9)if(z!==9*(k%5-2))danger(s,{x:-27,z},2.25,1.75,2,{x:27,z})
 for(let i=0;i<5;i++)fire(s,e,a+(i-2)*.35,6);return}
 if(s.n==2){e.x=Math.cos(k*2)*12;e.z=Math.sin(k*2)*12
 for(let i=0;i<4;i++){let v=a+i*.78;danger(s,pt(v,25),1.35,1.4,3,pt(v+pi,25))}
 fire(s,e,Math.atan2(p.z-e.z,p.x-e.x),8);return}
 if(s.n==3){for(let i=0;i<24;i++)fire(s,e,a+i*pi/12,3+i%2*2)
 for(let i=0;i<8;i++)danger(s,pt(i*.785,7+k%3*3,e),2.7,1,2);return}
 if(s.n==4){for(let j=0;j<6;j++){let q=pt(k+j*pi/3,6+k%3*3);danger(s,q,4,1.8,9);fire(s,q,a)}
 danger(s,p,3,1.75,5);return}
 if(s.n==5){e.rush=cap(pt(a,32,e));e.due=t+1.58;danger(s,e,2.4,1.55,2,e.rush)
 for(let j=-2;j<=2;j++)danger(s,pt(a+pi/2,j*4,p),1.6,2.1,5);return}
 if(s.n==6){for(let i=0;i<5;i++)danger(s,pt(a+i*1.26,19),1.21,2,5,e)
 for(let i=0;i<8;i++)spawn(s,1,pt(i*.78,8,e));return}
 if(s.n==7){for(let j of [-1,1]){
 let q={x:j*e.x,z:e.z};danger(s,q,1.75,1.5,4,{x:-q.x,z:-q.z})
 for(let i=0;i<9;i++)fire(s,q,i*TAU/9+t,5)};return}
 if(s.n==8){let v=pt(k*1.3,16);e.rush=v;e.due=t+1;danger(s,e,2,1,5,v)
 for(let i=0;i<7;i++)fire(s,e,a-.9+i*.3,8)
 danger(s,pt(a,24),2,1.6,4,pt(a+pi,24));return}
 if(s.n==9){for(let i=0;i<6;i++){let q=pt(k+i*1.047,16);danger(s,q,1.3,1.6,3,pt(k+i*1.047+2.5,18));fire(s,q,a+i*.32)}
 e.rush=pt(a,16,e);cap(e.rush);e.due=t+1.12;danger(s,e,2,1,2,e.rush);return}
 if(s.n===0){
 let tip=pt(a,28,e)
 danger(s,e,2,1.4,4,tip);e.rush=cap(tip);e.due=t+1.42
 if(k%2)for(let i=0;i<12;i++)fire(s,e,a+i*TAU/12)
 }
}
function monsters(s){
 let p=s.p,t=s.t,n=s.n,lure=s.fields.find(f=>f.kind=='lure')
 let write=0
 for(let e of s.m){
 if(e.hp<=0)continue
 if(e.crest&&t>e.end&&e.plates){s.oil=Math.max(0,s.oil-18);say(s,'escape');continue}
 if(e.boss)bossMove(s,e)
 if(n===6&&t<810&&e.thief&&sq(e,OR)<2.25){s.home-=8;e.hp=0;if(s.home<=0)s.over='home';continue}
 let aim=n===6&&e.thief&&t<810?OR:(!e.boss&&!e.elite&&lure&&sq(lure,e)<81)?lure:p
 let dx=aim.x-e.x,dz=aim.z-e.z,d=Math.sqrt(dx*dx+dz*dz)||.001
 let speed=(e.swarm?1.1:[1.7,3.5,1.22,1.44,2.4,2.7][e.type])*(1+Math.min(.45,t/1800))
 if(!e.boss){if(e.freeze>t)speed=0;else if(e.oil>t||e.slow>t)speed*=.42;if(!s.dark&&d<4.2)speed*=.66}
 if(e.type===3&&d<10)speed=0
 if(e.crest&&e.plates&&e.next<=t){
 let a=Math.atan2(dz,dx);e.next=t+4
 if(e.crest===1){danger(s,e,1.55,1.36,2.4,cap(pt(a,17,e)));e.rush=cap(pt(a,17,e));e.due=t+1.36}
 if(e.crest===2)for(let i=0;i<9;i++)fire(s,e,a+i*TAU/9,4.5)
 if(e.crest===3){let u=pt(t,8,p);danger(s,p,2.4,1.7,5);if(norm(u)<25){e.x=u.x;e.z=u.z}}
 }
 if(e.crest&&e.plates)speed=2.18
 if((e.type===3||e.elite)&&t>=e.next&&e.freeze<=t){e.next=t+(e.elite?3:5);let a=Math.atan2(dz,dx);fire(s,e,a);if(e.elite){fire(s,e,a-.36);fire(s,e,a+.36)}}
 if(e.rush&&t>e.due){dx=e.rush.x-e.x;dz=e.rush.z-e.z;d=Math.hypot(dx,dz)||.01;speed=16;if(d<1)e.rush=null}
 let f=speed*dt/d
 e.x+=dx*f;e.z+=dz*f
 if(!e.swarm)e.angle=Math.atan2(dx,dz)
 if(sq(e,p)<(e.boss?2.35:e.elite?1.38:.86)**2){hurt(s,e.boss?19:e.elite?21:13,e.boss?'boss':'crush');if(!e.boss)shift(e,p,1.5)}
 if(!e.boss&&sq(p,e)>44**2)continue
 s.m[write++]=e
 }
 s.m.length=write
 for(let b of s.shots){b.x+=b.vx*dt;b.z+=b.vz*dt;if(sq(b,p)<(b.r+.44)**2){hurt(s,10,'shot');b.end=0}}
 s.shots=s.shots.filter(b=>b.end>t)
 for(let h of s.haz)if(h.start<t&&(h.q?line(p,h,h.q):sq(p,h))<h.r*h.r)hurt(s,18,'fire')
 s.haz=s.haz.filter(h=>h.end>t)
}
function waves(s){
 let t=s.t,j=s.stage
 if(s.k%5400===0&&t<=810){
 if(s.count<quota(s)){s.over='debt';return}
 s.passed++;s.twin=null;s.count=0;s.stage=Math.min(2,s.passed);s.target=null;s.carry=false;s.wait=0
 if(t===810){s.hp=Math.min(100,s.hp+32);s.ward=40;say(s,'final',6);s.haz=[];s.shots=[]}
 else say(s,'change',6)
 }
 if(s.k===17400){s.ward=40;spawn(s,5,cap(pt(2,10,s.p)));say(s,'boss',5)}
 if(t<810&&s.k%5400===1800){s.fate=true;s.choices=[-10,-11,-12]}
 if(t<810&&s.k%1800===900){
 let a=t+s.n
 for(let j=0;j<5+s.stage;j++){let q=pt(a+j*.86,7,s.p);danger(s,q,2.4,2,8);spawn(s,2,q)}
 }
 if(s.k%1800===1400&&t<810){
 let e=spawn(s,4,cap(pt(t*1.3,10,s.p),22));e.crest=1+((Math.floor(t/90)+s.n)%3);e.plates=1+s.stage
 e.end=t+19;e.next=t+2
 say(s,'mask'+e.crest,5)
 }
 if(s.k%900===460&&t<810){
 let a=rng(s)*TAU;s.altar={...cap(pt(a,8,s.p),22),end:t+18};say(s,'altar',4)
 }
 if(s.altar){
 if(s.t>s.altar.end)s.altar=null
 else if(sq(s.p,s.altar)<3){
 if(s.dark){s.power+=.09;s.trades++;spawn(s,4);say(s,'deal')}
 else {s.hp=Math.min(100,s.hp+18);s.oil=100;say(s,'rest')}
 fx(s,'ring',s.altar,5,0xff8462);s.altar=null
 }
 }
 if(s.k%5400===5000&&s.m.length<300){parade(s);say(s,'parade')}
 if(t<810&&s.k%1800===200){
 let a=rng(s)*TAU
 for(let i=0;i<26+8*j;i++)spawn(s,i%4?0:2,pt(a+i*.126,14,s.p))
 }
 if(s.k%600===350){danger(s,s.p,3.5,1.8,7);for(let i=0;i<12+j*5;i++)spawn(s,1,pt(i*.29+t,10,s.p))}
 if(s.n===6&&t<810&&s.k%Math.max(26,56-10*s.stage)===0){
 let e=spawn(s,1,pt(t*3,15));e.thief=true;e.hp*=1.28
 }
 if(s.n===2&&t<810&&s.k%300==0)danger(s,pt(t,15),1.8,2,6,pt(t+pi,15))
 if(s.n===3&&s.k%140==0&&t<810)for(let i=0;i<8;i++)fire(s,OR,i*TAU/8+t,3.2)
 if(s.n===4&&t<810&&s.k%160==0)danger(s,pt(t,10),4,1.6,14)
 if(s.n===7&&s.k%440==0&&t<810)danger(s,{x:-s.p.x,z:s.p.z},2.35,2,4)
 let ramp=1+Math.min(t,750)/145
 s.spawn+=dt*(1.65+ramp*1.14)*(s.dark?.64:1.24)*(t%90>63?1.5:1)*(t>=870?.55:1)
 while(s.spawn>=1){s.spawn--;if(s.m.length<350){let u=rng(s);spawn(s,u<.07&&t>35?3:u<.2&&t>20?2:u<.38?1:0)}}
}
export function step(s,u={}){
 if(s.over||s.choices.length)return
 s.k++;let t=s.t=s.k/HZ,p=s.p
 s.inv-=dt;s.lock-=dt;if(s.streak<t)s.combo=0
 if(u.toggle)toggle(s)
 if(s.dark){
 s.oil=Math.min(100,s.oil+dt*(s.gift===7?15:10))
 if(t-s.hide>4){s.lock=0;toggle(s)}
 }else{
 s.oil=Math.max(0,s.oil-dt*(s.mode===2?4.8:2.35)*(s.gift===1?.8:1))
 if(!s.oil)hurt(s,9,'wick')
 if(t-s.hit>4)s.ward=Math.min(40,s.ward+dt*1.75)
 }
 let x=u.x||0,z=u.z||0,d=Math.max(1,Math.hypot(x,z)),v=s.dark?(s.gift===2?8.8:8):5.2
 if(x||z)s.face=Math.atan2(x,z)
 let vx=x*v/d,vz=z*v/d
 if(s.n==1){vx+=Math.sin(t*.46+p.z*.12)*(1.6+s.stage*.55);vz+=Math.cos(t*.26)*1.14}
 if(s.n==2){if(!s.dark&&Math.abs(Math.cos(t*.29)*p.x+Math.sin(t*.29)*p.z)<1.4){vx*=.48;vz*=.48}}
 if(s.n==3){if(t%4<.32){let r=norm(p)||1;vx+=p.x/r*2;vz+=p.z/r*2}}
 if(s.n==4){if(s.carry){vx*=.76;vz*=.76}}
 if(s.n==5){let grip=s.dark?.083:.53;vx=s.v.x*(1-grip)+vx*grip;vz=s.v.z*(1-grip)+vz*grip
 if(s.stage>0)vx+=.13*Math.sin(t*.68)}
 if(s.n==6){if(s.stage>0&&norm(p)>12&&t<810){s.home-=dt*s.stage;if(s.home<=0)s.over='home'}}
 if(s.n==7){if(Math.abs(p.x)<1.6){vz*=-.6;vx*=.88}}
 if(s.n==8){vx+=Math.cos(t*.61)*(2+s.stage);vz+=Math.sin(t*.61)*(2+s.stage)}
 if(s.n==9){if(s.stage==2&&t<810&&s.shadow&&sq(p,s.shadow)<10){vx*=.64;vz*=.64}}
 s.v.x=vx;s.v.z=vz;p.x+=vx*dt;p.z+=vz*dt;cap(p)
 waves(s);if(s.over)return
 goal(s,false)
 if(s.k%5===0){waveFields(s);s.fields=s.fields.filter(f=>f.end>t)}
 for(let i of s.bag)if(t>=s.cd[i]&&s.m.length){
 attack(s,i);s.cd[i]=t+gear[i][6]*(1.04-.076*s.G[i])
 }
 monsters(s)
 let w=0
 for(let q of s.drops){
 let d=sq(p,q)
 if(d<1||t-q.t>11){s.xp+=q.val;continue}
 if(d<(s.dark?12:70)||t-q.t>7){q.x+=(p.x-q.x)*.21;q.z+=(p.z-q.z)*.21}
 s.drops[w++]=q
 }
 s.drops.length=w;s.fx=s.fx.filter(f=>t-f.t<f.d)
 if(s.xp>=s.req&&!s.over&&!s.fate)draft(s)
 if(!s.over&&s.deadBoss&&t>=900){s.win=true;s.over='win'}
 if(!s.over&&t>=1080)s.over='dawn'
}
