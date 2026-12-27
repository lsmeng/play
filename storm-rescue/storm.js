(()=>{function mu(n){if(n.kind!==0||!(n.l===3||n.l===8||n.l===11||!n.l&&n.phase))return null;let e=[...n.rocks,...n.sites.map(s=>({...s,r:s.drifting?44:21}))];n.l||e.push({x:-41,z:-74,r:10},{x:-185,z:-203,r:55},{x:192,z:-87,r:52});let t=null,i=1/0;for(let s of[60,46,35])for(let r=-90;r<=90;r+=15)for(let a=-195;a>=-390;a-=15){if(e.some(l=>Math.abs(qe(r-l.x,a-l.z)-s)<l.r+24))continue;let o=qe(r,a-(!n.l&&n.phase===2?-345:-260))+(60-s)*1.7;o<i&&(t={cx:r,cz:a,radius:s},i=o)}return t&&yc(t,0),t}function yc(n,e){let t=4.2/n.radius,i=e*t;n.x=n.cx+n.radius*le(i),n.z=n.cz+n.radius*Ee(i),n.vx=4.2*Ee(i),n.vz=-4.2*le(i)||0}function Wa(n){return qe(n.vx-n.relief.vx,n.vz-n.relief.vz)}function Xa(n){let e=n.base;if(n.fuel<34||n.tow!==null)return e;for(let t of[n.support?.ready&&n.support,n.load&&n.relief])t&&Ae(n,t)<Ae(n,e)&&(e=t);return e}function Yi(n,e){return n.l===5||n.l===11?0:n.l===9?n.phase?42*le(-e*.023):0:13*le(e*.026)+4*le(e*.055)}function Zt(n,e,t){if(n.kind!==2)return 0;let i=Math.abs(e-Yi(n,t)),s=n.l===5,r=Fe((i-(s?135:36))/115,0,1),a=Fe((Math.abs(e)-(s?170:74))/240,0,1),o=5.2*le(t*.027+e*.013)+3.2*le(e*.044-t*.024)+1.6*Ee(t*.061+.029*e),l=Fe((i-7)/16,0,1);return(s?0:.56*o+l*(1.72+.87*le(t*.16)*Ee(.1*e)))+r*(o+3.5+1.2*le(e*.115)*Ee(t*.12))+a*a*(37+16*le(.028*t+.012*e)+6*Ee(e*.16-t*.032)+4*le(t*.16))}function xu(n){let e=[],t=n.l===5||n.l===11,i=Qt(501+n.l+n.phase);for(let s=-2;s<18;s++)for(let r of[-1,1])for(let a=0;a<(t?4:2);a++){let o=-s*43-16+6*le(s),l=Yi(n,o)+r*(26+42*a+i()*6);!t&&i()<.35||n.sites.some(c=>qe(l-c.x,o-c.z)<(t?26:32))||n.rocks.some(c=>qe(l-c.x,o-c.z)<c.r+14)||e.push({x:l,z:o,r:t?11:8,lot:t?2:1})}return e}var gu=new WeakMap;function qa(n){let e=gu.get(n.sites);if(e)return e;let t=[],i=Qt(n.l*480+16);if(n.kind!==2&&[3,4,10,11].includes(n.l))for(let s=0;s<82;s++){let r=(s%2?-1:1)*((n.kind===1?252:208)+Math.floor(s/38)*32+31*le(s*.68)),a=145-s%38*23;if(n.sites.some(h=>qe(h.x-r,h.z-a)<45))continue;let o=i()*18+6,l=11+i()*11,c=12+i()*5;t.push({i:s,x:r,z:a,h:o,w:l,lane:c,paint:i(),yaw:i()*.16,reach:16+i()*7,tilt:n.l===3?i()*.87:0})}return gu.set(n.sites,t),t}function Er(n,e=n.x,t=n.z){if(n.l!==1)return null;let i=n.t-n.t0,s=n.phase?-1:1,a=(-((i-9-(t+s*.47*e)/13)%24)+24)%24;return{eta:a,side:s,crest:a>22.5?24-a:-a}}function Zi(n,e,t){if(n.kind)return 0;let i=17;function s(r,a,o){let l=qe(e-r.x,t-r.z);if(l>o+34)return;let c=Fe((o+34-l)/34,0,1);i=Math.max(i,17+(a-17)*c*c*(3-2*c))}for(let r of n.rocks)s(r,Math.max(17,r.r*.61+7),r.r);if((n.l===3||n.l===11)&&Math.abs(e)>115)for(let r of qa(n))Math.abs(r.z-t)<61&&s(r,r.h+8,Math.hypot(r.w,r.lane)*.5+10);return n.l||(s({x:-41,z:-74},48,9),s({x:-185,z:-203},49,53),s({x:192,z:-87},51,50)),i}function Ds(n,e){let t=n.scan;if(!t||!e||t.i!==e.i)return 0;let i=n.x-t.x,s=n.z-t.z;return Math.abs(i*Ee(t.angle)+s*le(t.angle))}function _u(n){return n.sites.find(e=>!e.done&&e.urgent)}function gn(n,e,t,i=n.t){let s=n.sea*Ns(e,t,i);if(n.l===1){let r=(i-n.t0-9-(t+(n.phase?-1:1)*.47*e)/13+1212)%24-12;s+=2.23*Math.exp(-14*r*r)}return s}function vu(n){if(n.l!==2||!n.phase)return;let e=n.sites[n.phase===1?1:2],t=n.phase===1?1:-1;n.breaks=Array.from({length:n.phase===1?4:5},(i,s)=>({x:e.x+(s-(n.phase===1?1.5:2))*8,z:e.z+16*t,wet:0,i:s})),n.cutoff=n.phase===1?39:52}function Ya(n){let e=n.breaks?.filter(t=>t.wet<1).sort((t,i)=>Ae(n,t)-Ae(n,i))[0];if(e)return e;if(n.l===4||n.l===11&&n.kind===1)return n.sites.filter(t=>!t.done).sort((t,i)=>t.z-i.z)[0];if(n.l===5)return n.sites.find(t=>!t.done&&t.critical)}function yu(n,e){if(!e)return n.base;let t=[n.base,...n.inlets||[]];return n.support?.ready&&t.push(n.support),t.sort((i,s)=>Ae(n,i)+Ae(e,i)-(Ae(n,s)+Ae(e,s)))[0]}var{cos:Ee,sin:le,hypot:qe,abs:Ji,max:Ot,min:Xt,PI:Je}=Math,Fe=(n,e,t)=>Ot(e,Xt(t,n)),Ae=(n,e)=>qe(n.x-e.x,n.z-e.z),Rr=1/60,Ns=(n,e,t)=>1.15*le(.086*n+.122*e-1.67*t)+.61*le(.184*n-.069*e-1.35*t)+.32*le(.22*n+.31*e-2.04*t)+.17*le(.55*e-.14*n-2.9*t);function Qt(n){return()=>(n=Math.imul(1664525,n)+1013904223>>>0)/4294967296}function Zn(n,e,t){let i=n.t,s=(1+.35*n.hard)*n.gust,r=i-.031*e-.014*t;return n.eye&&(s*=.32+Fe((Ae(n.eye,{x:e,z:t})-68)/45,0,1)*2.8),{x:s*(4.4*le(r*.44)+2.4*Ee(.91*r)+3+1.6*le(t*.07)),z:s*(3*Ee(r*.39)+2.5*le(r*.77)+le(e*.05))}}function Su(n,e,t=0){let i=Us(n,e,e>0&&e<=8?1:0);return i.perk=t,t===2&&(i.hp+=25),t===3&&(i.deadline*=1.12),i.initialHP=i.hp,i}var bu=n=>n.win?1+ +(n.hp>=80)+ +(n.t<n.deadline*.76):0;function Us(n=0,e=0,t=0,i=0){let s={l:n,seed:e,...i?{first:i}:{},hard:t,t:0,phase:0,hp:100,done:0,total:0,fail:"",win:!1,events:[],best:0,broken:0,deadline:[625,748,500,590,540,430,560,712,762,440,525,735][n]*(t?.81:1),water:100};return s.card=e>=1&&e<=8?e:0,s.fuel=100,s.card===2&&(s.deadline*=.87),(s.card===8||s.card===3)&&(s.deadline*=1.34),(s.card===1||s.card===8)&&(s.hp+=12),s.initialHP=s.hp,wu(s),s}function wu(n){let{l:e,seed:t,phase:i}=n,s=Qt(e*571+t*97+31*i+32);Object.assign(n,{kind:e%3,base:{x:0,z:0},gust:.64+.04*e,sea:1,rocks:[],sites:[],fires:[],t0:n.t,eye:null,load:0,rope:0,hook:null,tow:null,aim:0,radar:0,gate:0,water:100});let r=(l,c,h="lift",u=4)=>{let f=n.sites.length,d={i:f,x:l,z:c,x0:l,z0:c,type:h,y:u,prog:0,vx:0,vz:0};return n.sites.push(d),d},a=(l,c,h=15)=>n.rocks.push({x:l,z:c,r:h}),o=(l,c,h)=>l.forEach(([u,f])=>r(u,f,c,h));if(e===0&&(n.gust=[.52,.85,1.1][i],n.sea=.83+i*.28,i||(r(4,-64),r(-98,-153),a(53,-117,23)),i===1&&(o([[109,-206],[205,-308],[-42,-345]],"lift"),a(81,-307,31),a(-98,-219)),i===2&&(o([[-218,-358],[-163,-486],[94,-517]],"lift"),a(8,-272,31),a(-235,-432,25),a(-95,-570,44))),n.first&&(n.gust=[.16,.5,.8][i],n.sea=[.7,.92,1.2][i],i<2&&(n.sites.length=0,o([[[-2,-46],[38,-70]],[[-30,-190],[70,-140],[20,-245]]][i],"lift"))),e===1&&(n.sea=i?1.86:1.32,n.gust=i?1.1:.77,i?(o([[-144,-145],[234,-254],[80,-527]],"raft",0),a(-44,-99,23),a(131,-208,29),a(-85,-362,34)):(o([[42,-90],[-122,-249],[165,-401],[-52,-499]],"raft",0),a(15,-190),a(-74,-320,27))),e===2&&(n.gust=.92+i*.31,o([[[0,-71],[65,-117]],[[57,-92],[130,-134]],[[-56,-98],[-176,-165],[75,-197]]][i],"fire",0),i&&a(-87,-216,24)),e===3&&(n.sea=.23,o(i?[[172,-156],[-223,-217],[62,-322],[233,-409]]:[[-63,-134],[119,-258],[-123,-363]],"lift",8)),(e===4||e===11&&!i)&&(n.kind=1,n.sea=.46,n.gust=.35,o(i?[[-102,-152],[188,-238],[78,-384],[-64,-506]]:[[67,-118],[-93,-227],[65,-358]],"gate",1),a(0,-160,30),a(42,-289,18),a(-149,-342,25)),e===5&&o([[[32,-66],[-45,-86],[21,-129]],[[68,-89],[129,-155],[-21,-127],[-102,-117]],[[-56,-79],[46,-116],[-113,-171],[51,-209],[-38,-232]]][i],"tank",0),e===6&&(n.sea=.6,o(i?[[-211,-154],[110,-265],[238,-377],[-144,-514]]:[[51,-105],[-132,-243],[96,-398]],"bomb",5)),e===7&&(o([[124,-167],[-191,-277],[173,-461]],"tow",0),a(39,-86,21),a(-67,-122,27),a(72,-258,36),a(-146,-358,25),a(141,-362,24)),e===8&&(n.kind=0,n.sea=1.83,o(i?[[204,-184],[-115,-263],[142,-443],[-90,-482]]:[[68,-129],[-86,-215],[48,-334]],"lift",6)),e===9&&(n.kind=2,o(i?[[48,-96],[-30,-153],[-40,-250],[39,-343],[7,-438],[-45,-533]]:[[0,-76],[0,-181],[0,-291],[0,-402]],"fire",0)),e===10&&(n.sea=.52,o(i?[[145,-118],[-98,-243],[-196,-302],[97,-457]]:[[-78,-91],[54,-162],[167,-288],[-98,-384]],"roof",2),a(4,-112,23),a(22,-265,31),a(-121,-194,23)),e===11&&i&&(n.kind=i===1?2:0,i===1?o([[21,-91],[125,-193],[-86,-164],[51,-286],[-107,-338]],"fire",0):(n.sea=1.71,n.gust=1.39,o([[111,-226],[-151,-269],[-32,-407],[154,-461]],"lift",6))),t){let l=s()>.5?-1:1;for(let c of[...n.sites,...n.rocks])c.x=(c.x+s()*72-36)*l,c.z*=.84+s()*.29,c.x0=c.x,c.z0=c.z;n.gust*=.85+s()*.5,n.sea*=.85+s()*.48}if(n.breaks=null,n.cutoff=null,n.inlets=null,n.aboard=[],n.handover=null,vu(n),e===6&&(n.inlets=n.sites.map((l,c)=>({i:c,x:l.x+(l.x>0?-68:68),z:l.z+14,fill:!0}))),n.kind===2){n.rocks.push(...xu(n));for(let l of n.sites)l.y=Zt(n,l.x,l.z)}for(let l of n.sites)(l.type==="fire"||l.type==="bomb")&&wp(n,l);if(n.limit=n.card===3||n.card===8?1:2,n.cap=n.card===3||n.card===8?61:100,n.water=n.cap,(n.card===1||n.card===8)&&(n.gust*=1.4),(n.card===6||n.card===8)&&(n.sea*=1.23),n.total+=n.sites.length,n.relief=mu(n),n.support=null,n.sent=!1,n.radioHeld=!1,!e&&i===1&&(n.sites[1].drifting=!0,n.sites[2].drifting=!0),!e&&i===2&&(n.sites[1].crane=!0,n.sites[2].crane=!0),!e&&i>0||e===1){let l=n.sites[e?i?1:2:i===1?1:2];l.urgent=!0,l.until=(e?i?64:86:i===1?57:68)*(n.hard?1.12:1)}if(e===2||e===9)for(let l of n.sites)l.threat=0;if(n.flood=Array(483).fill(0),n.temp=0,n.surge=0,n.tide=0,n.charge=0,n.drop=null,n.range=22,n.scan=null,n.trail=[],n.lost=0,n.relay=null,e===3)for(let l of n.sites)l.hidden=!0,l.searchX=l.x+(s()-.5)*115,l.searchZ=l.z+(s()-.5)*115;if(e===8&&(n.eye={x:0,z:0}),e===9&&(n.convoy={x:0,z:0}),e===10&&n.sites.forEach((l,c)=>l.until=[74,150,220,290][c]*(n.hard?.86:1)),e===5){n.sites.forEach(c=>c.heat=38+26*s());let l=n.sites[i===2?3:1];l.critical=!0,l.heat=81}e===7&&n.sites.forEach(l=>l.y=0),Object.assign(n,{x:n.base.x,z:n.base.z,vx:0,vz:0,dx:0,dz:0,sx:0,sz:0,heading:0,hit:0,hold:0,stable:0,area:0})}function wp(n,e){for(let t=-3;t<=3;t++)for(let i=-3;i<=3;i++)n.fires.push({x:e.x+5*i,z:e.z+5*t,w:0,b:1,h:Math.abs(i)<=2&&Math.abs(t-Math.round(le(i*.96+e.i)))<=(i%2===0?0:1)?1:0,id:e.i})}function Tp(n){let e=n.fires;for(let t=0;t<e.length;t++){let i=e[t],s=Zn(n,i.x,i.z);if(i.w=Ot(0,i.w-.003),i.h>.4&&i.b>0){i.b-=86e-5;for(let r of[t-7,t+7,t-1,t+1]){let a=e[r];!a||i.id!==a.id||Ae(i,a)>6||a.w>0||a.b<0||(a.h=Xt(1,a.h+(n.card===6||n.card===8?.008:.0046)*Ot(.35,2+.15*((a.x-i.x)*s.x+(a.z-i.z)*s.z))))}}i.h>.4&&i.w>0&&(i.h*=.9),(i.b<=0||i.w>0)&&(i.h=Ot(0,i.h-.08))}}function dn(n,e){n.events.push(e),n.events.length>8&&n.events.shift()}function ps(n,e){e.done=!0,e.completedAt=n.t,n.done++,dn(n,"ok")}function Yn(n,e){n.hp-=e,n.hit||(n.hit=.65,dn(n,"hit"))}function Mu(n,e,t){let i=n.x-e.x,s=n.z-e.z;if(Math.abs(i)>t||Math.abs(s)>t||i*i+s*s>=t*t)return;let r=qe(i,s),a=r?i/r:0,o=r?s/r:1,l=n.vx*a+n.vz*o;l<-3&&!n.hit&&Yn(n,-l*(e.lot?.58:1.12)),n.x=e.x+t*a,n.z=e.z+t*o,l<0&&(n.vx-=a*l,n.vz-=o*l)}function ms(n){return n.kind===0?{x:n.x+n.sx,z:n.z+n.sz}:n.kind===2?{x:n.x+le(n.aim)*n.range,z:n.z-Ee(n.aim)*n.range}:n}function Mc(n,e={},t=Rr){if(n.win||n.fail)return;if(n.transfer){let _=n.transfer;_.elapsed+=t,_.elapsed>=1.6&&n.phase===_.from&&(n.phase++,wu(n)),_.elapsed>=3.2&&(n.transfer=null,dn(n,"next"));return}(n.card===7||n.card===8)&&(n.fuel=Ae(n,n.base)<19?Xt(100,n.fuel+t*17):n.fuel-t*(.31+.028*qe(n.vx,n.vz)),n.fuel<=0&&(n.fail="fuel")),n.t+=t;let{l:i,t:s,kind:r}=n,a=s-n.t0,o=r===0,l=r===1,c=r===2;n.relief&&yc(n.relief,a),n.hit=Ot(0,n.hit-t);let h=Zn(n,n.x,n.z),u=e.brake?1:0,f=qe(e.x||0,e.z||0),d=(e.x||0)/Ot(1,f),x=(e.z||0)/Ot(1,f),v=([.88,1.05,1.55][r]+u*(n.perk===1?2.6:1.7))/(1+.2*n.load),g=[23,15,12][r]*(1-.09*n.load)*(u?.29:1),p=(o?.49:l?.34:0)*(u?.31:1);o&&(p=Xt(p,v*g*.64/(qe(h.x,h.z)||1)));let M=0,T=0;if(e.radio&&!n.radioHeld&&!n.sent&&Ae(n,n.base)>44&&(n.sent=!0,n.support={x:0,z:0,targetX:n.x,targetZ:n.z,ready:!1},dn(n,"sent")),n.radioHeld=!!e.radio,n.support){let _=n.support,P=qe(_.x-_.targetX,_.z-_.targetZ);!_.ready&&P>1?(_.x+=(_.targetX-_.x)*t*10/P,_.z+=(_.targetZ-_.z)*t*10/P):_.ready||(_.ready=!0,dn(n,"ready"))}let y=n.support?.ready&&Ae(n,n.support)<19;if(y&&(n.water=Xt(n.cap,n.water+16*t),n.fuel=Xt(100,n.fuel+10*t),n.temp=Ot(0,n.temp-7*t)),!i&&n.phase===1)for(let _ of n.sites)_.drifting&&!_.done&&(_.x=_.x0+27*le(a*.11+_.i),_.z=_.z0+17*Ee(a*.136+_.i),_.vx=2.97*Ee(a*.11+_.i),_.vz=-2.312*le(a*.136+_.i));let w=n.sites.filter(_=>!_.done).sort((_,P)=>Ae(_,n)-Ae(P,n))[0];if(n.eye){let _=a*.044;n.eye.x=115*le(_*1.63),n.eye.z=-230+224*Ee(_);let P=Ae(n,n.eye)>119&&Ae(n,n.base)>42;n.temp=Fe(n.temp+(P?1:-8)*t,0,48),n.temp>=43&&Yn(n,(n.hard?1.28:.86)*t)}if(i<=1){for(let _ of n.sites)_.urgent&&!_.done&&a>_.until&&(n.fail="signal");if(l){let _=Er(n);if(Math.abs(_.crest)<.65&&Ae(n,n.base)>28){let P=qe(n.vx,n.vz),U=Math.abs(n.vx-_.side*.47*n.vz);P>5&&U>4.2&&(n.hit||Yn(n,Math.min(5,U*.4)),M+=_.side*3.4,T+=6.3)}}}if(i===3&&(a%32>26&&(n.vx+=12*le(s*3)*t,n.vz+=10*Ee(s*2)*t),e.go&&!n.held&&w?.hidden&&qe(w.searchX-n.x,w.searchZ-n.z)<110&&(!n.scan||n.scan.i!==w.i?(n.scan={x:n.x,z:n.z,i:w.i,angle:Math.atan2(w.x-n.x,n.z-w.z)},dn(n,"scan")):Ds(n,w)>=37&&(w.hidden=!1,n.scan=null,dn(n,"found"))),n.held=!!e.go),l&&n.sites[0].type==="gate"){if(Math.floor(s*4)!==Math.floor((s-t)*4)){let P=n.flood;n.flood=P.map((U,B)=>{let S=(B%21-10)*32,C=-Math.floor(B/21)*32,F=U*.94,D=.21;for(let O of[B-21,B+21,B+1,B-1])P[O]!=null&&(F+=D*(P[O]-U));for(let O of n.sites)!O.done&&qe(O.x-S,O.z-C)<45&&(F+=.29);return Fe(F,0,1)})}let _=Fe(Math.round(-n.z/32),0,22)*21+Fe(Math.round(n.x/32)+10,0,20);n.surge=n.flood[_],M=(n.flood[_-1]-n.flood[_+1]||0)*8,T=n.surge*6.5}if(i===10){n.tide=a*.021;for(let _ of n.sites)!_.done&&a>_.until&&(n.fail="tide"),_.y=Ot(.7,(_.until-a)*.021);for(let _ of n.rocks)_.original??=_.r,_.r=Ot(0,_.original-n.tide*6)}if(n.tow!==null){let _=n.sites[n.tow],P=Ae(n,_);if(g*=.58,P>13&&(_.x+=(n.x-_.x)*(P-13)*2.65*t/P,_.z+=(n.z-_.z)*(P-13)*2.65*t/P),P>22||n.rocks.some(U=>Ae(U,_)<U.r+1.6)){dn(n,"break"),n.broken++,_.prog=0,n.tow=null,n.hp-=6;for(let U of n.rocks){let B=Ae(U,_);B<U.r+4&&(_.x=U.x+(_.x-U.x)*(U.r+5)/B,_.z=U.z+(_.z-U.z)*(U.r+5)/B)}}else Ae(_,n.base)<30&&qe(n.vx,n.vz)<4&&(ps(n,_),n.tow=null)}if(i===9){let _=n.sites.find(P=>!P.done);if(_){let P=Ae(_,n.convoy);P<19?Yn(n,t*3.1):(n.convoy.x+=(_.x-n.convoy.x)*t*3.65/P,n.convoy.z+=(_.z-n.convoy.z)*t*3.65/P)}Ae(n,n.convoy)<20&&(n.water=Xt(n.cap,n.water+12*t))}if(i===5)for(let _ of n.sites)_.done||(_.heat+=t*(_.critical?n.phase===2?.56:n.phase===1?.63:.92:.11+.052*n.sites.filter(P=>!P.done&&Ae(_,P)<150).length),_.heat>=100&&(n.fail="heat"));n.vx+=((d*g-n.vx)*v+h.x*p+M)*t,n.vz+=((x*g-n.vz)*v+h.z*p+T)*t;let E=qe(n.vx,n.vz);if(E>1.35&&!u){let _=Math.atan2(n.vx,-n.vz)-n.heading;n.heading+=Fe(Math.atan2(le(_),Ee(_)),-t*2.5,t*2.5)}if(n.x=Fe(n.x+n.vx*t,-379,379),n.z=Fe(n.z+n.vz*t,-688,125),!o){for(let _ of n.rocks)_.r&&Mu(n,_,_.r+3);if(i===5)for(let _ of n.sites)Mu(n,_,12)}if(o){if(n.rope>.61&&(!w||Ae(n,w)>22)&&Zi(n,n.x,n.z)>24&&!n.hit&&(Yn(n,7),n.rope=.23,dn(n,"snag")),n.hook!==null){let U=n.sites[n.hook];Ae(n,U)>10||E>7?(n.hook=null,U.prog=.45,dn(n,"slip"),n.broken++):e.go||(n.rope=Ot(0,n.rope-.42*t),n.rope||(ps(n,U),(n.aboard??=[]).push(U.i),n.load++,n.hook=null))}else n.rope=Fe(n.rope+t*(e.go?.58:-.82),0,1);let _=n.rope,P=u?3.4:1.35;for(let U of["x","z"]){let B="d"+U,S="s"+U;n[B]+=t*((h[U]*.88-n["v"+U]*.84)*_-2.4*n[S]-n[B]*P),n[S]+=n[B]*t}}if(i===6){if(!n.charge&&(y||Ae(n,n.base)<18||n.inlets?.some(P=>Ae(n,P)<18))&&e.go&&E<5&&n.rope>.92&&(n.charge=1,dn(n,"full")),n.charge&&!e.go&&w&&!y&&Ae(n,n.base)>24){let P={x:n.x+n.vx*1.04+h.x*.61,z:n.z+n.vz*1.04+h.z*.61};n.drop={...P,at:s,fromX:n.x+n.sx,fromZ:n.z+n.sz},n.charge=0}let _=n.drop;if(_&&!_.hit&&s-_.at>=1){let P=s-_.at-1,U=Xt(28,3+P*18);for(let B of n.fires)Ae(B,_)<U&&(B.w=1,B.h=Ot(0,B.h-t*1.7));if(P>=2.1){_.hit=!0;let B=!1;for(let S of n.sites)if(!S.done&&Ae(S,_)<28&&!n.fires.filter(F=>F.id===S.i&&F.h>.15).length){ps(n,S),B=!0;for(let F of n.fires)F.id===S.i&&(F.h=0)}B||dn(n,n.fires.some(S=>S.w>.98&&Ae(S,_)<28)?"partial":"miss")}}}n.fires.length&&Math.floor(n.t*5)!==Math.floor((n.t-t)*5)&&Tp(n),c&&(e.aim!=null?n.aim=e.aim:n.aim+=(e.turn||0)*1.85*t,n.range=Fe((n.range||22)+(e.reach||0)*t*15,5,40),e.range!=null&&(n.range=Fe(e.range,5,40)));let m=ms(n);if(n.active=!!e.go&&(!c||n.water>0),n.near=null,n.contact=!1,n.breaks&&n.cutoff!==null){for(let _ of n.breaks)n.active&&Ae(_,m)<6.8&&(_.wet=Xt(1,_.wet+t*1.34));if(n.breaks.every(_=>_.wet>=1)){n.cutoff=null,dn(n,"line");for(let _ of n.fires)n.breaks.some(P=>Ae(P,_)<9)&&(_.w=1,_.h=0)}else a>n.cutoff&&(n.fail="fire")}if(c&&n.active&&(n.water=Ot(0,n.water-t*2.9)),c&&Ae(n,n.base)<16&&(n.water=Xt(n.cap,n.water+19*t)),c)for(let _ of n.fires)n.active&&Ae(_,m)<7&&(_.h=Ot(0,_.h-1.35*t),_.w=1),_.h>.55&&Ae(n,_)<5&&Yn(n,3*t);for(let _ of n.sites){if(_.done||_.i===n.hook||_.hidden||_.type==="bomb"||n.tow===_.i)continue;if(l&&_.type!=="gate"){let C=_.type==="tow"?10:_.type==="raft"?6.7:10,F=Ae(_,n);if(F<C){let D=(n.x-_.x)/(F||1),O=(n.z-_.z)/(F||1);n.x=_.x+D*C,n.z=_.z+O*C;let V=D*n.vx+O*n.vz;V<-6&&!n.hit&&Yn(n,6),V<0&&(n.vx-=D*V,n.vz-=O*V)}}let P=Ae(m,_),U=E,B=P<4.6&&E<3.5&&n.rope>.94,S=2.5;if(_.drifting&&(B=P<5.3&&n.rope>.94&&qe(n.vx-_.vx,n.vz-_.vz)<4.3),_.crane&&(_.blocked=le(a*.86+_.i)>.45,_.blocked&&(B=!1,n.rope>.97&&P<5&&(_.prog=Ot(0,_.prog-.11*t)))),_.type==="raft"){_.vx=2.86*Ee(a*.137+_.i)+.32*h.x,_.vz=1.1*le(a*.18+_.i)+.26*h.z,_.x=Fe(_.x+_.vx*t,-310,310),_.z=Fe(_.z+_.vz*t,-615,-38);for(let C of n.rocks){let F=Ae(C,_);F<C.r+9&&(_.x=C.x+(_.x-C.x)*(C.r+9)/F,_.z=C.z+(_.z-C.z)*(C.r+9)/F)}U=qe(n.vx-_.vx,n.vz-_.vz),B=P<10&&U<2.8&&Ji(gn(n,n.x,n.z)-gn(n,_.x,_.z))<1.32,P<4&&U>6&&!n.hit&&Yn(n,10)}if(_.type==="fire"){let C=0;for(let F of n.fires)F.id===_.i&&F.h>.15&&(C+=F.h);if(_.threat!=null){let F=!1;for(let D of n.fires)if(D.id===_.i&&D.h>.44&&Ae(D,_)>14.5){F=!0;break}_.threat=Fe(_.threat+(F?.5:-2)*t,0,100),_.threat>=100&&(n.fail="fire")}if(_.prog=Fe(1-C/11,0,.99),C<.3&&!(n.cutoff&&_.i===n.sites.length-1)){ps(n,_);for(let F of n.fires)F.id===_.i&&(F.h=0)}continue}if(_.type==="tank"){n.active&&P<10&&(_.heat-=t*12),_.prog=1-_.heat/100,_.heat<6&&ps(n,_),Ae(_,n)<14&&Yn(n,t*4);continue}(_.type==="gate"||_.type==="roof"||_.type==="tow")&&(B=P<12&&E<4.5,S=_.type==="gate"?4:2.4,_.type==="tow"&&n.tow!==null)||((!n.near||P<Ae(m,n.sites[n.near-1]))&&(n.near=_.i+1),B&&(n.contact=!0),B&&n.active&&n.load<n.limit?_.prog+=t/S:_.prog=Ot(0,_.prog-t*(e.go?.035:.19)),_.prog>=1&&o?(n.hook=_.i,dn(n,"hook")):_.prog>=1&&_.type==="tow"?(n.tow=_.i,dn(n,"tow")):_.prog>=1&&_.type==="gate"?Ya(n)!==_?(_.prog=0,Yn(n,18),dn(n,"surge"),n.vz+=14):(ps(n,_),n.gate++):_.prog>=1&&(ps(n,_),(n.aboard??=[]).push(_.i),n.load++,n.rope=0))}let A=n.relief&&Ae(n,n.relief)<11&&Wa(n)<3.5;n.load&&(A||(y||Ae(n,n.base)<15)&&E<4)?(n.hold+=t,n.hold>1.25&&(n.handover={t:s,ids:n.aboard||[],post:!A&&!!y,moving:!!A},n.aboard=[],dn(n,"safe"),n.load=n.hold=0)):n.hold=0,n.fires.some(_=>_.b<0&&!n.sites[_.id].done)&&c&&(n.fail="fire"),i===0&&n.phase>0&&n.rope>.82&&E>14&&!n.hit&&Yn(n,3),(n.hp<=0||s>n.deadline)&&(n.fail=n.hp<=0?"damage":"time"),!n.fail&&n.done===n.total&&!n.load&&!n.tow&&(n.phase<[2,1,2,1,1,2,1,0,1,1,1,2][i]?(n.transfer={from:n.phase,elapsed:0},n.active=!1):(n.win=!0,dn(n,"win")))}var kn=["\u9E25\u706F\u6E7E|Gull Light","\u767D\u810A\u6D77|Whitecaps","\u677E\u9488\u5761|Pine Ridge","\u65AD\u6881\u9547|Fault Line","\u95F8\u6CB3|Sluice Run","\u8D64\u5CE1|Red Gorge","\u7070\u5E55\u5CAD|Ash Divide","\u5317\u5CAC|North Cape","\u98CE\u773C\u5217\u5C9B|Into the Eye","\u5830\u585E\u6E56|Last Convoy","\u6C89\u949F\u6E2F|Bell Harbour","\u96E8\u505C\u4E4B\u524D|Before Daybreak"],Cr=!1,Sc=n=>{Cr=n,document.documentElement.lang=n?"en":"zh-CN"},fe=n=>n?.split("|")[+Cr]||n?.split("|")[0]||"",An=n=>String(n).padStart(2,"0"),Pr=n=>An(Math.floor(Ot(0,n)/60))+":"+An(Math.floor(Ot(0,n)%60));function Ap(n,e,t){return n.kind===2&&t&&n.water<8?n.convoy?"\u8FD4\u56DE H \u6216\u8865\u7ED9\u8F66\u65C1\u52A0\u6C34|Refill near H or the supply convoy":"\u8FD4\u56DE H \u52A0\u6C34|Refill at H":n.cutoff?"\u5148\u55B7\u6E7F\u6240\u6709\u84DD\u8272\u6869\u4F4D\uFF0C\u518D\u538B\u706B\u7EBF|Soak every blue post before attacking the flames":e?.urgent&&Ae(n,e)>50&&!t?"\u4F18\u5148\u8D76\u5F80\u7EA2\u8272\u5012\u8BA1\u65F6\u4FE1\u6807|Reach the red beacon before time runs out":n.fuel<34?"\u71C3\u6599\u4F4E\uFF0C\u8FD4\u56DE H \u70B9\u8865\u7ED9|Low fuel \xB7 refuel at H":n.tow!==null?"\u7F13\u6162\u8F6C\u5F2F\uFF0C\u62D6\u56DE H \u70B9\u505C\u7A33|Tow to H \xB7 turn slowly and stop":n.l===6?n.charge?"\u6309\u4F4F\u8F7D\u6C34\uFF0C\u63D0\u524D\u677E\u952E\u6295\u5411\u706B\u573A|Hold to carry \xB7 release ahead of the fire":"\u5230\u84DD\u8272\u6C34\u6E90\u6216 H \u60AC\u505C\uFF0C\u6309\u4F4F\u53D6\u6C34|Hover at a blue inlet or H \xB7 hold to fill":n.l===8&&n.temp>25?"\u773C\u5899\u8FC7\u8F7D\uFF0C\u56DE\u5230\u9752\u5708\u6216\u57FA\u5730\u907F\u98CE|Seek shelter in the cyan eye or at base":e?.hidden&&!t?qe(e.searchX-n.x,e.searchZ-n.z)>109?"\u98DE\u5230\u95EE\u53F7\u767E\u7C73\u5185\u6D4B\u5411|Approach within 100 m of the question mark":n.scan?.i===e.i?Ds(n,e)>=37?"\u70B9\u6309\u4F5C\u4E1A\u952E\u9501\u5B9A\u4F4D\u7F6E|Tap action to resolve the fix":"\u6CBF\u65B9\u4F4D\u7EBF\u5782\u76F4\u65B9\u5411\u79FB\u52A8 37 \u7C73|Move 37 m perpendicular to bearing":"\u70B9\u6309\u4F5C\u4E1A\u952E\u6D4B\u5411\uFF0C\u518D\u6362\u4F4D\u590D\u6D4B|Tap action to sample the signal":e?.type==="tank"?"\u7784\u51C6\u5347\u6E29\u7F50\u4F53\u964D\u6E29\uFF0C\u907F\u514D\u8FDE\u9501\u8FC7\u70ED|Spray hot tanks to prevent runaway heating":e?.type==="gate"?"\u5148\u5173\u7EA2\u8272\u4E0A\u6E38\u95F8\uFF0C\u9006\u5E8F\u4F1A\u53CD\u51B2|Close red upstream gate first \xB7 avoid backflow":e?.type==="tow"?"\u8D34\u8FD1\u6E14\u8239\uFF0C\u6309\u4F4F\u4F5C\u4E1A\u952E\u6302\u7F06|Hold beside the vessel to attach a tow":e?.type==="roof"&&!t?"\u5C4B\u9876\u5373\u5C06\u6CA1\u5165\u6C34\u4E2D\uFF0C\u6309\u4F4F\u4F5C\u4E1A\u952E\u8F6C\u79FB|Hold by a rooftop before it floods":n.l===9?"\u4FDD\u62A4\u8865\u7ED9\u8F66\uFF0C\u6251\u706D\u8DEF\u7EBF\u524D\u65B9\u7684\u706B|Clear fire ahead of the convoy":n.hook!==null?"\u677E\u5F00\u4F5C\u4E1A\u952E\uFF0C\u4FDD\u6301\u60AC\u505C\u6536\u7D22|Release action and hold position":t&&n.kind!==2?n.hold?"\u8F6C\u4EA4\u5CB8\u4E0A\u6551\u63F4\u7EC4|Transferring to shore":"\u8FD4\u56DE H \u70B9\uFF0C\u51CF\u901F\u505C\u7A33|Return to H and slow to a stop":n.kind===0?e?.blocked&&Ae(n,e)<23?"\u540A\u81C2\u626B\u8FC7\uFF0C\u7B49\u540A\u81C2\u79FB\u5F00\u518D\u4E0B\u7D22|Crane overhead \xB7 wait for clearance":e?.drifting&&Ae(n,e)<35&&!n.rope?"\u5E73\u53F0\u5728\u6F02\u79FB\uFF0C\u8DDF\u4F4F\u5B83\u518D\u653E\u7D22|Follow the moving deck before lowering":n.t<4&&!n.l&&!n.phase?"\u63A8\u6746\u524D\u8FDB\uFF0C\u63A5\u8FD1\u6A59\u8272\u4FE1\u6807|Steer toward the amber beacon":e&&Ae(e,n)<28?qe(n.vx,n.vz)>4?"\u7A33\u4F4F\u673A\u8EAB\uFF0C\u51CF\u5230 3 m/s \u4EE5\u4E0B|Brake to below 3 m/s":n.rope<.94?"\u6309\u4F4F\u4F5C\u4E1A\u952E\u653E\u4E0B\u540A\u7D22|Hold action to lower the cable":n.contact?"\u4FDD\u6301\uFF0C\u6551\u63F4\u5458\u6B63\u5728\u56FA\u5B9A\u540A\u5E26|Hold steady \xB7 harness in place":"\u5FAE\u8C03\u5149\u5708\uFF0C\u5957\u4F4F\u540A\u70B9|Nudge the ring onto the target":"\u98DE\u5411\u6C42\u6551\u4FE1\u6807\uFF0C\u7559\u51FA\u51CF\u901F\u8DDD\u79BB|Approach the beacon \xB7 allow room to brake":e?.type==="raft"&&Ae(e,n)<18?qe(n.vx-e.vx,n.vz-e.vz)>=2.8?"\u987A\u7740\u7B4F\u7684\u6F02\u79FB\u5FAE\u8C03\uFF0C\u901F\u5EA6\u5DEE\u964D\u5230 2.8 \u4EE5\u4E0B|Match the raft \xB7 relative speed below 2.8":Ae(e,n)>=10?"\u518D\u9760\u8FD1\u4E00\u4E9B\uFF0C\u4FDD\u6301 10 \u7C73\u4EE5\u5185|Close to within 10 m":n.contact?"\u6D6A\u5DEE\u5408\u9002\uFF0C\u6309\u4F4F\u4F5C\u4E1A\u952E\u63A5\u4EBA|Level decks \xB7 hold action to board":"\u7A33\u4F4F\u5E76\u6309\u4F4F\uFF0C\u7B49\u4E24\u4FA7\u7532\u677F\u9F50\u5E73|Hold steady \xB7 wait for level decks":n.kind===1?"\u8D34\u8FD1\u7B4F\u4FA7\uFF0C\u8DDF\u4F4F\u6D6A\u8C37\uFF0C\u6309\u4F4F\u4F5C\u4E1A\u952E|Match drift \xB7 hold action between swells":"\u7784\u51C6\u706B\u7EBF\uFF0C\u6309\u4F4F\u4F5C\u4E1A\u952E\u55B7\u6C34|Aim at the fire line \xB7 hold to spray"}function Tu(n,e,t,i,s,r,a,o=i.keys?.[6]?.replace(/^Key/,"").toUpperCase()||"TAB"){let l=n,c=l.canvas.width,h=l.canvas.height,u=c<740||h<480,f=u?1:Fe(c/1520,.78,1.48);l.clearRect(0,0,c,h),l.save(),l.scale(f,f);let d=c/f,x=h/f,v=u?14:39,g="#f6f9f3",p=i.color?"#68f6ff":"#ffc153",M="#04191fcd",T="#72ffdd",y="#ff774e",{x:w,z:E,kind:m}=e,A=qe(e.vx,e.vz),_=Zn(e,w,E),P=Math.atan2(_.x,-_.z),U=e.sites.filter(ue=>!ue.done).sort((ue,re)=>Ae(ue,e)-Ae(re,e)),B=U[0],S=e.load>=e.limit||!B||e.tow!==null||m===2&&e.water<8||e.l===6&&!e.charge,C=Xa(e),F=_u(e),D=Ya(e);!S&&(F||D)&&(B=F||D),e.l===6&&!e.charge&&(C=yu(e,B));let O=S?C:B,V=ms(e),z=[...U,e.base,...e.inlets||[],...(e.breaks||[]).filter(ue=>ue.wet<1)];e.support&&z.push(e.support),e.relief&&z.push(e.relief);function L(ue,re,ge,N=15,ze=g,ot="left",Qe=600,be=900,lt=!1){l.font=Qe+" "+N+"px "+(lt?"Menlo,monospace":'Arial,"PingFang SC","Noto Sans CJK SC",sans-serif'),l.fillStyle=ze,l.textAlign=ot,l.textBaseline="middle",l.fillText(ue,re,ge,be)}function $(ue,re,ge,N,ze=g,ot=1){l.beginPath(),l.moveTo(ue,re),l.lineTo(ge,N),l.lineWidth=ot,l.strokeStyle=ze,l.stroke()}function W(ue,re,ge,N,ze=M){l.fillStyle=ze,l.fillRect(ue,re,ge,N)}function j(ue,re,ge,N=g,ze=1,ot=!1,Qe=1){l.beginPath(),l.arc(ue,re,ge,-Je/2,Qe*2*Je-Je/2),ot?(l.fillStyle=N,l.fill()):(l.lineWidth=ze,l.strokeStyle=N,l.stroke())}function G(ue,re,ge,N,ze=9){l.save(),l.translate(ue,re),l.rotate(ge),l.fillStyle=N,l.beginPath(),l.moveTo(0,-ze),l.lineTo(ze*.69,ze*.84),l.lineTo(0,ze*.43),l.lineTo(-ze*.69,ze*.84),l.fill(),l.restore()}if(e.transfer){let{elapsed:ue,from:re}=e.transfer,ge=Fe(Math.min(ue,3.2-ue)*1.6,0,1);W(0,0,d,x,"rgba(4,20,28,"+ge*(e.first?.5+.5*Fe(1-Math.abs(ue-1.6)*5,0,1):1)+")"),l.globalAlpha=ge;let N=x/2;L("SAR    /    "+An(e.l+1)+"    \xB7    "+fe(kn[e.l]),d/2,N-49,16,T,"center",700,d-50),L(e.first?fe(re?"5 \u4EBA\u5E73\u5B89\u3002\u6700\u540E\u4E00\u8D9F\uFF0C\u98CE\u6700\u5927|Five home safe. Last trip, strongest wind":"2 \u4EBA\u5E73\u5B89\u5230\u5BB6\u3002\u8FD8\u6709 3 \u4EBA\uFF0C\u98CE\u5927\u8D77\u6765\u4E86|Two home safe. Three to go, stronger wind"):fe("\u672C\u533A\u5B8C\u6210\uFF0C\u8F6C\u573A\u81F3 |Transfer to sector ")+An(re+2),d/2,N,e.first&&u?18:u?22:34,g,"center",800,d-42);let ze=e.l===11?[1,2,0][re+1]:e.kind;L(fe(["\u76F4\u5347\u673A\u7EC4\u5F85\u547D|Air crew ready","\u6551\u63F4\u8247\u5F85\u547D|Launch ready","\u6D88\u9632\u8F66\u5F85\u547D|Engine ready"][ze])+"    /    "+fe("\u673A\u51B5 |HULL ")+Math.ceil(e.hp)+"%",d/2,N+47,16,p,"center"),l.restore();return}let he=l.createLinearGradient(0,0,0,u?83:135);he.addColorStop(0,"#021319cb"),he.addColorStop(1,"#01182000"),W(0,0,d,u?83:135,he),l.shadowColor="#02191c",l.shadowBlur=4;let Z=u?24:41;for(let ue=0;ue<3;ue++)$(v+6*ue,Z+7,v+6*ue+7,Z-9,p,4);L(An(e.l+1)+"   "+fe(kn[e.l]),v+29,Z,u?15:23,g,"left",850,u?135:265),L(fe(["\u7A7A\u4E2D\u6551\u63F4|AIR RESCUE","\u6D77\u4E0A\u641C\u6551|SEA RESCUE","\u5730\u9762\u6D88\u9632|WILDFIRE"][m])+"   /   "+e.done+" \u2014 "+e.total,v,Z+25,u?12:15);let ce=d-v;L(Pr(e.deadline-e.t),ce,Z,u?19:28,e.deadline-e.t<60?y:g,"right",700,200,!0);let ee=e.l===6?fe(e.charge?"\u540A\u6876\u6EE1\u8F7D|FULL BUCKET":"\u540A\u6876\u7A7A\u8F7D|EMPTY BUCKET"):e.sites[0]?.type==="gate"?fe("\u6C34\u95F8|GATES")+" "+e.gate+" / "+e.sites.length:e.l===7?fe(e.tow===null?"\u5F85\u6302\u7F06|UNHOOKED":"\u62D6\u5E26\u4E2D|UNDER TOW"):m===2?fe("\u4F59\u6C34|TANK")+" "+Math.ceil(e.water)+"%":fe("\u642D\u8F7D|ABOARD")+" "+e.load+" / "+e.limit;if(L(ee+"    "+fe("\u673A\u51B5|HULL")+" "+Math.ceil(e.hp)+"%",ce,Z+25,u?11:14,e.hp<40?y:g,"right"),d>560){for(let ue=-15;ue<=15;ue++){let re=d/2+ue*11;$(re,Z-11,re,Z-(ue%5?7:2),"#ffffffab",1.3)}G(d/2,Z+14,P,p,10),L(fe("\u98CE\u5411|WIND"),d/2-22,Z+16,14,g,"right"),L(qe(_.x,_.z).toFixed(1)+" m/s",d/2+21,Z+16,15)}for(let ue of z){let re=ue.hidden?{...ue,x:ue.searchX,z:ue.searchZ}:ue,ge=ue===O;if(!ge&&Ae(e,re)>135&&!re.urgent)continue;let[N,ze,ot]=t.project(re.x,(re.y||2)+3,re.z);N/=f,ze/=f;let Qe=ot>1||ze<(u?94:125)||ze>x-95||N<32||N>d-32;if(Qe&&!ge&&!re.urgent)continue;let be=Math.atan2(re.x-e.x,e.z-re.z);if(Qe){let Ke=Xt((d*.5-54)/(Ji(le(be))+.001),(x*.5-(u?85:125))/(Ji(Ee(be))+.001));N=d/2+le(be)*Ke,ze=Fe(x/2-Ee(be)*Ke,u?106:154,x-105)}let lt=re.fill||re.wet!=null?T:re.urgent||re===D?y:re===e.base||re===e.support||re===e.relief?T:p,Ve=Ae(e,re);if(Qe||($(N,ze-13,N,ze+9,lt,1.6),j(N,ze+9,3,lt,1,!0)),ge&&Ve<23?(j(N,ze-32,18,"#021c23bd",6),j(N,ze-32,18,e.contact?T:lt,4,!1,re.wet||re.prog||e.hold/1.25)):Qe||j(N,ze-25,10,lt,1.8),Qe?G(N,ze-23,be,lt,11):L(re.fill?"W":re.wet!=null?"\u2022":re===e.relief?"M":re===e.support?"F":re===e.base?"H":re.hidden?"?":re.i+1,N,ze-(ge&&Ve<23?32:25),13,lt,"center"),ge||Ve>21&&!re.fill&&re.wet==null){let Ke=re.threat>1?"! "+Math.ceil(re.threat)+"%":re.heat?Math.ceil(re.heat)+"%":re.until?Math.ceil(re.until-e.t+e.t0)+"s":Math.round(Ve)+" m",I=Fe(N+67>d-10?N-65:N+15,12,d-60);W(I-3,ze-35,52,21),L(Ke,I+23,ze-24,13,lt,"center",700,48,!0)}}if(!u){let ue=e.support?Ae(e.support,{x:e.support.targetX,z:e.support.targetZ}):0,re=e.support?e.support.ready?fe("\u524D\u8FDB\u7AD9\u5C31\u7EEA|FORWARD POST"):fe("\u652F\u63F4 |ETA ")+Math.ceil(ue/10)+"s":fe("F  \u547C\u53EB\u524D\u8FDB\u7AD9  \xD71|F  FORWARD POST  \xD71");(i.assist&&!(e.first&&e.phase<2)||e.support)&&L(re,v,Z+54,14,Ae(e,e.base)>44?T:"#bfd0d4")}e.fuel<100&&L(fe("\u71C3\u6599 |FUEL ")+Math.ceil(e.fuel)+"%",d-v,Z+49,14,e.fuel<35?y:p,"right");let ie=r==="map",de=ie?Xt(d*.43,x*.38):u?44:85,se=ie?d/2:v+de,me=ie?x/2:u?117:x-de-40,Ye=ie?de/610:de/185,je=e.x,Wt=e.z;if(ie){let ue=[e,...z.map(N=>N.hidden?{x:N.searchX,z:N.searchZ}:N)];e.convoy&&ue.push(e.convoy);let re=ue.map(N=>N.x),ge=ue.map(N=>N.z);je=(Ot(...re)+Xt(...re))/2,Wt=(Ot(...ge)+Xt(...ge))/2,Ye=de*.77/Ot(96,...ue.map(N=>qe(je-N.x,Wt-N.z)))}if(l.shadowBlur=0,e.card!==5){let ue=function(re){return[se+(re.x-je)*Ye,me+(re.z-Wt)*Ye]};j(se,me,de,ie?"#071e29f5":"#051e28bd",1,!0),j(se,me,de,"#ddf6f6aa",1.4),l.save(),l.clip();for(let re=-4;re<=4;re++)$(se+re*de/4,me-de,se+re*de/4,me+de,"#dbffff1d"),$(se-de,me+re*de/4,se+de,me+re*de/4,"#dbffff1d");if(j(se,me,de*.55,"#dbffff36"),ie){for(let ge=0;ge<72;ge++){let N=ge*Je/36,ze=ge%3?de-3:de-8;$(se+le(N)*ze,me+Ee(N)*ze,se+le(N)*de,me+Ee(N)*de,"#ddf6f688")}for(let ge=0;ge<e.fires.length;ge++){let N=e.fires[ge];(N.h>.15||N.w>.12)&&j(...ue(N),Ot(2.2,Ye*3),N.w>.12?T:y,1,!0)}if(e.support&&!e.support.ready){let ge=ue({x:e.support.targetX,z:e.support.targetZ});l.setLineDash([3,4]),$(...ue(e.support),...ge,T),l.setLineDash([]),j(...ge,9,T)}let re=Math.round(de/Ye/40)*10;$(se-re*Ye*.5,me+de-41,se+re*Ye*.5,me+de-41,g,2),L(re+" m",se,me+de-51,12,g,"center")}for(let re of e.rocks)j(...ue(re),re.r*Ye,"#a0b1a5a9",1,!0);if(e.relief){let re=e.relief;j(...ue({x:re.cx,z:re.cz}),re.radius*Ye,"#72ffdd66",1)}if(e.eye&&j(...ue(e.eye),119*Ye,T,2),e.scan&&Number.isFinite(e.scan.angle)){let re=e.scan.angle,ge=e.scan;$(...ue(ge),...ue({x:ge.x+180*le(re),z:ge.z-180*Ee(re)}),p,2);for(let N of[-1,1])$(...ue(ge),...ue({x:ge.x+N*37*Ee(re),z:ge.z+N*37*le(re)}),T,2)}e.convoy&&j(...ue(e.convoy),6,T,1,!0),e.surge&&e.flood.forEach((re,ge)=>{re>.06&&W(...ue({x:(ge%21-10)*32,z:-Math.floor(ge/21)*32}),32*Ye,32*Ye,"rgba(25,171,222,"+re*.5+")")});for(let re of z){let ge=re.hidden?{...re,x:re.searchX,z:re.searchZ}:re,[N,ze]=ue(ge),ot=ge.fill||ge.wet!=null?T:ge.urgent||ge===D?y:ge===e.base||ge===e.support||ge===e.relief?T:p;re===O&&$(...ue(e),N,ze,ot),j(N,ze,ie?9:4,ot,1.2,!0),ie&&L(ge.fill?"W":ge.wet!=null?"\u2022":ge===e.relief?"M":ge===e.support?"F":ge===e.base?"H":ge.hidden?"?":ge.i+1,N,ze,13,M,"center")}G(...ue(e),e.heading,g,u?6:10),l.restore(),L("N",se,me-de+10,11,g,"center")}if(ie&&!u){let ue=d/2-de-26;if(ue>210){L(fe("\u547C\u53EB\u987A\u5E8F \xB7 \u8DDD\u79BB|CALLS BY RANGE"),ue,157,16,p,"right");let re=ge=>Ae(e,ge.hidden?{x:ge.searchX,z:ge.searchZ}:ge);U.slice().sort((ge,N)=>re(ge)-re(N)).forEach((ge,N)=>L((ge.hidden?"?":An(ge.i+1))+"   /   "+Math.round(Ae(e,ge.hidden?{x:ge.searchX,z:ge.searchZ}:ge))+" m",ue,194+N*31,16,g,"right",600,190,!0)),L(fe(e.relief?"H \u57FA\u5730   F \u652F\u63F4   M \u63A5\u9A73\u8239|H BASE   F POST   M CUTTER":"\u57FA\u5730 H     \u652F\u63F4 F|BASE H     SUPPORT F"),ue,x-99,14,T,"right")}}if(ie){L(fe("\u6001\u52BF\u56FE    /    TAB \u8FD4\u56DE|CHART    /    TAB BACK").replace("TAB",o),se,me+de-22,15,g,"center"),l.restore();return}if(l.shadowBlur=5,!u){L(A.toFixed(1),ce,x-80,32,g,"right",800,200,!0),L("m/s",ce,x-51,14,g,"right");for(let ue=0;ue<24;ue++)W(ce-107+ue*4.5,x-112,3,ue%5?6:11,ue<A?p:"#ffffff68");if(m===1&&!S&&B?.type==="raft"&&Ae(e,B)<38){let ue=qe(e.vx-B.vx,e.vz-B.vz),re=Ji(gn(e,e.x,e.z)-gn(e,B.x,B.z)),ge=ce-183,N=x-254;W(ge-11,N-22,197,110,M);for(let[ze,ot,Qe,be]of[[0,fe("\u901F\u5EA6\u5DEE|REL m/s"),ue,2.8],[1,fe("\u6D6A\u5DEE|HEAVE m"),re,1.32]]){let lt=N+ze*47,Ve=Qe<be;L(ot,ge,lt,14,g),L(Qe.toFixed(1)+" / "+be,ce-9,lt,14,Ve?T:p,"right",700,96,!0),W(ge,lt+15,165,4,"#7c9598"),W(ge,lt+15,Xt(165,Qe/be*99),4,Ve?T:p),W(ge+98,lt+11,2,12,g)}}if(m===2&&e.range&&L(fe("\u5C04\u7A0B |RANGE ")+Math.round(e.range)+" m",ce,x-157,14,e.active?T:g,"right"),m===0&&e.l!==6&&!O.hidden&&Ae(e,O)<35&&!S){let ue=ce-76,re=x-227,ge=70;j(ue,re,ge,M,1,!0),j(ue,re,ge,"#ffffffad"),j(ue,re,22,p,1.5),$(ue-ge,re,ue+ge,re,"#ffffff55"),$(ue,re-ge,ue,re+ge,"#ffffff55");let N=(V.x-O.x)*5,ze=(V.z-O.z)*5,ot=Xt(1,64/(qe(N,ze)||1));j(ue+N*ot,re+ze*ot,6,e.contact?T:g,2),L(fe("\u540A\u7D22|WINCH")+" "+Math.round(e.rope*100)+"%",ue,re+ge+17,14,g,"center")}}if(e.cutoff){let ue=e.breaks.filter(re=>re.wet>=1).length;W(d/2-119,72,238,30,M),L(fe("\u9694\u79BB\u5E26 |FIREBREAK ")+ue+" / "+e.breaks.length+"    "+Math.ceil(e.cutoff-e.t+e.t0)+" s",d/2,87,16,T,"center")}if(F&&(!u||F!==O)){let ue=Math.max(0,Math.ceil(F.until-e.t+e.t0));W(d/2-93,72,186,29,M),L(fe("\u4F18\u5148\u4FE1\u6807 |PRIORITY ")+An(F.i+1)+"   /   "+ue+" s",d/2,87,15,y,"center",800)}if(e.l===1&&Er(e).eta<5&&Ae(e,e.base)>24){let ue=Er(e),re=F?124:87;W(d/2-103,re-15,206,29,M),L(fe("\u6A2A\u6D6A \xB7 \u7A33\u4F4F |BREAKER \xB7 SLOW ")+ue.eta.toFixed(1)+"s",d/2,re,16,p,"center")}if(e.scan&&Number.isFinite(e.scan.angle)&&B?.hidden&&e.scan.i===B.i){let ue=e.scan.angle,re=Ds(e,B)>=37,[ge,N]=t.project(e.scan.x,1,e.scan.z),[ze,ot]=t.project(e.scan.x+90*le(ue),1,e.scan.z-90*Ee(ue));[ge,N,ze,ot].every(be=>Math.abs(be)<6e3)&&$(ge/f,N/f,ze/f,ot/f,p,2);let Qe=122;W(d/2-112,Qe-16,224,32,M),G(d/2-93,Qe,ue+Je/2,T,9),G(d/2+93,Qe,ue-Je/2,T,9),L(fe("\u6D4B\u5411 |BEARING ")+Math.floor(Ds(e,B))+" / 37 m",d/2,Qe,16,re?T:p,"center")}m===0&&Zi(e,w,E)>23&&L(fe("\u9AD8\u5730 \xB7 \u6536\u7D22 |RIDGE \xB7 REEL IN ")+Math.round(Zi(e,w,E))+" m",d/2,129,16,p,"center"),e.l===3&&(e.t-e.t0)%32>23&&L(fe("\u4F59\u9707\u8B66\u62A5|AFTERSHOCK"),d/2,88,17,p,"center"),e.l===8&&L(fe("\u773C\u5899\u8D1F\u8377 |Exposure ")+Math.ceil(e.temp*100/48)+"%",d/2,88,17,p,"center"),e.tow!==null&&L(fe("\u62D6\u7F06 |TOW ")+Ae(e,e.sites[e.tow]).toFixed(1)+" m",d/2,88,16,p,"center"),e.l===9&&L(fe("\u8F66\u961F |CONVOY ")+Math.ceil(Ae(e,e.convoy))+" m",d/2,88,16,p,"center");let ht=(u?14:19)*i.type,ft=a||fe(Ap(e,B,S));if(S&&C===e.support&&!a&&(ft=fe(e.l===6?"\u9752\u5708\u5185\u60AC\u505C\uFF0C\u6309\u4F4F\u53D6\u6C34|Hover and hold to fill at the post":m===2?"\u9A76\u5165\u9752\u5708\u8865\u6C34|Refill in the cyan ring":"\u8FD4\u56DE\u9752\u8272\u524D\u8FDB\u7AD9\uFF0C\u51CF\u901F\u4EA4\u63A5|Slow down at the cyan forward post")),S&&C===e.relief&&!a&&e.relief){let ue=Wa(e);ft=Ae(e,C)>54?fe("\u622A\u5411 M \u63A5\u9A73\u8239\uFF0C\u6216\u8FD4\u56DE H|Intercept cutter M or return to H"):fe("\u8D34\u8FD1 M\uFF0C\u8DDF\u8239\u98DE \xB7 \u901F\u5EA6\u5DEE |Match M \xB7 relative speed ")+ue.toFixed(1)+" / 3.5 m/s"}!a&&C!==e.relief&&e.fuel>=34&&!e.sent&&e.load===e.limit&&Ae(e,e.base)>116&&i.assist&&!(e.first&&e.phase<2)&&(ft=fe("\u53EF\u6309 F \u547C\u53EB\u524D\u8FDB\u7AD9\uFF0C\u6216\u76F4\u63A5\u8FD4\u822A|Call a forward post with F or return to H"));let At=d/2,an=x-(u?d>x?35:111:72),wt=Xt(u&&d>x?Ot(175,d-322):d-22,(ft.length*(Cr?.57:1)+3)*ht);W(At-wt/2,an-ht-3,wt,ht*2+6,"#051820d9"),L(ft,At,an,ht,a?p:g,"center",650,wt-14),!u&&!(e.first&&e.phase<2)&&L(s,At,x-26,14,g,"center",550,d*.67),e.hit&&W(0,0,d,x,"rgba(220,55,16,"+e.hit*.28+")"),l.restore()}var Za=["\u6E05\u6668\u4E94\u70B9\uFF0C\u706F\u5854\u5458\u53D1\u6765\u65AD\u7EED\u7684\u547C\u53F7\u3002\u5148\u4ECE\u706F\u5854\u4E1C\u4FA7\u63A5\u4EBA\u3002\u540E\u7EED\u7EA2\u8272\u5012\u8BA1\u65F6\u4F18\u5148\uFF0C\u6536\u7D22\u8D8A\u7901\u3002\u7B2C\u4E8C\u533A\u8D77\u53EF\u8DDF\u968F M \u8239\u4EA4\u63A5\u3002|05:00. A broken call from the light. Start east of the tower. Prioritize red timers and reel in over ridges. Match cutter M from sector two.","\u5148\u8FFD\u7EA2\u8272\u5012\u8BA1\u65F6\u7684\u7B4F\u3002\u6A2A\u6D6A\u6765\u524D\u51CF\u901F\u6216\u8FCE\u6D6A\uFF0C\u5339\u914D\u901F\u5EA6\uFF0C\u7B49\u4E24\u4FA7\u7532\u677F\u9F50\u5E73\u3002|Red timer first. Slow or face the breakers. Match speed and board when decks align.","\u96F7\u66B4\u5F15\u71C3\u5C71\u5761\u3002\u5148\u538B\u706B\u5934\u518D\u626B\u4F59\u706B\u3002\u7B2C\u4E8C\u6BB5\u8D77\u5148\u6D78\u900F\u84DD\u8272\u9694\u79BB\u6869\uFF0C\u8D85\u65F6\u6797\u5E26\u5931\u5B88\u3002|Lightning on the ridge. Knock down the leading edge. From wave two soak all blue posts before the line fails.","\u9707\u540E\u7535\u53F0\u65AD\u7EBF\u3002\u98DE\u5230\u95EE\u53F7\u767E\u7C73\u5185\u70B9\u6309\u6D4B\u5411\u3002\u6CBF\u65B9\u4F4D\u7EBF\u7684\u5782\u76F4\u65B9\u5411\u79FB\u52A8 37 \u7C73\uFF0C\u518D\u70B9\u4E00\u6B21\u3002\u8F7D\u4EBA\u540E\u53EF\u8DDF\u968F M \u8239\u4EA4\u63A5\u3002|Radio down after the quake. Within 100 m of a ? take a bearing. Move 37 m perpendicular to the line and sample again. Match cutter M to transfer survivors.","\u5824\u575D\u6F2B\u6C34\uFF0C\u84DD\u8272\u6C34\u6D41\u5411\u4E0B\u6E38\u6269\u6563\u3002\u9760\u95F8\u505C\u7A33\uFF0C\u6309\u4F4F\u4F5C\u4E1A\u952E\u63A5\u5165\u63A7\u5236\u53F0\u3002\u5FC5\u987B\u4ECE\u7EA2\u8272\u4E0A\u6E38\u95F8\u5F00\u59CB\uFF0C\u9006\u5E8F\u4F1A\u53CD\u51B2\u3002|Water is spilling over. Hold beside a control gate. Close the red upstream gate first or suffer backflow.","\u7F50\u533A\u53D7\u70ED\u76F8\u4E92\u5F71\u54CD\u3002\u5148\u538B\u7EA2\u6807\u9AD8\u6E29\u7F50\uFF0C\u7559\u597D\u8FD4\u7A0B\u7528\u6C34\uFF0C\u4EFB\u4F55\u4E00\u5EA7\u8FBE\u5230\u4E0A\u9650\u90FD\u5F97\u64A4\u9000\u3002|Heat radiates between tanks. Cool the hottest first. At the limit the crew must withdraw.","\u5C71\u8DEF\u4E2D\u65AD\u3002\u60AC\u505C\u5728 W \u6C34\u6E90\u6216 H \u70B9\u6309\u4F4F\u6C72\u6C34\uFF0C\u5E26\u6C34\u98DE\u5230\u706B\u573A\uFF0C\u8BA9\u843D\u70B9\u5708\u5957\u4F4F\u706B\u5FC3\uFF0C\u677E\u952E\u6295\u653E\u3002\u8FB9\u7F18\u547D\u4E2D\u9700\u518D\u98DE\u4E00\u8D9F\u3002|Roads cut. Hold over W or H to fill, keep holding, release with the impact ring over the core. Check for surviving flames.","\u6E14\u8239\u5931\u53BB\u52A8\u529B\u3002\u9760\u7A33\u6302\u7F06\u540E\u7ED5\u5F00\u7901\u5634\uFF0C\u8F6C\u5F2F\u65F6\u7ED9\u62D6\u8239\u7559\u51FA\u4F59\u5730\u3002\u628A\u8239\u5C3E\u4E5F\u5E26\u8FDB H \u70B9\u3002|Attach alongside, take wide turns around reefs and tow the entire vessel back to H.","\u6C14\u65CB\u56DE\u8F6C\uFF0C\u98CE\u773C\u5728\u79FB\u52A8\u3002\u9752\u8272\u5708\u548C\u57FA\u5730\u53EF\u964D\u8D1F\u8377\u3002\u79EF\u7D2F\u8FC7\u591A\u4F1A\u635F\u4F24\u673A\u4F53\uFF0C\u522B\u8D2A\u7B2C\u4E8C\u8D9F\u3002|Track the moving cyan eye. Return to calm air or H to reduce exposure before it damages the aircraft.","\u6551\u63F4\u961F\u6700\u540E\u7684\u6C34\u6E90\u6B63\u5728\u516C\u8DEF\u4E0A\u79FB\u52A8\u3002\u6E05\u9664\u8F66\u961F\u524D\u65B9\u7684\u706B\uFF0C\u9760\u8FD1\u8F66\u961F\u53EF\u4EE5\u8865\u6C34\u3002|Our water supply is moving. Clear the road ahead of the convoy. Pull alongside to refill.","\u6C34\u4F4D\u8D8A\u8FC7\u949F\u697C\u53F0\u9636\u3002\u5C4B\u9876\u7684\u79D2\u6570\u662F\u64A4\u79BB\u7A97\u53E3\u3002\u5148\u63A5\u4F4E\u5904\u7684\u4EBA\uFF0C\u6D45\u6EE9\u4F1A\u9010\u6E10\u6CA1\u5165\u6C34\u4E0B\u3002|Water is climbing the bell tower. Seconds mark each roof\u2019s window. Shoals shrink as water rises.","\u5929\u4EAE\u524D\u53EA\u5269\u4E00\u6761\u64A4\u79BB\u8DEF\u7EBF\u3002\u5173\u95F8\u3001\u62A4\u4F4F\u7801\u5934\uFF0C\u518D\u63A5\u6700\u540E\u4E00\u73ED\u4EBA\u3002\u65F6\u95F4\u548C\u635F\u4F24\u8D2F\u7A7F\u4E09\u6BB5\u3002|One route remains. Divert the flood, defend the pier, then fly the last watch out. Time and damage carry over."],bc={line:"\u9694\u79BB\u5E26\u5DF2\u6D78\u900F\uFF0C\u626B\u6E05\u4F59\u706B|Line secured \xB7 suppress the remaining fire",surge:"\u9006\u5E8F\u53CD\u51B2\uFF0C\u8BF7\u5148\u5173\u95ED\u4E0A\u6E38\u7EA2\u6807\u95F8|Backflow \xB7 close red upstream gate first",snag:"\u540A\u7D22\u89E6\u7901\uFF0C\u5148\u6536\u7D22\u518D\u8D8A\u8FC7\u9AD8\u5730|Cable snagged \xB7 retract over high ground",sent:"\u652F\u63F4\u51FA\u53D1\uFF0C\u9A76\u5F80\u547C\u53EB\u4F4D\u7F6E|Support en route to your call position",ready:"\u524D\u8FDB\u7AD9\u5C31\u7EEA\uFF0C\u9752\u5708\u5185\u53EF\u4EA4\u63A5\u8865\u7ED9|Forward post ready \xB7 resupply in cyan ring",hook:"\u56FA\u5B9A\u5B8C\u6BD5\uFF0C\u677E\u952E\u6536\u7D22|Harness secure \xB7 release to winch",next:"\u65B0\u4E00\u8F6E\u8B66\u62A5\uFF0C\u5750\u6807\u5DF2\u66F4\u65B0|New call \xB7 positions updated",safe:"\u4EBA\u5458\u5DF2\u4EA4\u63A5|Transfer complete",hit:"\u8BBE\u5907\u53D7\u635F|Damage sustained",ok:"\u4F5C\u4E1A\u786E\u8BA4|Operation confirmed",break:"\u62D6\u7F06\u65AD\u5F00\uFF0C\u91CD\u65B0\u63A5\u8FD1|Tow lost \xB7 approach again",scan:"\u8BB0\u5F55\u7B2C\u4E00\u9053\u65B9\u4F4D|Bearing recorded",found:"\u5DF2\u5B9A\u4F4D|Signal located",full:"\u6C34\u6876\u5DF2\u6EE1\uFF0C\u7EE7\u7EED\u6309\u4F4F|Bucket full \xB7 keep holding",miss:"\u843D\u70B9\u504F\u79FB\uFF0C\u8FD4\u56DE\u6C34\u6E90|Drop missed \xB7 refill",partial:"\u8FD8\u6709\u4F59\u706B\uFF0C\u8865\u6C34\u518D\u6295|Fire still active \xB7 refill for another pass",tow:"\u5DF2\u6302\u7F06\uFF0C\u8FD4\u56DE H|Tow secured \xB7 return to H",slip:"\u540A\u7D22\u8131\u79BB\uFF0C\u7A33\u4F4F\u91CD\u8BD5|Cable slipped \xB7 stabilize and retry"},Au={signal:"\u9519\u8FC7\u4E86\u7EA2\u8272\u4FE1\u6807\u7684\u6551\u63F4\u7A97\u53E3|Priority beacon window missed",damage:"\u673A\u635F\u8D85\u9650\uFF0C\u64A4\u56DE\u7EF4\u4FEE|Damage limit reached",time:"\u5B89\u5168\u7A97\u53E3\u5173\u95ED|Weather window closed",tide:"\u6C34\u4F4D\u6F2B\u8FC7\u4E86\u5C4B\u9876|A rooftop went under",heat:"\u50A8\u7F50\u8FC7\u70ED\uFF0C\u64A4\u51FA\u73B0\u573A|Tank overheated \xB7 withdraw",fire:"\u6797\u5E26\u5931\u5B88|Fire crossed the line",fuel:"\u71C3\u6599\u4E0D\u8DB3\uFF0C\u63D0\u524D\u64A4\u79BB|Fuel reserve exhausted"},wc=["\u503C\u73ED\u4E3B\u7EBF|Campaign","\u98D1\u7EBF \xB7 \u5F3A\u9635\u98CE|Squall \xB7 heavy gusts","\u62A2\u9669 \xB7 \u7F29\u77ED\u7A97\u53E3|Rush \xB7 short window","\u8F7B\u88C5 \xB7 \u5355\u5E2D\u6216 61% \u6C34\u91CF|Light \xB7 one seat or 61% water","\u591C\u822A \xB7 \u4F4E\u7167\u5EA6|Night watch \xB7 low light","\u56DE\u58F0 \xB7 \u9690\u85CF\u822A\u56FE|Echo \xB7 no chart","\u9006\u6D41 \xB7 \u5F3A\u6D6A\u4E0E\u706B\u52BF\u52A0\u901F|Rip \xB7 swell and faster spread","\u8FDC\u5F81 \xB7 \u9650\u6CB9\u8FD4\u8865|Range \xB7 limited fuel","\u5168\u9669 \xB7 \u4E13\u5BB6\u8054\u5408\u8003\u6838|Expert \xB7 combined hazards"],Eu=["\u6807\u51C6\u673A\u7EC4|Standard","\u9640\u87BA\u4EEA \xB7 \u7A33\u5B9A\u52A0\u5F3A|Gyro \xB7 stronger brake","\u52A0\u56FA \xB7 \u521D\u59CB\u673A\u51B5 +25|Armour \xB7 +25 integrity","\u8C03\u5EA6 \xB7 \u65F6\u95F4 +12%|Dispatch \xB7 +12% time"];function Ru(n,e,t,i,s){let{x:r,z:a}=n,o=1/0;for(let f of n.sites)f.done||(o=Math.min(o,Ae(n,f)-(f.type==="fire"?21:0)));for(let f of n.breaks||[])f.wet<1&&(o=Math.min(o,Ae(n,f)));let l=Fe((76-o)/31,0,1),c=Fe((10-qe(n.vx,n.vz))/6,0,1),h=Math.max(l,c),u=Fe(1.24/t,1,3.8);s.set(r,e+2*(1-h),a-12+23*h),i.set(r+6*(1-h),e+21+42*h,a+24+48*h),i.sub(s).multiplyScalar(u).add(s)}var pf=0,ah=1,mf=2;var Ms=1,gf=2,gr=3,as=0,xn=1,ln=2,Ss=0,os=1,ls=2,oh=3,lh=4,xf=5;var bs=100,_f=101,vf=102,yf=103,Mf=104,Sf=200,bf=201,wf=202,Tf=203,ch=204,hh=205,Af=206,Ef=207,Rf=208,Cf=209,Pf=210,If=211,Lf=212,Df=213,Nf=214,Lo=0,Do=1,No=2,nr=3,Uo=4,Fo=5,Oo=6,Bo=7,cl=0,Uf=1,Ff=2,Si=0,uh=1,fh=2,dh=3,xa=4,ph=5,mh=6,gh=7;var xh=300,zi=301,cs=302,ws=303,_a=304,ir=1e3,ui=1001,zo=1002,Jt=1003,hl=1004;var _h=1005;var Rn=1006,Of=1007;var Ts=1008;var In=1009,vh=1010,yh=1011,xr=1012,ul=1013,ei=1014,Bn=1015,ti=1016,fl=1017,dl=1018,As=1020,Mh=35902,Sh=35899,bh=1021,wh=1022,ni=1023,di=1026,bi=1027,pl=1028,ml=1029,hs=1030,gl=1031;var xl=1033,va=33776,ya=33777,Ma=33778,Sa=33779,_l=35840,vl=35841,yl=35842,Ml=35843,Sl=36196,bl=37492,wl=37496,Tl=37488,Al=37489,ba=37490,El=37491,Rl=37808,Cl=37809,Pl=37810,Il=37811,Ll=37812,Dl=37813,Nl=37814,Ul=37815,Fl=37816,Ol=37817,Bl=37818,zl=37819,kl=37820,Gl=37821,Vl=36492,Hl=36494,Wl=36495,Xl=36283,ql=36284,wa=36285,Yl=36286;var Gr=2300,ko=2301,Co=2302,$c=2303,jc=2400,Qc=2401,eh=2402;var Bf=3200;var Ta=0,zf=1,ki="",en="srgb",Vr="srgb-linear",Hr="linear",Ct="srgb";var Po=7680;var kf=519,Gf=512,Vf=513,Hf=514,Th=515,Wf=516,Xf=517,Ah=518,Eh=519,Rh=35044;var Ch="300 es",Vn=2e3,sr=2001;function Ep(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}var Rp={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(Rp.Float16Array=Float16Array);function Cp(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function rr(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function qf(){let n=rr("canvas");return n.style.display="block",n}var Cu={},ar=null;function Wr(...n){let e="THREE."+n.shift();ar?ar("log",e,...n):console.log(e,...n)}function Yf(n){let e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function nt(...n){n=Yf(n);let e="THREE."+n.shift();if(ar)ar("warn",e,...n);else{let t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function tt(...n){n=Yf(n);let e="THREE."+n.shift();if(ar)ar("error",e,...n);else{let t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function fi(...n){let e=n.join(" ");e in Cu||(Cu[e]=!0,nt(...n))}function Zf(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}var Jf={[Lo]:Lo,[No]:Oo,[Uo]:Uo,[nr]:Fo,[Do]:Do,[Oo]:No,[Bo]:Bo,[Fo]:nr},pi=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},yn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Tc=Math.PI/180,Go=180/Math.PI;function Es(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(yn[n&255]+yn[n>>8&255]+yn[n>>16&255]+yn[n>>24&255]+"-"+yn[e&255]+yn[e>>8&255]+"-"+yn[e>>16&15|64]+yn[e>>24&255]+"-"+yn[t&63|128]+yn[t>>8&255]+"-"+yn[t>>16&255]+yn[t>>24&255]+yn[i&255]+yn[i>>8&255]+yn[i>>16&255]+yn[i>>24&255]).toLowerCase()}function St(n,e,t){return Math.max(e,Math.min(t,n))}function Pp(n,e){return(n%e+e)%e}function Ac(n,e,t){return(1-t)*n+t*e}function Zl(n){return Math.pow(2,Math.floor(Math.log2(n)))}function Jl(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Kf(n,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return n;let t=Jl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/t,-1)}function $f(n,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return n;let t=Jl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*t)}var et=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=St(this.x,e.x,t.x),this.y=St(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=St(this.x,e,t),this.y=St(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(St(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(St(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},mi=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,a,o){let l=i[s+0],c=i[s+1],h=i[s+2],u=i[s+3],f=r[a+0],d=r[a+1],x=r[a+2],v=r[a+3];if(u!==v||l!==f||c!==d||h!==x){let g=l*f+c*d+h*x+u*v;g<0&&(f=-f,d=-d,x=-x,v=-v,g=-g);let p=1-o;if(g<.9995){let M=Math.acos(g),T=Math.sin(M);p=Math.sin(p*M)/T,o=Math.sin(o*M)/T,l=l*p+f*o,c=c*p+d*o,h=h*p+x*o,u=u*p+v*o}else{l=l*p+f*o,c=c*p+d*o,h=h*p+x*o,u=u*p+v*o;let M=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=M,c*=M,h*=M,u*=M}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,i,s,r,a){let o=i[s],l=i[s+1],c=i[s+2],h=i[s+3],u=r[a],f=r[a+1],d=r[a+2],x=r[a+3];return e[t]=o*x+h*u+l*d-c*f,e[t+1]=l*x+h*f+c*u-o*d,e[t+2]=c*x+h*d+o*f-l*u,e[t+3]=h*x-o*u-l*f-c*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(s/2),u=o(r/2),f=l(i/2),d=l(s/2),x=l(r/2);switch(a){case"XYZ":this._x=f*h*u+c*d*x,this._y=c*d*u-f*h*x,this._z=c*h*x+f*d*u,this._w=c*h*u-f*d*x;break;case"YXZ":this._x=f*h*u+c*d*x,this._y=c*d*u-f*h*x,this._z=c*h*x-f*d*u,this._w=c*h*u+f*d*x;break;case"ZXY":this._x=f*h*u-c*d*x,this._y=c*d*u+f*h*x,this._z=c*h*x+f*d*u,this._w=c*h*u-f*d*x;break;case"ZYX":this._x=f*h*u-c*d*x,this._y=c*d*u+f*h*x,this._z=c*h*x-f*d*u,this._w=c*h*u+f*d*x;break;case"YZX":this._x=f*h*u+c*d*x,this._y=c*d*u+f*h*x,this._z=c*h*x-f*d*u,this._w=c*h*u-f*d*x;break;case"XZY":this._x=f*h*u-c*d*x,this._y=c*d*u-f*h*x,this._z=c*h*x+f*d*u,this._w=c*h*u+f*d*x;break;default:nt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],u=t[10],f=i+o+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(a-s)*d}else if(i>o&&i>u){let d=2*Math.sqrt(1+i-o-u);this._w=(h-l)/d,this._x=.25*d,this._y=(s+a)/d,this._z=(r+c)/d}else if(o>u){let d=2*Math.sqrt(1+o-i-u);this._w=(r-c)/d,this._x=(s+a)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+u-i-o);this._w=(a-s)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(St(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=i*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-i*c,this._z=r*h+a*c+i*l-s*o,this._w=a*h-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},X=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Pu.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Pu.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*i),h=2*(o*t-r*s),u=2*(r*i-a*t);return this.x=t+l*c+a*u-o*h,this.y=i+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=St(this.x,e.x,t.x),this.y=St(this.y,e.y,t.y),this.z=St(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=St(this.x,e,t),this.y=St(this.y,e,t),this.z=St(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(St(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Ec.copy(this).projectOnVector(e),this.sub(Ec)}reflect(e){return this.sub(Ec.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(St(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Ec=new X,Pu=new mi,rt=class{static{this.prototype.isMatrix3=!0}constructor(e,t,i,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c)}set(e,t,i,s,r,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],u=i[7],f=i[2],d=i[5],x=i[8],v=s[0],g=s[3],p=s[6],M=s[1],T=s[4],y=s[7],w=s[2],E=s[5],m=s[8];return r[0]=a*v+o*M+l*w,r[3]=a*g+o*T+l*E,r[6]=a*p+o*y+l*m,r[1]=c*v+h*M+u*w,r[4]=c*g+h*T+u*E,r[7]=c*p+h*y+u*m,r[2]=f*v+d*M+x*w,r[5]=f*g+d*T+x*E,r[8]=f*p+d*y+x*m,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-i*r*h+i*o*l+s*r*c-s*a*l}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=h*a-o*c,f=o*l-h*r,d=c*r-a*l,x=t*u+i*f+s*d;if(x===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/x;return e[0]=u*v,e[1]=(s*c-h*i)*v,e[2]=(o*i-s*a)*v,e[3]=f*v,e[4]=(h*t-s*l)*v,e[5]=(s*r-o*t)*v,e[6]=d*v,e[7]=(i*l-c*t)*v,e[8]=(a*t-i*r)*v,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return fi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Rc.makeScale(e,t)),this}rotate(e){return fi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Rc.makeRotation(-e)),this}translate(e,t){return fi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Rc.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Rc=new rt,Iu=new rt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Lu=new rt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Ip(){let n={enabled:!0,workingColorSpace:Vr,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Ct&&(s.r=Ni(s.r),s.g=Ni(s.g),s.b=Ni(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Ct&&(s.r=tr(s.r),s.g=tr(s.g),s.b=tr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===ki?Hr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Vr]:{primaries:e,whitePoint:i,transfer:Hr,toXYZ:Iu,fromXYZ:Lu,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:en},outputColorSpaceConfig:{drawingBufferColorSpace:en}},[en]:{primaries:e,whitePoint:i,transfer:Ct,toXYZ:Iu,fromXYZ:Lu,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:en}}}),n}var Mt=Ip();function Ni(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function tr(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var Fs,Vo=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{Fs===void 0&&(Fs=rr("canvas")),Fs.width=e.width,Fs.height=e.height;let s=Fs.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=Fs}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=rr("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Ni(r[a]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(Ni(t[i]/255)*255):t[i]=Ni(t[i]);return{data:t,width:e.width,height:e.height}}else return nt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Lp=0,or=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Lp++}),this.uuid=Es(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Cc(s[a].image)):r.push(Cc(s[a]))}else r=Cc(s);i.url=r}return t||(e.images[this.uuid]=i),i}};function Cc(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Vo.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(nt("Texture: Unable to serialize Texture."),{})}var Dp=0,Pc=new X,pn=class n extends pi{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=ui,s=ui,r=Rn,a=Ts,o=ni,l=In,c=n.DEFAULT_ANISOTROPY,h=ki){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Dp++}),this.uuid=Es(),this.name="",this.source=new or(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new et(0,0),this.repeat=new et(1,1),this.center=new et(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new rt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Pc).x}get height(){return this.source.getSize(Pc).y}get depth(){return this.source.getSize(Pc).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){nt(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){nt(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==xh)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case ir:e.x=e.x-Math.floor(e.x);break;case ui:e.x=e.x<0?0:1;break;case zo:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case ir:e.y=e.y-Math.floor(e.y);break;case ui:e.y=e.y<0?0:1;break;case zo:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};pn.DEFAULT_IMAGE=null;pn.DEFAULT_MAPPING=xh;pn.DEFAULT_ANISOTROPY=1;var Lt=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,i=0,s=1){this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=St(e.w,-1,1);this.w=2*Math.acos(t);let i=Math.sqrt(1-t*t);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/i,this.y=e.y/i,this.z=e.z/i),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,l=e.elements,c=l[0],h=l[4],u=l[8],f=l[1],d=l[5],x=l[9],v=l[2],g=l[6],p=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-v)<.01&&Math.abs(x-g)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+v)<.1&&Math.abs(x+g)<.1&&Math.abs(c+d+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let T=(c+1)/2,y=(d+1)/2,w=(p+1)/2,E=(h+f)/4,m=(u+v)/4,A=(x+g)/4;return T>y&&T>w?T<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(T),s=E/i,r=m/i):y>w?y<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),i=E/s,r=A/s):w<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(w),i=m/r,s=A/r),this.set(i,s,r,t),this}let M=Math.sqrt((g-x)*(g-x)+(u-v)*(u-v)+(f-h)*(f-h));return Math.abs(M)<.001&&(M=1),this.x=(g-x)/M,this.y=(u-v)/M,this.z=(f-h)/M,this.w=Math.acos((c+d+p-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=St(this.x,e.x,t.x),this.y=St(this.y,e.y,t.y),this.z=St(this.z,e.z,t.z),this.w=St(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=St(this.x,e,t),this.y=St(this.y,e,t),this.z=St(this.z,e,t),this.w=St(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(St(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Ho=class extends pi{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Rn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new Lt(0,0,e,t),this.scissorTest=!1,this.viewport=new Lt(0,0,e,t),this.textures=[];let s=i.count;for(let r=0;r<s;r++)this.textures[r]=new pn({width:e,height:t,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Rn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=e,l.height=t,l.depth=i,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=t,s.image.depth=i),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new or(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Un=class extends Ho{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},Xr=class extends pn{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Jt,this.minFilter=Jt,this.wrapR=ui,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Wo=class extends pn{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Jt,this.minFilter=Jt,this.wrapR=ui,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var Pt=class n{static{this.prototype.isMatrix4=!0}constructor(e,t,i,s,r,a,o,l,c,h,u,f,d,x,v,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c,h,u,f,d,x,v,g)}set(e,t,i,s,r,a,o,l,c,h,u,f,d,x,v,g){let p=this.elements;return p[0]=e,p[4]=t,p[8]=i,p[12]=s,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=f,p[3]=d,p[7]=x,p[11]=v,p[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,i=e.elements,s=1/Os.setFromMatrixColumn(e,0).length(),r=1/Os.setFromMatrixColumn(e,1).length(),a=1/Os.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let f=a*h,d=a*u,x=o*h,v=o*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=d+x*c,t[5]=f-v*c,t[9]=-o*l,t[2]=v-f*c,t[6]=x+d*c,t[10]=a*l}else if(e.order==="YXZ"){let f=l*h,d=l*u,x=c*h,v=c*u;t[0]=f+v*o,t[4]=x*o-d,t[8]=a*c,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=d*o-x,t[6]=v+f*o,t[10]=a*l}else if(e.order==="ZXY"){let f=l*h,d=l*u,x=c*h,v=c*u;t[0]=f-v*o,t[4]=-a*u,t[8]=x+d*o,t[1]=d+x*o,t[5]=a*h,t[9]=v-f*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let f=a*h,d=a*u,x=o*h,v=o*u;t[0]=l*h,t[4]=x*c-d,t[8]=f*c+v,t[1]=l*u,t[5]=v*c+f,t[9]=d*c-x,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let f=a*l,d=a*c,x=o*l,v=o*c;t[0]=l*h,t[4]=v-f*u,t[8]=x*u+d,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=d*u+x,t[10]=f-v*u}else if(e.order==="XZY"){let f=a*l,d=a*c,x=o*l,v=o*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=f*u+v,t[5]=a*h,t[9]=d*u-x,t[2]=x*u-d,t[6]=o*h,t[10]=v*u+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Np,e,Up)}lookAt(e,t,i){let s=this.elements;return Dn.subVectors(e,t),Dn.lengthSq()===0&&(Dn.z=1),Dn.normalize(),Ki.crossVectors(i,Dn),Ki.lengthSq()===0&&(Math.abs(i.z)===1?Dn.x+=1e-4:Dn.z+=1e-4,Dn.normalize(),Ki.crossVectors(i,Dn)),Ki.normalize(),Ja.crossVectors(Dn,Ki),s[0]=Ki.x,s[4]=Ja.x,s[8]=Dn.x,s[1]=Ki.y,s[5]=Ja.y,s[9]=Dn.y,s[2]=Ki.z,s[6]=Ja.z,s[10]=Dn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],u=i[5],f=i[9],d=i[13],x=i[2],v=i[6],g=i[10],p=i[14],M=i[3],T=i[7],y=i[11],w=i[15],E=s[0],m=s[4],A=s[8],_=s[12],P=s[1],U=s[5],B=s[9],S=s[13],C=s[2],F=s[6],D=s[10],O=s[14],V=s[3],z=s[7],L=s[11],$=s[15];return r[0]=a*E+o*P+l*C+c*V,r[4]=a*m+o*U+l*F+c*z,r[8]=a*A+o*B+l*D+c*L,r[12]=a*_+o*S+l*O+c*$,r[1]=h*E+u*P+f*C+d*V,r[5]=h*m+u*U+f*F+d*z,r[9]=h*A+u*B+f*D+d*L,r[13]=h*_+u*S+f*O+d*$,r[2]=x*E+v*P+g*C+p*V,r[6]=x*m+v*U+g*F+p*z,r[10]=x*A+v*B+g*D+p*L,r[14]=x*_+v*S+g*O+p*$,r[3]=M*E+T*P+y*C+w*V,r[7]=M*m+T*U+y*F+w*z,r[11]=M*A+T*B+y*D+w*L,r[15]=M*_+T*S+y*O+w*$,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],u=e[6],f=e[10],d=e[14],x=e[3],v=e[7],g=e[11],p=e[15],M=l*d-c*f,T=o*d-c*u,y=o*f-l*u,w=a*d-c*h,E=a*f-l*h,m=a*u-o*h;return t*(v*M-g*T+p*y)-i*(x*M-g*w+p*E)+s*(x*T-v*w+p*m)-r*(x*y-v*E+g*m)}determinantAffine(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[1],a=e[5],o=e[9],l=e[2],c=e[6],h=e[10];return t*(a*h-o*c)-i*(r*h-o*l)+s*(r*c-a*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=e[9],f=e[10],d=e[11],x=e[12],v=e[13],g=e[14],p=e[15],M=t*o-i*a,T=t*l-s*a,y=t*c-r*a,w=i*l-s*o,E=i*c-r*o,m=s*c-r*l,A=h*v-u*x,_=h*g-f*x,P=h*p-d*x,U=u*g-f*v,B=u*p-d*v,S=f*p-d*g,C=M*S-T*B+y*U+w*P-E*_+m*A;if(C===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let F=1/C;return e[0]=(o*S-l*B+c*U)*F,e[1]=(s*B-i*S-r*U)*F,e[2]=(v*m-g*E+p*w)*F,e[3]=(f*E-u*m-d*w)*F,e[4]=(l*P-a*S-c*_)*F,e[5]=(t*S-s*P+r*_)*F,e[6]=(g*y-x*m-p*T)*F,e[7]=(h*m-f*y+d*T)*F,e[8]=(a*B-o*P+c*A)*F,e[9]=(i*P-t*B-r*A)*F,e[10]=(x*E-v*y+p*M)*F,e[11]=(u*y-h*E-d*M)*F,e[12]=(o*_-a*U-l*A)*F,e[13]=(t*U-i*_+s*A)*F,e[14]=(v*T-x*w-g*M)*F,e[15]=(h*w-u*T+f*M)*F,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+i,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,h=a+a,u=o+o,f=r*c,d=r*h,x=r*u,v=a*h,g=a*u,p=o*u,M=l*c,T=l*h,y=l*u,w=i.x,E=i.y,m=i.z;return s[0]=(1-(v+p))*w,s[1]=(d+y)*w,s[2]=(x-T)*w,s[3]=0,s[4]=(d-y)*E,s[5]=(1-(f+p))*E,s[6]=(g+M)*E,s[7]=0,s[8]=(x+T)*m,s[9]=(g-M)*m,s[10]=(1-(f+v))*m,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),t.identity(),this;let a=Os.set(s[0],s[1],s[2]).length(),o=Os.set(s[4],s[5],s[6]).length(),l=Os.set(s[8],s[9],s[10]).length();r<0&&(a=-a),Jn.copy(this);let c=1/a,h=1/o,u=1/l;return Jn.elements[0]*=c,Jn.elements[1]*=c,Jn.elements[2]*=c,Jn.elements[4]*=h,Jn.elements[5]*=h,Jn.elements[6]*=h,Jn.elements[8]*=u,Jn.elements[9]*=u,Jn.elements[10]*=u,t.setFromRotationMatrix(Jn),i.x=a,i.y=o,i.z=l,this}makePerspective(e,t,i,s,r,a,o=Vn,l=!1){let c=this.elements,h=2*r/(t-e),u=2*r/(i-s),f=(t+e)/(t-e),d=(i+s)/(i-s),x,v;if(l)x=r/(a-r),v=a*r/(a-r);else if(o===Vn)x=-(a+r)/(a-r),v=-2*a*r/(a-r);else if(o===sr)x=-a/(a-r),v=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=x,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,a,o=Vn,l=!1){let c=this.elements,h=2/(t-e),u=2/(i-s),f=-(t+e)/(t-e),d=-(i+s)/(i-s),x,v;if(l)x=1/(a-r),v=a/(a-r);else if(o===Vn)x=-2/(a-r),v=-(a+r)/(a-r);else if(o===sr)x=-1/(a-r),v=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=u,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=x,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}},Os=new X,Jn=new Pt,Np=new X(0,0,0),Up=new X(1,1,1),Ki=new X,Ja=new X,Dn=new X,Du=new Pt,Nu=new mi,gi=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],f=s[6],d=s[10];switch(t){case"XYZ":this._y=Math.asin(St(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-St(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(St(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-St(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(St(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-St(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:nt("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return Du.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Du,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Nu.setFromEuler(this),this.setFromQuaternion(Nu,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};gi.DEFAULT_ORDER="XYZ";var qr=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Fp=0,Uu=new X,Bs=new mi,Ri=new Pt,Ka=new X,Ir=new X,Op=new X,Bp=new mi,Fu=new X(1,0,0),Ou=new X(0,1,0),Bu=new X(0,0,1),zu={type:"added"},zp={type:"removed"},zs={type:"childadded",child:null},Ic={type:"childremoved",child:null},Lc=!0,Dc=!0,Bt=class n extends pi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Fp++}),this.uuid=Es(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new X,t=new gi,i=new mi,s=new X(1,1,1);function r(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Pt},normalMatrix:{value:new rt}}),this.matrix=new Pt,this.matrixWorld=new Pt,this.matrixAutoUpdate=Lc,this.matrixWorldAutoUpdate=Dc,this.matrixWorldNeedsUpdate=!1,this.layers=new qr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Bs.setFromAxisAngle(e,t),this.quaternion.multiply(Bs),this}rotateOnWorldAxis(e,t){return Bs.setFromAxisAngle(e,t),this.quaternion.premultiply(Bs),this}rotateX(e){return this.rotateOnAxis(Fu,e)}rotateY(e){return this.rotateOnAxis(Ou,e)}rotateZ(e){return this.rotateOnAxis(Bu,e)}translateOnAxis(e,t){return Uu.copy(e).applyQuaternion(this.quaternion),this.position.add(Uu.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Fu,e)}translateY(e){return this.translateOnAxis(Ou,e)}translateZ(e){return this.translateOnAxis(Bu,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Ri.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Ka.copy(e):Ka.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),Ir.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ri.lookAt(Ir,Ka,this.up):Ri.lookAt(Ka,Ir,this.up),this.quaternion.setFromRotationMatrix(Ri),s&&(Ri.extractRotation(s.matrixWorld),Bs.setFromRotationMatrix(Ri),this.quaternion.premultiply(Bs.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(tt("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(zu),zs.child=e,this.dispatchEvent(zs),zs.child=null):tt("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(zp),Ic.child=e,this.dispatchEvent(Ic),Ic.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Ri.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Ri.multiply(e.parent.matrixWorld)),e.applyMatrix4(Ri),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(zu),zs.child=e,this.dispatchEvent(zs),zs.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ir,e,Op),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ir,Bp,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,i=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*i-r[8]*s,r[13]+=i-r[1]*t-r[5]*i-r[9]*s,r[14]+=s-r[2]*t-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(i=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,i)}return i}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),u=a(e.shapes),f=a(e.skeletons),d=a(e.animations),x=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),f.length>0&&(i.skeletons=f),d.length>0&&(i.animations=d),x.length>0&&(i.nodes=x)}return i.object=s,i;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return fi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Lc}static set DEFAULT_MATRIX_AUTO_UPDATE(e){fi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Lc=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return fi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Dc}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){fi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Dc=e}};Bt.DEFAULT_UP=new X(0,1,0);var Di=class extends Bt{constructor(){super(),this.isGroup=!0,this.type="Group"}},kp={type:"move"},lr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Di,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Di,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new X,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new X),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Di,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new X,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new X,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let v of e.hand.values()){let g=t.getJointPose(v,i),p=this._getHandJoint(c,v);g!==null&&(p.matrix.fromArray(g.transform.matrix),p.matrix.decompose(p.position,p.quaternion,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=g.radius),p.visible=g!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,x=.005;c.inputState.pinching&&f>d+x?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=d-x&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(kp)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new Di;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}},jf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Kn={h:0,s:0,l:0},gs={h:0,s:0,l:0};function Nc(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var Ze=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=en){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Mt.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=Mt.workingColorSpace){return this.r=e,this.g=t,this.b=i,Mt.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=Mt.workingColorSpace){if(e=Pp(e,1),t=St(t,0,1),i=St(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,a=2*i-r;this.r=Nc(a,r,e+1/3),this.g=Nc(a,r,e),this.b=Nc(a,r,e-1/3)}return Mt.colorSpaceToWorking(this,s),this}setStyle(e,t=en){function i(r){r!==void 0&&parseFloat(r)<1&&nt("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:nt("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);nt("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=en){let i=jf[e.toLowerCase()];return i!==void 0?this.setHex(i,t):nt("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ni(e.r),this.g=Ni(e.g),this.b=Ni(e.b),this}copyLinearToSRGB(e){return this.r=tr(e.r),this.g=tr(e.g),this.b=tr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=en){return Mt.workingToColorSpace(Mn.copy(this),e),Math.round(St(Mn.r*255,0,255))*65536+Math.round(St(Mn.g*255,0,255))*256+Math.round(St(Mn.b*255,0,255))}getHexString(e=en){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Mt.workingColorSpace){Mt.workingToColorSpace(Mn.copy(this),t);let i=Mn.r,s=Mn.g,r=Mn.b,a=Math.max(i,s,r),o=Math.min(i,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case i:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-i)/u+2;break;case r:l=(i-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=Mt.workingColorSpace){return Mt.workingToColorSpace(Mn.copy(this),t),e.r=Mn.r,e.g=Mn.g,e.b=Mn.b,e}getStyle(e=en){Mt.workingToColorSpace(Mn.copy(this),e);let t=Mn.r,i=Mn.g,s=Mn.b;return e!==en?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(Kn),this.setHSL(Kn.h+e,Kn.s+t,Kn.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Kn),e.getHSL(gs),Kn.s===0&&(Kn.h=gs.h),gs.s===0&&(gs.h=Kn.h);let i=Ac(Kn.h,gs.h,t),s=Ac(Kn.s,gs.s,t),r=Ac(Kn.l,gs.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Mn=new Ze;Ze.NAMES=jf;var Yr=class n{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new Ze(e),this.density=t}clone(){return new n(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var Zr=class extends Bt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new gi,this.environmentIntensity=1,this.environmentRotation=new gi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},$n=new X,Ci=new X,Uc=new X,Pi=new X,ks=new X,Gs=new X,ku=new X,Fc=new X,Oc=new X,Bc=new X,zc=new Lt,kc=new Lt,Gc=new Lt,cr=class n{constructor(e=new X,t=new X,i=new X){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),$n.subVectors(e,t),s.cross($n);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){$n.subVectors(s,t),Ci.subVectors(i,t),Uc.subVectors(e,t);let a=$n.dot($n),o=$n.dot(Ci),l=$n.dot(Uc),c=Ci.dot(Ci),h=Ci.dot(Uc),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let f=1/u,d=(c*l-o*h)*f,x=(a*h-o*l)*f;return r.set(1-d-x,x,d)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,Pi)===null?!1:Pi.x>=0&&Pi.y>=0&&Pi.x+Pi.y<=1}static getInterpolation(e,t,i,s,r,a,o,l){return this.getBarycoord(e,t,i,s,Pi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Pi.x),l.addScaledVector(a,Pi.y),l.addScaledVector(o,Pi.z),l)}static getInterpolatedAttribute(e,t,i,s,r,a){return zc.setScalar(0),kc.setScalar(0),Gc.setScalar(0),zc.fromBufferAttribute(e,t),kc.fromBufferAttribute(e,i),Gc.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(zc,r.x),a.addScaledVector(kc,r.y),a.addScaledVector(Gc,r.z),a}static isFrontFacing(e,t,i,s){return $n.subVectors(i,t),Ci.subVectors(e,t),$n.cross(Ci).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return $n.subVectors(this.c,this.b),Ci.subVectors(this.a,this.b),$n.cross(Ci).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,a,o;ks.subVectors(s,i),Gs.subVectors(r,i),Fc.subVectors(e,i);let l=ks.dot(Fc),c=Gs.dot(Fc);if(l<=0&&c<=0)return t.copy(i);Oc.subVectors(e,s);let h=ks.dot(Oc),u=Gs.dot(Oc);if(h>=0&&u<=h)return t.copy(s);let f=l*u-h*c;if(f<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),t.copy(i).addScaledVector(ks,a);Bc.subVectors(e,r);let d=ks.dot(Bc),x=Gs.dot(Bc);if(x>=0&&d<=x)return t.copy(r);let v=d*c-l*x;if(v<=0&&c>=0&&x<=0)return o=c/(c-x),t.copy(i).addScaledVector(Gs,o);let g=h*x-d*u;if(g<=0&&u-h>=0&&d-x>=0)return ku.subVectors(r,s),o=(u-h)/(u-h+(d-x)),t.copy(s).addScaledVector(ku,o);let p=1/(g+v+f);return a=v*p,o=f*p,t.copy(i).addScaledVector(ks,a).addScaledVector(Gs,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},xi=class{constructor(e=new X(1/0,1/0,1/0),t=new X(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(jn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(jn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=jn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,jn):jn.fromBufferAttribute(r,a),jn.applyMatrix4(e.matrixWorld),this.expandByPoint(jn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),$a.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),$a.copy(i.boundingBox)),$a.applyMatrix4(e.matrixWorld),this.union($a)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,jn),jn.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(Lr),ja.subVectors(this.max,Lr),Vs.subVectors(e.a,Lr),Hs.subVectors(e.b,Lr),Ws.subVectors(e.c,Lr),!Vc(Gp,Vs,Hs,Ws,ja)))return!1;$i.subVectors(Hs,Vs),ji.subVectors(Ws,Hs),xs.subVectors(Vs,Ws);let t=[0,-$i.z,$i.y,0,-ji.z,ji.y,0,-xs.z,xs.y,$i.z,0,-$i.x,ji.z,0,-ji.x,xs.z,0,-xs.x,-$i.y,$i.x,0,-ji.y,ji.x,0,-xs.y,xs.x,0];return Vc(t,Vs,Hs,Ws,ja)?(Qa.crossVectors($i,ji),t=[Qa.x,Qa.y,Qa.z],Vc(t,Vs,Hs,Ws,ja)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,jn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(jn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Ii[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Ii[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Ii[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Ii[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Ii[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Ii[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Ii[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Ii[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Ii),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Ii=[new X,new X,new X,new X,new X,new X,new X,new X],jn=new X,$a=new xi,Vs=new X,Hs=new X,Ws=new X,$i=new X,ji=new X,xs=new X,Lr=new X,ja=new X,Qa=new X,_s=new X,Gp=[1,0,0,0,1,0,0,0,1];function Vc(n,e,t,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){_s.fromArray(n,r);let o=s.x*Math.abs(_s.x)+s.y*Math.abs(_s.y)+s.z*Math.abs(_s.z),l=e.dot(_s),c=t.dot(_s),h=i.dot(_s);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var sn=new X,eo=new et,Vp=0,rn=class extends pi{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Vp++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=Rh,this.updateRanges=[],this.gpuType=Bn,this.version=0,this._normalizationScale=e!==void 0?Jl(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)eo.fromBufferAttribute(this,t),eo.applyMatrix3(e),this.setXY(t,eo.x,eo.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)sn.fromBufferAttribute(this,t),sn.applyMatrix3(e),this.setXYZ(t,sn.x,sn.y,sn.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)sn.fromBufferAttribute(this,t),sn.applyMatrix4(e),this.setXYZ(t,sn.x,sn.y,sn.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)sn.fromBufferAttribute(this,t),sn.applyNormalMatrix(e),this.setXYZ(t,sn.x,sn.y,sn.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)sn.fromBufferAttribute(this,t),sn.transformDirection(e),this.setXYZ(t,sn.x,sn.y,sn.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Kf(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):$f(e,this.array)}};var Jr=class extends rn{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var Kr=class extends rn{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var xt=class extends rn{constructor(e,t,i){super(new Float32Array(e),t,i)}},Hp=new xi,Dr=new X,Hc=new X,_i=class{constructor(e=new X,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):Hp.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Dr.subVectors(e,this.center);let t=Dr.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(Dr,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Hc.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Dr.copy(e.center).add(Hc)),this.expandByPoint(Dr.copy(e.center).sub(Hc))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Wp=0,Gn=new Pt,Wc=new Bt,Xs=new X,Nn=new xi,Nr=new xi,ci=new X,to=new X,no=new X,Rt=class n extends pi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Wp++}),this.uuid=Es(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Ep(e)?Kr:Jr)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new rt().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Gn.makeRotationFromQuaternion(e),this.applyMatrix4(Gn),this}rotateX(e){return Gn.makeRotationX(e),this.applyMatrix4(Gn),this}rotateY(e){return Gn.makeRotationY(e),this.applyMatrix4(Gn),this}rotateZ(e){return Gn.makeRotationZ(e),this.applyMatrix4(Gn),this}translate(e,t,i){return Gn.makeTranslation(e,t,i),this.applyMatrix4(Gn),this}scale(e,t,i){return Gn.makeScale(e,t,i),this.applyMatrix4(Gn),this}lookAt(e){return Wc.lookAt(e),Wc.updateMatrix(),this.applyMatrix4(Wc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Xs).negate(),this.translate(Xs.x,Xs.y,Xs.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new xt(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&nt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new xi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){tt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new X(-1/0,-1/0,-1/0),new X(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];Nn.setFromBufferAttribute(r),this.morphTargetsRelative?(to.addVectors(this.boundingBox.min,Nn.min),no.addVectors(this.boundingBox.max,Nn.max),this.boundingBox.expandByPoint(to),this.boundingBox.expandByPoint(no)):(this.boundingBox.expandByPoint(Nn.min),this.boundingBox.expandByPoint(Nn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&tt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new _i);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){tt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new X,1/0);return}if(e){let i=this.boundingSphere.center;if(Nn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Nr.setFromBufferAttribute(o),this.morphTargetsRelative?(to.addVectors(Nn.min,Nr.min),no.addVectors(Nn.max,Nr.max),Nn.expandByPoint(to),Nn.expandByPoint(no)):(Nn.expandByPoint(Nr.min),Nn.expandByPoint(Nr.max))}Nn.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)ci.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(ci));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)ci.fromBufferAttribute(o,c),l&&(Xs.fromBufferAttribute(e,c),ci.add(Xs)),s=Math.max(s,i.distanceToSquared(ci))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&tt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){tt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new rn(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(i.count);for(let _=0;_<i.count;_++)o[_]=new X,l[_]=new X;let h=new X,u=new X,f=new X,d=new et,x=new et,v=new et,g=new X,p=new X;function M(_,P,U){c[_]=c[P]=c[U]=1,h.fromBufferAttribute(i,_),u.fromBufferAttribute(i,P),f.fromBufferAttribute(i,U),d.fromBufferAttribute(r,_),x.fromBufferAttribute(r,P),v.fromBufferAttribute(r,U),u.sub(h),f.sub(h),x.sub(d),v.sub(d);let B=1/(x.x*v.y-v.x*x.y);isFinite(B)&&(g.copy(u).multiplyScalar(v.y).addScaledVector(f,-x.y).multiplyScalar(B),p.copy(f).multiplyScalar(x.x).addScaledVector(u,-v.x).multiplyScalar(B),o[_].add(g),o[P].add(g),o[U].add(g),l[_].add(p),l[P].add(p),l[U].add(p))}let T=this.groups;T.length===0&&(T=[{start:0,count:e.count}]);for(let _=0,P=T.length;_<P;++_){let U=T[_],B=U.start,S=U.count;for(let C=B,F=Math.min(e.count,B+S);C<F;C+=3)M(e.getX(C+0),e.getX(C+1),e.getX(C+2))}let y=new X,w=new X,E=new X,m=new X;function A(_){E.fromBufferAttribute(s,_),m.copy(E);let P=o[_];y.copy(P),y.sub(E.multiplyScalar(E.dot(P))).normalize(),y.lengthSq()===0&&(Math.abs(m.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(m,y).normalize()),w.crossVectors(m,P);let B=w.dot(l[_])<0?-1:1;a.setXYZW(_,y.x,y.y,y.z,B)}for(let _=0,P=i.count;_<P;++_)c[_]&&A(_);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new rn(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let f=0,d=i.count;f<d;f++)i.setXYZ(f,0,0,0);let s=new X,r=new X,a=new X,o=new X,l=new X,c=new X,h=new X,u=new X;if(e)for(let f=0,d=e.count;f<d;f+=3){let x=e.getX(f+0),v=e.getX(f+1),g=e.getX(f+2);s.fromBufferAttribute(t,x),r.fromBufferAttribute(t,v),a.fromBufferAttribute(t,g),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(i,x),l.fromBufferAttribute(i,v),c.fromBufferAttribute(i,g),o.add(h),l.add(h),c.add(h),i.setXYZ(x,o.x,o.y,o.z),i.setXYZ(v,l.x,l.y,l.z),i.setXYZ(g,c.x,c.y,c.z)}else for(let f=0,d=t.count;f<d;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),i.setXYZ(f+0,h.x,h.y,h.z),i.setXYZ(f+1,h.x,h.y,h.z),i.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)ci.fromBufferAttribute(e,t),ci.normalize(),e.setXYZ(t,ci.x,ci.y,ci.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,u=o.normalized,f=new c.constructor(l.length*h),d=0,x=0;for(let v=0,g=l.length;v<g;v++){o.isInterleavedBufferAttribute?d=l[v]*o.data.stride+o.offset:d=l[v]*h;for(let p=0;p<h;p++)f[x++]=c[d++]}return new rn(f,h,u)}if(this.index===null)return nt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,i);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let f=c[h],d=e(f,i);l.push(d)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){let d=c[u];h.push(d.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Xo=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Rh,this.updateRanges=[],this.version=0,this.uuid=Es()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,i){e*=this.stride,i*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[i+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Gu(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let i=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(i,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Gu(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let i={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return i.usage=this.usage,i}};function Gu(n){return n.buffer._uuid===void 0&&(n.buffer._uuid=Es()),n.byteOffset===0&&n.byteLength===n.buffer.byteLength?n.buffer._uuid:n.buffer._uuid+":"+n.byteOffset+":"+n.byteLength}var En=new X,$r=class n{constructor(e,t,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=i,this.normalized=s,this._normalizationScale=e!==void 0?Jl(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,i=this.data.count;t<i;t++)En.fromBufferAttribute(this,t),En.applyMatrix4(e),this.setXYZ(t,En.x,En.y,En.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)En.fromBufferAttribute(this,t),En.applyNormalMatrix(e),this.setXYZ(t,En.x,En.y,En.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)En.fromBufferAttribute(this,t),En.transformDirection(e),this.setXYZ(t,En.x,En.y,En.z);return this}getComponent(e,t){let i=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.data.array[e*this.data.stride+this.offset+t]=i,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=i,this}setXYZ(e,t,i,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){Wr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new rn(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new n(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Wr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Kf(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):$f(e,this.data.array)}},Xc=new X,Xp=new X,qp=new rt,Qn=class{constructor(e=new X(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=Xc.subVectors(i,t).cross(Xp.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){let s=e.delta(Xc),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||qp.getNormalMatrix(e),s=this.coplanarPoint(Xc).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Yp=0,Hn=class extends pi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Yp++}),this.uuid=Es(),this.name="",this.type="Material",this.blending=os,this.side=as,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ch,this.blendDst=hh,this.blendEquation=bs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ze(0,0,0),this.blendAlpha=0,this.depthFunc=nr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=kf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Po,this.stencilZFail=Po,this.stencilZPass=Po,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){nt(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){nt(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Ze().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new Qn().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new et().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new et().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},vi=class extends Hn{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Ze(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},qs,Ur=new X,Ys=new X,Zs=new X,Js=new et,Fr=new et,Qf=new Pt,io=new X,Or=new X,so=new X,Vu=new et,qc=new et,Hu=new et,yi=class extends Bt{constructor(e=new vi){if(super(),this.isSprite=!0,this.type="Sprite",qs===void 0){qs=new Rt;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new Xo(t,5);qs.setIndex([0,1,2,0,2,3]),qs.setAttribute("position",new $r(i,3,0,!1)),qs.setAttribute("uv",new $r(i,2,3,!1))}this.geometry=qs,this.material=e,this.center=new et(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&tt('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Ys.setFromMatrixScale(this.matrixWorld),Qf.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Zs.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Ys.multiplyScalar(-Zs.z);let i=this.material.rotation,s,r;i!==0&&(r=Math.cos(i),s=Math.sin(i));let a=this.center;ro(io.set(-.5,-.5,0),Zs,a,Ys,s,r),ro(Or.set(.5,-.5,0),Zs,a,Ys,s,r),ro(so.set(.5,.5,0),Zs,a,Ys,s,r),Vu.set(0,0),qc.set(1,0),Hu.set(1,1);let o=e.ray.intersectTriangle(io,Or,so,!1,Ur);if(o===null&&(ro(Or.set(-.5,.5,0),Zs,a,Ys,s,r),qc.set(0,1),o=e.ray.intersectTriangle(io,so,Or,!1,Ur),o===null))return;let l=e.ray.origin.distanceTo(Ur);l<e.near||l>e.far||t.push({distance:l,point:Ur.clone(),uv:cr.getInterpolation(Ur,io,Or,so,Vu,qc,Hu,new et),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this.count=e.count,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t.object.count=this.count,t}};function ro(n,e,t,i,s,r){Js.subVectors(n,t).addScalar(.5).multiply(i),s!==void 0?(Fr.x=r*Js.x-s*Js.y,Fr.y=s*Js.x+r*Js.y):Fr.copy(Js),n.copy(e),n.x+=Fr.x,n.y+=Fr.y,n.applyMatrix4(Qf)}var Li=new X,Yc=new X,ao=new X,oo=new X,hr=class{constructor(e=new X,t=new X(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Li)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Li.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Li.copy(this.origin).addScaledVector(this.direction,t),Li.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){Yc.copy(e).add(t).multiplyScalar(.5),ao.copy(t).sub(e).normalize(),oo.copy(this.origin).sub(Yc);let r=e.distanceTo(t)*.5,a=-this.direction.dot(ao),o=oo.dot(this.direction),l=-oo.dot(ao),c=oo.lengthSq(),h=Math.abs(1-a*a),u,f,d,x;if(h>0)if(u=a*l-o,f=a*o-l,x=r*h,u>=0)if(f>=-x)if(f<=x){let v=1/h;u*=v,f*=v,d=u*(u+a*f+2*o)+f*(a*u+f+2*l)+c}else f=r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f<=-x?(u=Math.max(0,-(-a*r+o)),f=u>0?-r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c):f<=x?(u=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+c):(u=Math.max(0,-(a*r+o)),f=u>0?r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c);else f=a>0?-r:r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Yc).addScaledVector(ao,f),d}intersectSphere(e,t){if(e.radius<0)return null;Li.subVectors(e.center,this.origin);let i=Li.dot(this.direction),s=Li.dot(Li)-i*i,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(i=(e.min.x-f.x)*c,s=(e.max.x-f.x)*c):(i=(e.max.x-f.x)*c,s=(e.min.x-f.x)*c),h>=0?(r=(e.min.y-f.y)*h,a=(e.max.y-f.y)*h):(r=(e.max.y-f.y)*h,a=(e.min.y-f.y)*h),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(e.min.z-f.z)*u,l=(e.max.z-f.z)*u):(o=(e.max.z-f.z)*u,l=(e.min.z-f.z)*u),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,Li)!==null}intersectTriangle(e,t,i,s,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=e.x-a.x,f=e.y-a.y,d=e.z-a.z,x=t.x-a.x,v=t.y-a.y,g=t.z-a.z,p=i.x-a.x,M=i.y-a.y,T=i.z-a.z,y=Math.abs(l),w=Math.abs(c),E=Math.abs(h),m,A,_,P,U,B,S,C,F,D,O,V;if(y>=w&&y>=E?(_=l,B=u,F=x,V=p,l>=0?(m=c,A=h,P=f,U=d,S=v,C=g,D=M,O=T):(m=h,A=c,P=d,U=f,S=g,C=v,D=T,O=M)):w>=E?(_=c,B=f,F=v,V=M,c>=0?(m=h,A=l,P=d,U=u,S=g,C=x,D=T,O=p):(m=l,A=h,P=u,U=d,S=x,C=g,D=p,O=T)):(_=h,B=d,F=g,V=T,h>=0?(m=l,A=c,P=u,U=f,S=x,C=v,D=p,O=M):(m=c,A=l,P=f,U=u,S=v,C=x,D=M,O=p)),_===0)return null;let z=m/_,L=A/_,$=1/_,W=P-z*B,j=U-L*B,G=S-z*F,he=C-L*F,Z=D-z*V,ce=O-L*V,ee=Z*he-ce*G,ie=W*ce-j*Z,de=G*j-he*W;if(s){if(ee<0||ie<0||de<0)return null}else if((ee<0||ie<0||de<0)&&(ee>0||ie>0||de>0))return null;let se=ee+ie+de;if(se===0)return null;let me=$*(ee*B+ie*F+de*V);return(se>0?me<0:me>0)?null:this.at(me/se,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Kt=class extends Hn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ze(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new gi,this.combine=cl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Wu=new Pt,vs=new hr,lo=new _i,Xu=new X,co=new X,ho=new X,uo=new X,qu=new X,Yu=new X,Zu=new X,fo=new et,po=new et,mo=new et,Zc=new Lt,go=new Lt,Ju=new X,xo=new X,Cn=class extends Bt{constructor(e=new Rt,t=new Kt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,i){let s=this.geometry,r=s.attributes[e],a=s.morphAttributes[e],o=s.morphTargetsRelative;i.fromBufferAttribute(r,t);let l=this.morphTargetInfluences;if(a&&l){go.setScalar(0);for(let c=0,h=a.length;c<h;c++){let u=l[c];u!==0&&(Zc.fromBufferAttribute(a[c],t),o?go.addScaledVector(Zc,u):go.addScaledVector(Zc.sub(i),u))}i.add(go)}return i}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),lo.copy(i.boundingSphere),lo.applyMatrix4(r),vs.copy(e.ray).recast(e.near),!(lo.containsPoint(vs.origin)===!1&&(vs.intersectSphere(lo,Xu)===null||vs.origin.distanceToSquared(Xu)>(e.far-e.near)**2))&&(Wu.copy(r).invert(),vs.copy(e.ray).applyMatrix4(Wu),!(i.boundingBox!==null&&vs.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,vs)))}_computeIntersections(e,t,i){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let x=0,v=f.length;x<v;x++){let g=f[x],p=a[g.materialIndex],M=Math.max(g.start,d.start),T=Math.min(o.count,Math.min(g.start+g.count,d.start+d.count));for(let y=M,w=T;y<w;y+=3){let E=o.getX(y),m=o.getX(y+1),A=o.getX(y+2);s=_o(this,p,e,i,c,h,u,E,m,A),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let x=Math.max(0,d.start),v=Math.min(o.count,d.start+d.count);for(let g=x,p=v;g<p;g+=3){let M=o.getX(g),T=o.getX(g+1),y=o.getX(g+2);s=_o(this,a,e,i,c,h,u,M,T,y),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let x=0,v=f.length;x<v;x++){let g=f[x],p=a[g.materialIndex],M=Math.max(g.start,d.start),T=Math.min(l.count,Math.min(g.start+g.count,d.start+d.count));for(let y=M,w=T;y<w;y+=3){let E=y,m=y+1,A=y+2;s=_o(this,p,e,i,c,h,u,E,m,A),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let x=Math.max(0,d.start),v=Math.min(l.count,d.start+d.count);for(let g=x,p=v;g<p;g+=3){let M=g,T=g+1,y=g+2;s=_o(this,a,e,i,c,h,u,M,T,y),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}}};function Zp(n,e,t,i,s,r,a,o){let l;if(e.side===xn?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,e.side===as,o),l===null)return null;xo.copy(o),xo.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo(xo);return c<t.near||c>t.far?null:{distance:c,point:xo.clone(),object:n}}function _o(n,e,t,i,s,r,a,o,l,c){n.getVertexAttribute("position",o,co),n.getVertexAttribute("position",l,ho),n.getVertexAttribute("position",c,uo);let h=Zp(n,e,t,i,co,ho,uo,Ju);if(h){let u=new X;cr.getBarycoord(Ju,co,ho,uo,u),s&&(n.getVertexAttribute("uv",o,fo),n.getVertexAttribute("uv",l,po),n.getVertexAttribute("uv",c,mo),h.uv=new et().addScaledVector(fo,u.x).addScaledVector(po,u.y).addScaledVector(mo,u.z)),r&&(n.getVertexAttribute("uv1",o,fo),n.getVertexAttribute("uv1",l,po),n.getVertexAttribute("uv1",c,mo),h.uv1=new et().addScaledVector(fo,u.x).addScaledVector(po,u.y).addScaledVector(mo,u.z)),a&&(n.getVertexAttribute("normal",o,qu),n.getVertexAttribute("normal",l,Yu),n.getVertexAttribute("normal",c,Zu),h.normal=new X().addScaledVector(qu,u.x).addScaledVector(Yu,u.y).addScaledVector(Zu,u.z),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let f={a:o,b:l,c,normal:new X,materialIndex:0};cr.getNormal(co,ho,uo,f.normal),h.face=f,h.barycoord=u}return h}var jr=class extends pn{constructor(e=null,t=1,i=1,s,r,a,o,l,c=Jt,h=Jt,u,f){super(null,a,o,l,c,h,s,r,u,f),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Qr=class extends rn{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Ks=new Pt,Ku=new Pt,vo=[],$u=new xi,Jp=new Pt,Br=new Cn,zr=new _i,Fn=class extends Cn{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Qr(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,Jp)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new xi),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Ks),$u.copy(e.boundingBox).applyMatrix4(Ks),this.boundingBox.union($u)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new _i),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Ks),zr.copy(e.boundingSphere).applyMatrix4(Ks),this.boundingSphere.union(zr)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=e*r+1;for(let o=0;o<i.length;o++)i[o]=s[a+o]}raycast(e,t){let i=this.matrixWorld,s=this.count;if(Br.geometry=this.geometry,Br.material=this.material,Br.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),zr.copy(this.boundingSphere),zr.applyMatrix4(i),e.ray.intersectsSphere(zr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Ks),Ku.multiplyMatrices(i,Ks),Br.matrixWorld=Ku,Br.raycast(e,vo);for(let a=0,o=vo.length;a<o;a++){let l=vo[a];l.instanceId=r,l.object=this,t.push(l)}vo.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Qr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new jr(new Float32Array(s*this.count),s,this.count,pl,Bn));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<i.length;c++)a+=i[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;return r[l]=o,r.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},ys=new _i,Kp=new et(.5,.5),yo=new X,es=class{constructor(e=new Qn,t=new Qn,i=new Qn,s=new Qn,r=new Qn,a=new Qn){this.planes=[e,t,i,s,r,a]}set(e,t,i,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=Vn,i=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],f=r[6],d=r[7],x=r[8],v=r[9],g=r[10],p=r[11],M=r[12],T=r[13],y=r[14],w=r[15];if(s[0].setComponents(c-a,d-h,p-x,w-M).normalize(),s[1].setComponents(c+a,d+h,p+x,w+M).normalize(),s[2].setComponents(c+o,d+u,p+v,w+T).normalize(),s[3].setComponents(c-o,d-u,p-v,w-T).normalize(),i)s[4].setComponents(l,f,g,y).normalize(),s[5].setComponents(c-l,d-f,p-g,w-y).normalize();else if(s[4].setComponents(c-l,d-f,p-g,w-y).normalize(),t===Vn)s[5].setComponents(c+l,d+f,p+g,w+y).normalize();else if(t===sr)s[5].setComponents(l,f,g,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ys.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ys.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ys)}intersectsSprite(e){ys.center.set(0,0,0);let t=Kp.distanceTo(e.center);return ys.radius=.7071067811865476+t,ys.applyMatrix4(e.matrixWorld),this.intersectsSphere(ys)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(yo.x=s.normal.x>0?e.max.x:e.min.x,yo.y=s.normal.y>0?e.max.y:e.min.y,yo.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(yo)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},ju=new Pt,qo=class n{constructor(){this.coordinateSystem=Vn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,i=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];ju.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new es),i[s].setFromProjectionMatrix(ju,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,i=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new es),t[s].copy(i[s]);return this._count=e._count,this}clone(){return new n().copy(this)}};var ts=class extends Hn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ze(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Yo=new X,Zo=new X,Qu=new Pt,kr=new hr,Mo=new _i,Jc=new X,ef=new X,ur=class extends Bt{constructor(e=new Rt,t=new ts){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[0];for(let s=1,r=t.count;s<r;s++)Yo.fromBufferAttribute(t,s-1),Zo.fromBufferAttribute(t,s),i[s]=i[s-1],i[s]+=Yo.distanceTo(Zo);e.setAttribute("lineDistance",new xt(i,1))}else nt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Mo.copy(i.boundingSphere),Mo.applyMatrix4(s),Mo.radius+=r,e.ray.intersectsSphere(Mo)===!1)return;Qu.copy(s).invert(),kr.copy(e.ray).applyMatrix4(Qu);let o=r/s.getMaxScaleOnAxis(),l=o*o,c=this.isLineSegments?2:1,h=i.index,f=i.attributes.position;if(h!==null){let d=Math.max(0,a.start),x=Math.min(h.count,a.start+a.count);for(let v=d,g=x-1;v<g;v+=c){let p=h.getX(v),M=h.getX(v+1),T=So(this,e,kr,l,p,M,v);T&&t.push(T)}if(this.isLineLoop){let v=h.getX(x-1),g=h.getX(d),p=So(this,e,kr,l,v,g,x-1);p&&t.push(p)}}else{let d=Math.max(0,a.start),x=Math.min(f.count,a.start+a.count);for(let v=d,g=x-1;v<g;v+=c){let p=So(this,e,kr,l,v,v+1,v);p&&t.push(p)}if(this.isLineLoop){let v=So(this,e,kr,l,x-1,d,x-1);v&&t.push(v)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function So(n,e,t,i,s,r,a){let o=n.geometry.attributes.position;if(Yo.fromBufferAttribute(o,s),Zo.fromBufferAttribute(o,r),t.distanceSqToSegment(Yo,Zo,Jc,ef)>i)return;Jc.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(Jc);if(!(c<e.near||c>e.far))return{distance:c,point:ef.clone().applyMatrix4(n.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:n}}var tf=new X,nf=new X,ea=class extends ur{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[];for(let s=0,r=t.count;s<r;s+=2)tf.fromBufferAttribute(t,s),nf.fromBufferAttribute(t,s+1),i[s]=s===0?0:i[s-1],i[s+1]=i[s]+tf.distanceTo(nf);e.setAttribute("lineDistance",new xt(i,1))}else nt("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var Mi=class extends Hn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ze(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},sf=new Pt,th=new hr,bo=new _i,wo=new X,Ui=class extends Bt{constructor(e=new Rt,t=new Mi){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),bo.copy(i.boundingSphere),bo.applyMatrix4(s),bo.radius+=r,e.ray.intersectsSphere(bo)===!1)return;sf.copy(s).invert(),th.copy(e.ray).applyMatrix4(sf);let o=r/s.getMaxScaleOnAxis(),l=o*o,c=i.index,u=i.attributes.position;if(c!==null){let f=Math.max(0,a.start),d=Math.min(c.count,a.start+a.count);for(let x=f,v=d;x<v;x++){let g=c.getX(x);wo.fromBufferAttribute(u,g),rf(wo,g,l,s,e,t,this)}}else{let f=Math.max(0,a.start),d=Math.min(u.count,a.start+a.count);for(let x=f,v=d;x<v;x++)wo.fromBufferAttribute(u,x),rf(wo,x,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function rf(n,e,t,i,s,r,a){let o=th.distanceSqToPoint(n);if(o<t){let l=new X;th.closestPointToPoint(n,l),l.applyMatrix4(i);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var ta=class extends pn{constructor(e=[],t=zi,i,s,r,a,o,l,c,h){super(e,t,i,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},bn=class extends pn{constructor(e,t,i,s,r,a,o,l,c){super(e,t,i,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Fi=class extends pn{constructor(e,t,i=ei,s,r,a,o=Jt,l=Jt,c,h=di,u=1){if(h!==di&&h!==bi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:u};super(f,s,r,a,o,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new or(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},na=class extends Fi{constructor(e,t=ei,i=zi,s,r,a=Jt,o=Jt,l,c=di){let h={width:e,height:e,depth:1},u=[h,h,h,h,h,h];super(e,e,t,i,s,r,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},ia=class extends pn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},ns=class n extends Rt{constructor(e=1,t=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],f=0,d=0;x("z","y","x",-1,-1,i,t,e,a,r,0),x("z","y","x",1,-1,i,t,-e,a,r,1),x("x","z","y",1,1,e,i,t,s,a,2),x("x","z","y",1,-1,e,i,-t,s,a,3),x("x","y","z",1,-1,e,t,i,s,r,4),x("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new xt(c,3)),this.setAttribute("normal",new xt(h,3)),this.setAttribute("uv",new xt(u,2));function x(v,g,p,M,T,y,w,E,m,A,_){let P=y/m,U=w/A,B=y/2,S=w/2,C=E/2,F=m+1,D=A+1,O=0,V=0,z=new X;for(let L=0;L<D;L++){let $=L*U-S;for(let W=0;W<F;W++){let j=W*P-B;z[v]=j*M,z[g]=$*T,z[p]=C,c.push(z.x,z.y,z.z),z[v]=0,z[g]=0,z[p]=E>0?1:-1,h.push(z.x,z.y,z.z),u.push(W/m),u.push(1-L/A),O+=1}}for(let L=0;L<A;L++)for(let $=0;$<m;$++){let W=f+$+F*L,j=f+$+F*(L+1),G=f+($+1)+F*(L+1),he=f+($+1)+F*L;l.push(W,j,he),l.push(j,G,he),V+=6}o.addGroup(d,V,_),d+=V,f+=O}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var fr=class n extends Rt{constructor(e=1,t=1,i=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],f=[],d=[],x=0,v=[],g=i/2,p=0;M(),a===!1&&(e>0&&T(!0),t>0&&T(!1)),this.setIndex(h),this.setAttribute("position",new xt(u,3)),this.setAttribute("normal",new xt(f,3)),this.setAttribute("uv",new xt(d,2));function M(){let y=new X,w=new X,E=0,m=(t-e)/i;for(let A=0;A<=r;A++){let _=[],P=A/r,U=P*(t-e)+e;for(let B=0;B<=s;B++){let S=B/s,C=S*l+o,F=Math.sin(C),D=Math.cos(C);w.x=U*F,w.y=-P*i+g,w.z=U*D,u.push(w.x,w.y,w.z),y.set(F,m,D).normalize(),f.push(y.x,y.y,y.z),d.push(S,1-P),_.push(x++)}v.push(_)}for(let A=0;A<s;A++)for(let _=0;_<r;_++){let P=v[_][A],U=v[_+1][A],B=v[_+1][A+1],S=v[_][A+1];(e>0||_!==0)&&(h.push(P,U,S),E+=3),(t>0||_!==r-1)&&(h.push(U,B,S),E+=3)}c.addGroup(p,E,0),p+=E}function T(y){let w=x,E=new et,m=new X,A=0,_=y===!0?e:t,P=y===!0?1:-1;for(let B=1;B<=s;B++)u.push(0,g*P,0),f.push(0,P,0),d.push(.5,.5),x++;let U=x;for(let B=0;B<=s;B++){let C=B/s*l+o,F=Math.cos(C),D=Math.sin(C);m.x=_*D,m.y=g*P,m.z=_*F,u.push(m.x,m.y,m.z),f.push(0,P,0),E.x=F*.5+.5,E.y=D*.5*P+.5,d.push(E.x,E.y),x++}for(let B=0;B<s;B++){let S=w+B,C=U+B;y===!0?h.push(C,C+1,S):h.push(C+1,C,S),A+=3}c.addGroup(p,A,y===!0?1:2),p+=A}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var sa=class n extends Rt{constructor(e=[],t=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:i,detail:s};let r=[],a=[];o(s),c(i),h(),this.setAttribute("position",new xt(r,3)),this.setAttribute("normal",new xt(r.slice(),3)),this.setAttribute("uv",new xt(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(M){let T=new X,y=new X,w=new X;for(let E=0;E<t.length;E+=3)d(t[E+0],T),d(t[E+1],y),d(t[E+2],w),l(T,y,w,M)}function l(M,T,y,w){let E=w+1,m=[];for(let A=0;A<=E;A++){m[A]=[];let _=M.clone().lerp(y,A/E),P=T.clone().lerp(y,A/E),U=E-A;for(let B=0;B<=U;B++)B===0&&A===E?m[A][B]=_:m[A][B]=_.clone().lerp(P,B/U)}for(let A=0;A<E;A++)for(let _=0;_<2*(E-A)-1;_++){let P=Math.floor(_/2);_%2===0?(f(m[A][P+1]),f(m[A+1][P]),f(m[A][P])):(f(m[A][P+1]),f(m[A+1][P+1]),f(m[A+1][P]))}}function c(M){let T=new X;for(let y=0;y<r.length;y+=3)T.x=r[y+0],T.y=r[y+1],T.z=r[y+2],T.normalize().multiplyScalar(M),r[y+0]=T.x,r[y+1]=T.y,r[y+2]=T.z}function h(){let M=new X;for(let T=0;T<r.length;T+=3){M.x=r[T+0],M.y=r[T+1],M.z=r[T+2];let y=g(M)/2/Math.PI+.5,w=p(M)/Math.PI+.5;a.push(y,1-w)}x(),u()}function u(){for(let M=0;M<a.length;M+=6){let T=a[M+0],y=a[M+2],w=a[M+4],E=Math.max(T,y,w),m=Math.min(T,y,w);E>.9&&m<.1&&(T<.2&&(a[M+0]+=1),y<.2&&(a[M+2]+=1),w<.2&&(a[M+4]+=1))}}function f(M){r.push(M.x,M.y,M.z)}function d(M,T){let y=M*3;T.x=e[y+0],T.y=e[y+1],T.z=e[y+2]}function x(){let M=new X,T=new X,y=new X,w=new X,E=new et,m=new et,A=new et;for(let _=0,P=0;_<r.length;_+=9,P+=6){M.set(r[_+0],r[_+1],r[_+2]),T.set(r[_+3],r[_+4],r[_+5]),y.set(r[_+6],r[_+7],r[_+8]),E.set(a[P+0],a[P+1]),m.set(a[P+2],a[P+3]),A.set(a[P+4],a[P+5]),w.copy(M).add(T).add(y).divideScalar(3);let U=g(w);v(E,P+0,M,U),v(m,P+2,T,U),v(A,P+4,y,U)}}function v(M,T,y,w){w<0&&M.x===1&&(a[T]=M.x-1),y.x===0&&y.z===0&&(a[T]=w/2/Math.PI+.5)}function g(M){return Math.atan2(M.z,-M.x)}function p(M){return Math.atan2(-M.y,Math.sqrt(M.x*M.x+M.z*M.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.vertices,e.indices,e.radius,e.detail)}},Oi=class n extends sa{constructor(e=1,t=0){let i=(1+Math.sqrt(5))/2,s=1/i,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-i,0,-s,i,0,s,-i,0,s,i,-s,-i,0,-s,i,0,s,-i,0,s,i,0,-i,0,-s,i,0,-s,-i,0,s,i,0,s],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new n(e.radius,e.detail)}};var ra=class n extends sa{constructor(e=1,t=0){let i=(1+Math.sqrt(5))/2,s=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new n(e.radius,e.detail)}};var tn=class n extends Rt{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(i),l=Math.floor(s),c=o+1,h=l+1,u=e/o,f=t/l,d=[],x=[],v=[],g=[];for(let p=0;p<h;p++){let M=p*f-a;for(let T=0;T<c;T++){let y=T*u-r;x.push(y,-M,0),v.push(0,0,1),g.push(T/o),g.push(1-p/l)}}for(let p=0;p<l;p++)for(let M=0;M<o;M++){let T=M+c*p,y=M+c*(p+1),w=M+1+c*(p+1),E=M+1+c*p;d.push(T,y,E),d.push(y,w,E)}this.setIndex(d),this.setAttribute("position",new xt(x,3)),this.setAttribute("normal",new xt(v,3)),this.setAttribute("uv",new xt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}},aa=class n extends Rt{constructor(e=.5,t=1,i=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:a},i=Math.max(3,i),s=Math.max(1,s);let o=[],l=[],c=[],h=[],u=e,f=(t-e)/s,d=new X,x=new et;for(let v=0;v<=s;v++){for(let g=0;g<=i;g++){let p=r+g/i*a;d.x=u*Math.cos(p),d.y=u*Math.sin(p),l.push(d.x,d.y,d.z),c.push(0,0,1),x.x=(d.x/t+1)/2,x.y=(d.y/t+1)/2,h.push(x.x,x.y)}u+=f}for(let v=0;v<s;v++){let g=v*(i+1);for(let p=0;p<i;p++){let M=p+g,T=M,y=M+i+1,w=M+i+2,E=M+1;o.push(T,y,E),o.push(y,w,E)}}this.setIndex(o),this.setAttribute("position",new xt(l,3)),this.setAttribute("normal",new xt(c,3)),this.setAttribute("uv",new xt(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}};var Bi=class n extends Rt{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new X,f=new X,d=[],x=[],v=[],g=[];for(let p=0;p<=i;p++){let M=[],T=p/i,y=a+T*o,w=e*Math.cos(y),E=Math.sqrt(e*e-w*w),m=0;p===0&&a===0?m=.5/t:p===i&&l===Math.PI&&(m=-.5/t);for(let A=0;A<=t;A++){let _=A/t,P=s+_*r;u.x=-E*Math.cos(P),u.y=w,u.z=E*Math.sin(P),x.push(u.x,u.y,u.z),f.copy(u).normalize(),v.push(f.x,f.y,f.z),g.push(_+m,1-T),M.push(c++)}h.push(M)}for(let p=0;p<i;p++)for(let M=0;M<t;M++){let T=h[p][M+1],y=h[p][M],w=h[p+1][M],E=h[p+1][M+1];(p!==0||a>0)&&d.push(T,y,E),(p!==i-1||l<Math.PI)&&d.push(y,w,E)}this.setIndex(d),this.setAttribute("position",new xt(x,3)),this.setAttribute("normal",new xt(v,3)),this.setAttribute("uv",new xt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var oa=class n extends Rt{constructor(e=1,t=.4,i=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:i,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},i=Math.floor(i),s=Math.floor(s);let l=[],c=[],h=[],u=[],f=new X,d=new X,x=new X;for(let v=0;v<=i;v++){let g=a+v/i*o;for(let p=0;p<=s;p++){let M=p/s*r;d.x=(e+t*Math.cos(g))*Math.cos(M),d.y=(e+t*Math.cos(g))*Math.sin(M),d.z=t*Math.sin(g),c.push(d.x,d.y,d.z),f.x=e*Math.cos(M),f.y=e*Math.sin(M),x.subVectors(d,f).normalize(),h.push(x.x,x.y,x.z),u.push(p/s),u.push(v/i)}}for(let v=1;v<=i;v++)for(let g=1;g<=s;g++){let p=(s+1)*v+g-1,M=(s+1)*(v-1)+g-1,T=(s+1)*(v-1)+g,y=(s+1)*v+g;l.push(p,M,y),l.push(M,T,y)}this.setIndex(l),this.setAttribute("position",new xt(c,3)),this.setAttribute("normal",new xt(h,3)),this.setAttribute("uv",new xt(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};function Rs(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];if(af(s))s.isRenderTargetTexture?(nt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone();else if(Array.isArray(s))if(af(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][i]=r}else e[t][i]=s.slice();else e[t][i]=s}}return e}function wn(n){let e={};for(let t=0;t<n.length;t++){let i=Rs(n[t]);for(let s in i)e[s]=i[s]}return e}function af(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function $p(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function Ph(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Mt.workingColorSpace}var ed={clone:Rs,merge:wn},jp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Qp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Pn=class extends Hn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=jp,this.fragmentShader=Qp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Rs(e.uniforms),this.uniformsGroups=$p(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let i in e.uniforms){let s=e.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=t[s.value]||null;break;case"c":this.uniforms[i].value=new Ze().setHex(s.value);break;case"v2":this.uniforms[i].value=new et().fromArray(s.value);break;case"v3":this.uniforms[i].value=new X().fromArray(s.value);break;case"v4":this.uniforms[i].value=new Lt().fromArray(s.value);break;case"m3":this.uniforms[i].value=new rt().fromArray(s.value);break;case"m4":this.uniforms[i].value=new Pt().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Jo=class extends Pn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Gt=class extends Hn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ze(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ze(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ta,this.normalScale=new et(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new gi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var la=class extends Hn{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Ze(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ze(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ta,this.normalScale=new et(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new gi,this.combine=cl,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Ko=class extends Hn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Bf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},$o=class extends Hn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function $s(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function To(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}var is=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=i+2;;){if(s===void 0){if(e<r)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=t[++i],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=t[--i-1],e>=r)break e}a=i,i=0;break t}break n}for(;i<a;){let o=i+a>>>1;e<t[o]?a=o:i=o+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=i[r+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},jo=class extends is{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:jc,endingEnd:jc}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Qc:r=e,o=2*t-i;break;case eh:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case Qc:a=e,l=2*i-t;break;case eh:a=1,l=i+s[1]-s[0];break;default:a=e-1,l=t}let c=(i-t)*.5,h=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,x=(i-t)/(s-t),v=x*x,g=v*x,p=-f*g+2*f*v-f*x,M=(1+f)*g+(-1.5-2*f)*v+(-.5+f)*x+1,T=(-1-d)*g+(1.5+d)*v+.5*x,y=d*g-d*v;for(let w=0;w!==o;++w)r[w]=p*a[h+w]+M*a[c+w]+T*a[l+w]+y*a[u+w];return r}},Qo=class extends is{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(i-t)/(s-t),u=1-h;for(let f=0;f!==o;++f)r[f]=a[c+f]*u+a[l+f]*h;return r}},el=class extends is{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},tl=class extends is{interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this.inTangents,u=this.outTangents;if(!h||!u){let x=(i-t)/(s-t),v=1-x;for(let g=0;g!==o;++g)r[g]=a[c+g]*v+a[l+g]*x;return r}let f=o*2,d=e-1;for(let x=0;x!==o;++x){let v=a[c+x],g=a[l+x],p=d*f+x*2,M=u[p],T=u[p+1],y=e*f+x*2,w=h[y],E=h[y+1],m=tm(i,t,M,w,s);r[x]=td(m,v,T,E,g)}return r}};function td(n,e,t,i,s){let r=1-n;return r*r*r*e+3*r*r*n*t+3*r*n*n*i+n*n*n*s}function em(n,e,t,i,s){let r=1-n;return 3*r*r*(t-e)+6*r*n*(i-t)+3*n*n*(s-i)}function tm(n,e,t,i,s){let r=(n-e)/(s-e);for(let a=0;a<8;a++){let o=td(r,e,t,i,s)-n;if(Math.abs(o)<1e-10)break;let l=em(r,e,t,i,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var On=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=$s(t,this.TimeBufferType),this.values=$s(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:$s(e.times,Array),values:$s(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s),To(e.settings)&&(i.settings={inTangents:$s(e.settings.inTangents,Array),outTangents:$s(e.settings.outTangents,Array)})}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new el(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Qo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new jo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new tl(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Gr:t=this.InterpolantFactoryMethodDiscrete;break;case ko:t=this.InterpolantFactoryMethodLinear;break;case Co:t=this.InterpolantFactoryMethodSmooth;break;case $c:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return nt("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Gr;case this.InterpolantFactoryMethodLinear:return ko;case this.InterpolantFactoryMethodSmooth:return Co;case this.InterpolantFactoryMethodBezier:return $c}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e;To(this.settings)&&(of(this.settings.inTangents,e),of(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e;To(this.settings)&&(lf(this.settings.inTangents,e),lf(this.settings.outTangents,e))}return this}trim(e,t){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<e;)++r;for(;a!==-1&&i[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(tt("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(tt("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){tt("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){tt("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&Cp(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){tt("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===Co,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],h=e[o+1];if(c!==h&&(o!==1||c!==e[0]))if(s)l=!0;else{let u=o*i,f=u-i,d=u+i;for(let x=0;x!==i;++x){let v=t[u+x];if(v!==t[f+x]||v!==t[d+x]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let u=o*i,f=a*i;for(let d=0;d!==i;++d)t[f+d]=t[u+d]}++a}}if(r>0){e[a]=e[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,To(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function of(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]+=e}function lf(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]*=e}On.prototype.ValueTypeName="";On.prototype.TimeBufferType=Float32Array;On.prototype.ValueBufferType=Float32Array;On.prototype.DefaultInterpolation=ko;var ss=class extends On{constructor(e,t,i){super(e,t,i)}};ss.prototype.ValueTypeName="bool";ss.prototype.ValueBufferType=Array;ss.prototype.DefaultInterpolation=Gr;ss.prototype.InterpolantFactoryMethodLinear=void 0;ss.prototype.InterpolantFactoryMethodSmooth=void 0;var nl=class extends On{constructor(e,t,i,s){super(e,t,i,s)}};nl.prototype.ValueTypeName="color";var il=class extends On{constructor(e,t,i,s){super(e,t,i,s)}};il.prototype.ValueTypeName="number";var sl=class extends is{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-t)/(s-t),c=e*o;for(let h=c+o;c!==h;c+=4)mi.slerpFlat(r,0,a,c-o,a,c,l);return r}},ca=class extends On{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new sl(this.times,this.values,this.getValueSize(),e)}};ca.prototype.ValueTypeName="quaternion";ca.prototype.InterpolantFactoryMethodSmooth=void 0;var rs=class extends On{constructor(e,t,i){super(e,t,i)}};rs.prototype.ValueTypeName="string";rs.prototype.ValueBufferType=Array;rs.prototype.DefaultInterpolation=Gr;rs.prototype.InterpolantFactoryMethodLinear=void 0;rs.prototype.InterpolantFactoryMethodSmooth=void 0;var rl=class extends On{constructor(e,t,i,s){super(e,t,i,s)}};rl.prototype.ValueTypeName="vector";var Io={enabled:!1,files:{},add:function(n,e){this.enabled!==!1&&(cf(n)||(this.files[n]=e))},get:function(n){if(this.enabled!==!1&&!cf(n))return this.files[n]},remove:function(n){delete this.files[n]},clear:function(){this.files={}}};function cf(n){try{let e=n.slice(n.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var al=class{constructor(e,t,i){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let d=c[u],x=c[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return x}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},_r=new al,dr=class{constructor(e){this.manager=e!==void 0?e:_r,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};dr.DEFAULT_MATERIAL_NAME="__DEFAULT";var js=new WeakMap,ol=class extends dr{constructor(e){super(e)}load(e,t,i,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=Io.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let u=js.get(a);u===void 0&&(u=[],js.set(a,u)),u.push({onLoad:t,onError:s})}return a}let o=rr("img");function l(){h(),t&&t(this);let u=js.get(this)||[];for(let f=0;f<u.length;f++){let d=u[f];d.onLoad&&d.onLoad(this)}js.delete(this),r.manager.itemEnd(e)}function c(u){h(),s&&s(u),Io.remove(`image:${e}`);let f=js.get(this)||[];for(let d=0;d<f.length;d++){let x=f[d];x.onError&&x.onError(u)}js.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),Io.add(`image:${e}`,o),r.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}};var ha=class extends dr{constructor(e){super(e)}load(e,t,i,s){let r=new pn,a=new ol(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},i,s),r}},pr=class extends Bt{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ze(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},ua=class extends pr{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Bt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ze(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Kc=new Pt,hf=new X,uf=new X,fa=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new et(512,512),this.mapType=In,this.map=null,this.mapPass=null,this.matrix=new Pt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new es,this._frameExtents=new et(1,1),this._viewportCount=1,this._viewports=[new Lt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;hf.setFromMatrixPosition(e.matrixWorld),t.position.copy(hf),uf.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(uf),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,i,s){Kc.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),i.setFromProjectionMatrix(Kc,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===sr||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Kc)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Ao=new X,Eo=new mi,hi=new X,da=class extends Bt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Pt,this.projectionMatrix=new Pt,this.projectionMatrixInverse=new Pt,this.coordinateSystem=Vn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Ao,Eo,hi),hi.x===1&&hi.y===1&&hi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ao,Eo,hi.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){let s=super.updateWorldMatrix(e,t,i);return this.matrixWorld.decompose(Ao,Eo,hi),hi.x===1&&hi.y===1&&hi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ao,Eo,hi.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},Qi=new X,ff=new et,df=new et,Sn=class extends da{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Go*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Tc*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Go*2*Math.atan(Math.tan(Tc*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){Qi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Qi.x,Qi.y).multiplyScalar(-e/Qi.z),Qi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Qi.x,Qi.y).multiplyScalar(-e/Qi.z)}getViewSize(e,t){return this.getViewBounds(e,ff,df),t.subVectors(df,ff)}setViewOffset(e,t,i,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Tc*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var nh=class extends fa{constructor(){super(new Sn(90,1,.5,500)),this.isPointLightShadow=!0}},pa=class extends pr{constructor(e,t,i=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=s,this.shadow=new nh}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},ma=class extends da{constructor(e=-1,t=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,a=i+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},ih=class extends fa{constructor(){super(new ma(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ga=class extends pr{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Bt.DEFAULT_UP),this.updateMatrix(),this.target=new Bt,this.shadow=new ih}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var Qs=-90,er=1,mr=class extends Bt{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Sn(Qs,er,e,t);s.layers=this.layers,this.add(s);let r=new Sn(Qs,er,e,t);r.layers=this.layers,this.add(r);let a=new Sn(Qs,er,e,t);a.layers=this.layers,this.add(a);let o=new Sn(Qs,er,e,t);o.layers=this.layers,this.add(o);let l=new Sn(Qs,er,e,t);l.layers=this.layers,this.add(l);let c=new Sn(Qs,er,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===Vn)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===sr)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=e.getRenderTarget(),f=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),x=e.xr.enabled;e.xr.enabled=!1;let v=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let g=!1;e.isWebGLRenderer===!0?g=e.state.buffers.depth.getReversed():g=e.reversedDepthBuffer,e.setRenderTarget(i,0,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(i,1,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(i,2,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,3,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,4,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),i.texture.mipmapsAutoUpdate=v,e.setRenderTarget(i,5,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(u,f,d),e.xr.enabled=x,i.texture.needsPMREMUpdate=!0}},ll=class extends Sn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var Ih="\\[\\]\\.:\\/",nm=new RegExp("["+Ih+"]","g"),Lh="[^"+Ih+"]",im="[^"+Ih.replace("\\.","")+"]",sm=/((?:WC+[\/:])*)/.source.replace("WC",Lh),rm=/(WCOD+)?/.source.replace("WCOD",im),am=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Lh),om=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Lh),lm=new RegExp("^"+sm+rm+am+om+"$"),cm=["material","materials","bones","map"],Ro=["__proto__","constructor","prototype"],sh=class{constructor(e,t,i){let s=i||kt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},kt=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(nm,"")}static parseTrackName(e){let t=lm.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);cm.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=i(o.children);if(l)return l}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){nt("PropertyBinding: No target node found for track: "+this.path+".");return}if(Ro.includes(i)||Ro.includes(t.objectIndex)||Ro.includes(s)||Ro.includes(r)){tt("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){tt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){tt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){tt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){tt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){tt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){tt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){tt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=t.nodeName;tt("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){tt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){tt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}if(a[r]===void 0){tt("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",e);return}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};kt.Composite=sh;kt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};kt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};kt.prototype.GetterByBindingType=[kt.prototype._getValue_direct,kt.prototype._getValue_array,kt.prototype._getValue_arrayElement,kt.prototype._getValue_toArray];kt.prototype.SetterByBindingTypeAndVersioning=[[kt.prototype._setValue_direct,kt.prototype._setValue_direct_setNeedsUpdate,kt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[kt.prototype._setValue_array,kt.prototype._setValue_array_setNeedsUpdate,kt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[kt.prototype._setValue_arrayElement,kt.prototype._setValue_arrayElement_setNeedsUpdate,kt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[kt.prototype._setValue_fromArray,kt.prototype._setValue_fromArray_setNeedsUpdate,kt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var B1=new Float32Array(1);var rh=class{static{this.prototype.isMatrix2=!0}constructor(e,t,i,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let i=0;i<4;i++)this.elements[i]=e[i+t];return this}set(e,t,i,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=i,r[3]=s,this}};function Dh(n,e,t,i){let s=hm(i);switch(t){case bh:return n*e;case pl:return n*e/s.components*s.byteLength;case ml:return n*e/s.components*s.byteLength;case hs:return n*e*2/s.components*s.byteLength;case gl:return n*e*2/s.components*s.byteLength;case wh:return n*e*3/s.components*s.byteLength;case ni:return n*e*4/s.components*s.byteLength;case xl:return n*e*4/s.components*s.byteLength;case va:case ya:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Ma:case Sa:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case vl:case Ml:return Math.max(n,16)*Math.max(e,8)/4;case _l:case yl:return Math.max(n,8)*Math.max(e,8)/2;case Sl:case bl:case Tl:case Al:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case wl:case ba:case El:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Rl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Cl:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case Pl:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case Il:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case Ll:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case Dl:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case Nl:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case Ul:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case Fl:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Ol:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case Bl:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case zl:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case kl:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case Gl:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case Vl:case Hl:case Wl:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Xl:case ql:return Math.ceil(n/4)*Math.ceil(e/4)*8;case wa:case Yl:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function hm(n){switch(n){case In:case vh:return{byteLength:1,components:1};case xr:case yh:case ti:return{byteLength:2,components:1};case fl:case dl:return{byteLength:2,components:4};case ei:case ul:case Bn:return{byteLength:4,components:1};case Mh:case Sh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?nt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function bd(){let n=null,e=!1,t=null,i=null;function s(r,a){i=n.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function fm(n){let e=new WeakMap;function t(l,c){let h=l.array,u=l.usage,f=h.byteLength,d=n.createBuffer();n.bindBuffer(c,d),n.bufferData(c,h,u),l.onUploadCallback();let x;if(h instanceof Float32Array)x=n.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)x=n.HALF_FLOAT;else if(h instanceof Uint16Array)x=n.UNSIGNED_SHORT;else if(h instanceof Int16Array)x=n.SHORT;else if(h instanceof Uint32Array)x=n.UNSIGNED_INT;else if(h instanceof Int32Array)x=n.INT;else if(h instanceof Int8Array)x=n.BYTE;else if(h instanceof Uint8Array)x=n.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)x=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:d,type:x,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:f}}function i(l,c,h){let u=c.array,f=c.updateRanges;if(n.bindBuffer(h,l),f.length===0)n.bufferSubData(h,0,u);else{f.sort(s);let d=0;for(let x=1;x<f.length;x++){let v=f[d],g=f[x];g.start<=v.start+v.count+1?v.count=Math.max(v.count,g.start+g.count-v.start):(++d,f[d]=g)}f.length=d+1;for(let x=0,v=f.length;x<v;x++){let g=f[x];n.bufferSubData(h,g.start*u.BYTES_PER_ELEMENT,u,g.start,g.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),e.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=e.get(l);c&&(n.deleteBuffer(c.buffer),e.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let u=e.get(l);(!u||u.version<l.version)&&e.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=e.get(l);if(h===void 0)e.set(l,t(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(h.buffer,l,c),h.version=l.version}}return{get:r,remove:a,update:o}}var dm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,pm=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,mm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,gm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,xm=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,_m=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,vm=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,ym=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Mm=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Sm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,bm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,wm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Tm=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Am=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Em=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Rm=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Cm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Pm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Im=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Lm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Dm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Nm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Um=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Fm=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Om=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Bm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,zm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,km=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Gm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Vm="gl_FragColor = linearToOutputTexel( gl_FragColor );",Hm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Wm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Xm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,qm=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Ym=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Zm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Jm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Km=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,$m=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,jm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Qm=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,e0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,t0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,n0=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,i0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,s0=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,r0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,a0=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,o0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,l0=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,c0=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,h0=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,u0=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,f0=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,d0=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,p0=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,m0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,g0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,x0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,_0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,v0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,y0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,M0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,S0=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,b0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,w0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,T0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,A0=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,E0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,R0=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,C0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,P0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,I0=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,L0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,D0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,N0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,U0=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,F0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,O0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,B0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,z0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,k0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,G0=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,V0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,H0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,W0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,X0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,q0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Y0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Z0=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,J0=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,K0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,$0=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,j0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Q0=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,eg=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,tg=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,ng=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,ig=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,sg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,rg=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,ag=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,og=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,lg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,cg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,hg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,ug=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,fg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,dg=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,pg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,mg=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,gg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,xg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,_g=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,vg=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,yg=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Mg=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Sg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,bg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,wg=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Tg=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Ag=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Eg=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Rg=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Cg=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Pg=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Ig=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Lg=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Dg=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Ng=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ug=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Fg=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Og=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Bg=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,zg=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,kg=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Gg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Vg=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Hg=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Wg=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Xg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,mt={alphahash_fragment:dm,alphahash_pars_fragment:pm,alphamap_fragment:mm,alphamap_pars_fragment:gm,alphatest_fragment:xm,alphatest_pars_fragment:_m,aomap_fragment:vm,aomap_pars_fragment:ym,batching_pars_vertex:Mm,batching_vertex:Sm,begin_vertex:bm,beginnormal_vertex:wm,bsdfs:Tm,iridescence_fragment:Am,bumpmap_pars_fragment:Em,clipping_planes_fragment:Rm,clipping_planes_pars_fragment:Cm,clipping_planes_pars_vertex:Pm,clipping_planes_vertex:Im,color_fragment:Lm,color_pars_fragment:Dm,color_pars_vertex:Nm,color_vertex:Um,common:Fm,defaultnormal_vertex:Om,displacementmap_pars_vertex:Bm,displacementmap_vertex:zm,emissivemap_fragment:km,emissivemap_pars_fragment:Gm,colorspace_fragment:Vm,colorspace_pars_fragment:Hm,envmap_fragment:Wm,envmap_common_pars_fragment:Xm,envmap_pars_fragment:qm,envmap_pars_vertex:Ym,envmap_physical_pars_fragment:s0,envmap_vertex:Zm,fog_vertex:Jm,fog_pars_vertex:Km,fog_fragment:$m,fog_pars_fragment:jm,gradientmap_pars_fragment:Qm,lightmap_pars_fragment:e0,lights_lambert_fragment:t0,lights_lambert_pars_fragment:n0,lights_pars_begin:i0,lights_toon_fragment:r0,lights_toon_pars_fragment:a0,lights_phong_fragment:o0,lights_phong_pars_fragment:l0,lights_physical_fragment:c0,lights_physical_pars_fragment:h0,lights_fragment_begin:u0,lights_fragment_maps:f0,lights_fragment_end:d0,lightprobes_pars_fragment:p0,logdepthbuf_fragment:m0,logdepthbuf_pars_fragment:g0,logdepthbuf_pars_vertex:x0,logdepthbuf_vertex:_0,map_fragment:v0,map_pars_fragment:y0,map_particle_fragment:M0,map_particle_pars_fragment:S0,metalnessmap_fragment:b0,metalnessmap_pars_fragment:w0,morphinstance_vertex:T0,morphcolor_vertex:A0,morphnormal_vertex:E0,morphtarget_pars_vertex:R0,morphtarget_vertex:C0,normal_fragment_begin:P0,normal_fragment_maps:I0,normal_pars_fragment:L0,normal_pars_vertex:D0,normal_vertex:N0,normalmap_pars_fragment:U0,clearcoat_normal_fragment_begin:F0,clearcoat_normal_fragment_maps:O0,clearcoat_pars_fragment:B0,iridescence_pars_fragment:z0,opaque_fragment:k0,packing:G0,premultiplied_alpha_fragment:V0,project_vertex:H0,dithering_fragment:W0,dithering_pars_fragment:X0,roughnessmap_fragment:q0,roughnessmap_pars_fragment:Y0,shadowmap_pars_fragment:Z0,shadowmap_pars_vertex:J0,shadowmap_vertex:K0,shadowmask_pars_fragment:$0,skinbase_vertex:j0,skinning_pars_vertex:Q0,skinning_vertex:eg,skinnormal_vertex:tg,specularmap_fragment:ng,specularmap_pars_fragment:ig,tonemapping_fragment:sg,tonemapping_pars_fragment:rg,transmission_fragment:ag,transmission_pars_fragment:og,uv_pars_fragment:lg,uv_pars_vertex:cg,uv_vertex:hg,worldpos_vertex:ug,background_vert:fg,background_frag:dg,backgroundCube_vert:pg,backgroundCube_frag:mg,cube_vert:gg,cube_frag:xg,depth_vert:_g,depth_frag:vg,distance_vert:yg,distance_frag:Mg,equirect_vert:Sg,equirect_frag:bg,linedashed_vert:wg,linedashed_frag:Tg,meshbasic_vert:Ag,meshbasic_frag:Eg,meshlambert_vert:Rg,meshlambert_frag:Cg,meshmatcap_vert:Pg,meshmatcap_frag:Ig,meshnormal_vert:Lg,meshnormal_frag:Dg,meshphong_vert:Ng,meshphong_frag:Ug,meshphysical_vert:Fg,meshphysical_frag:Og,meshtoon_vert:Bg,meshtoon_frag:zg,points_vert:kg,points_frag:Gg,shadow_vert:Vg,shadow_frag:Hg,sprite_vert:Wg,sprite_frag:Xg},Ra=class extends Un{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new ta(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new ns(5,5,5),r=new Pn({name:"CubemapFromEquirect",uniforms:Rs(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:xn,blending:Ss});r.uniforms.tEquirect.value=t;let a=new Cn(s,r),o=t.minFilter;return t.minFilter===Ts&&(t.minFilter=Rn),new mr(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,s);e.setRenderTarget(r)}},jl=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new mr(1,10,null),this._boxMesh=new Cn(new ns(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let i;return e.mapping===zi||e.mapping===cs?(this._cubemapMaterial===null&&(this._cubemapMaterial=id(this._name)),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=nd(this._name)),i=this._equirectMaterial),i.uniforms.envMap.value=e,this.render(t,0,i),t}render(e,t,i){let s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=e,r.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=id(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=nd(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function Ql(n,e,t){return new Ra(n,{minFilter:Ts,generateMipmaps:e,type:ti,colorSpace:Vr,depthBuffer:t})}function yr(n,e,t){return new Pn({name:n,uniforms:e,vertexShader:mt.cube_vert,fragmentShader:t,side:xn,blending:Ss,depthTest:!1,depthWrite:!1})}function nd(n){return yr(n+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function id(n){return yr(n+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var qg=256,sd=256,Yg=512,Fh=class{constructor(e){this._cubeMapGenerator=new jl(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,i=null){let s=t*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(Zl(6/r),16),qg),o=Math.min(2*a,sd),l=2/o,c=2/a,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);i!==null&&i.width!==a&&(i.dispose(),i=null),i===null&&(i=Ql(a,!1,!1),i.texture.minFilter=Rn);let u=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=Zg());let f=this._blurMaterial.uniforms;return f.envMap.value=u.texture,f.falloff.value=-.5/(h*h),f.level.value=Math.log2(u.width/o),f.sourceSize.value=o,f.radius.value=a>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(i,0,this._blurMaterial),i}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,s=e.mapping===zi||e.mapping===cs?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(Zl(s),sd),Yg);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Ql(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function Zg(){return yr("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var Ne={common:{diffuse:{value:new Ze(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new rt},alphaMap:{value:null},alphaMapTransform:{value:new rt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new rt}},envmap:{envMap:{value:null},envMapRotation:{value:new rt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new rt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new rt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new rt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new rt},normalScale:{value:new et(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new rt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new rt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new rt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new rt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ze(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Ze(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new rt},alphaTest:{value:0},uvTransform:{value:new rt}},sprite:{diffuse:{value:new Ze(16777215)},opacity:{value:1},center:{value:new et(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new rt},alphaMap:{value:null},alphaMapTransform:{value:new rt},alphaTest:{value:0}}},Ti={basic:{uniforms:wn([Ne.common,Ne.specularmap,Ne.envmap,Ne.aomap,Ne.lightmap,Ne.fog]),vertexShader:mt.meshbasic_vert,fragmentShader:mt.meshbasic_frag},lambert:{uniforms:wn([Ne.common,Ne.specularmap,Ne.envmap,Ne.aomap,Ne.lightmap,Ne.emissivemap,Ne.bumpmap,Ne.normalmap,Ne.displacementmap,Ne.fog,Ne.lights,{emissive:{value:new Ze(0)},envMapIntensity:{value:1}}]),vertexShader:mt.meshlambert_vert,fragmentShader:mt.meshlambert_frag},phong:{uniforms:wn([Ne.common,Ne.specularmap,Ne.envmap,Ne.aomap,Ne.lightmap,Ne.emissivemap,Ne.bumpmap,Ne.normalmap,Ne.displacementmap,Ne.fog,Ne.lights,{emissive:{value:new Ze(0)},specular:{value:new Ze(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:mt.meshphong_vert,fragmentShader:mt.meshphong_frag},standard:{uniforms:wn([Ne.common,Ne.envmap,Ne.aomap,Ne.lightmap,Ne.emissivemap,Ne.bumpmap,Ne.normalmap,Ne.displacementmap,Ne.roughnessmap,Ne.metalnessmap,Ne.fog,Ne.lights,{emissive:{value:new Ze(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:mt.meshphysical_vert,fragmentShader:mt.meshphysical_frag},toon:{uniforms:wn([Ne.common,Ne.aomap,Ne.lightmap,Ne.emissivemap,Ne.bumpmap,Ne.normalmap,Ne.displacementmap,Ne.gradientmap,Ne.fog,Ne.lights,{emissive:{value:new Ze(0)}}]),vertexShader:mt.meshtoon_vert,fragmentShader:mt.meshtoon_frag},matcap:{uniforms:wn([Ne.common,Ne.bumpmap,Ne.normalmap,Ne.displacementmap,Ne.fog,{matcap:{value:null}}]),vertexShader:mt.meshmatcap_vert,fragmentShader:mt.meshmatcap_frag},points:{uniforms:wn([Ne.points,Ne.fog]),vertexShader:mt.points_vert,fragmentShader:mt.points_frag},dashed:{uniforms:wn([Ne.common,Ne.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:mt.linedashed_vert,fragmentShader:mt.linedashed_frag},depth:{uniforms:wn([Ne.common,Ne.displacementmap]),vertexShader:mt.depth_vert,fragmentShader:mt.depth_frag},normal:{uniforms:wn([Ne.common,Ne.bumpmap,Ne.normalmap,Ne.displacementmap,{opacity:{value:1}}]),vertexShader:mt.meshnormal_vert,fragmentShader:mt.meshnormal_frag},sprite:{uniforms:wn([Ne.sprite,Ne.fog]),vertexShader:mt.sprite_vert,fragmentShader:mt.sprite_frag},background:{uniforms:{uvTransform:{value:new rt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:mt.background_vert,fragmentShader:mt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new rt}},vertexShader:mt.backgroundCube_vert,fragmentShader:mt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:mt.cube_vert,fragmentShader:mt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:mt.equirect_vert,fragmentShader:mt.equirect_frag},distance:{uniforms:wn([Ne.common,Ne.displacementmap,{referencePosition:{value:new X},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:mt.distance_vert,fragmentShader:mt.distance_frag},shadow:{uniforms:wn([Ne.lights,Ne.fog,{color:{value:new Ze(0)},opacity:{value:1}}]),vertexShader:mt.shadow_vert,fragmentShader:mt.shadow_frag}};Ti.physical={uniforms:wn([Ti.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new rt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new rt},clearcoatNormalScale:{value:new et(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new rt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new rt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new rt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new rt},sheen:{value:0},sheenColor:{value:new Ze(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new rt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new rt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new rt},transmissionSamplerSize:{value:new et},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new rt},attenuationDistance:{value:0},attenuationColor:{value:new Ze(0)},specularColor:{value:new Ze(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new rt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new rt},anisotropyVector:{value:new et},anisotropyMap:{value:null},anisotropyMapTransform:{value:new rt}}]),vertexShader:mt.meshphysical_vert,fragmentShader:mt.meshphysical_frag};var Kl={r:0,b:0,g:0},Jg=new Pt,wd=new rt;wd.set(-1,0,0,0,1,0,0,0,1);function Kg(n,e,t,i,s,r){let a=new Ze(0),o=s===!0?0:1,l,c,h=null,u=0,f=null,d=new WeakMap,x=null;function v(w){let E=w.isScene===!0?w.background:null;if(E&&E.isTexture){let m=E.mapping;(m===zi||m===cs||m===ws||m===_a)&&w.backgroundBlurriness>0&&E.isPMREMTexture===!1?E=g(w):E=e.get(E)}return E}function g(w){let E=w.background,m=d.get(w);m===void 0&&(m={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){m.texture.removeEventListener("dispose",m.onTextureDispose),m.texture=null,m.renderTarget.dispose(),m.renderTarget=null}},d.set(w,m));let A=w.backgroundBlurriness;if(m.texture!==E||m.version!==E.pmremVersion||m.blurriness!==A){let _=E.image;if(!(_&&(E.isCubeTexture===!0?_.length===6&&_.includes(void 0)===!1:_.height>0)))return null;x===null&&(x=new Fh(n)),m.renderTarget=x.fromTexture(E,A,m.renderTarget),m.texture!==E&&(m.texture!==null&&m.texture.removeEventListener("dispose",m.onTextureDispose),E.addEventListener("dispose",m.onTextureDispose),m.texture=E),m.version=E.pmremVersion,m.blurriness=A}return m.renderTarget.texture}function p(w){let E=!1,m=v(w);m===null?T(a,o):m&&m.isColor&&(T(m,1),E=!0);let A=n.xr.getEnvironmentBlendMode();A==="additive"?t.buffers.color.setClear(0,0,0,1,r):A==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(n.autoClear||E)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function M(w,E){let m=v(E);m&&m.isCubeTexture?(c===void 0&&(c=new Cn(new ns(1,1,1),new Pn({name:"BackgroundCubeMaterial",uniforms:Rs(Ti.backgroundCube.uniforms),vertexShader:Ti.backgroundCube.vertexShader,fragmentShader:Ti.backgroundCube.fragmentShader,side:xn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(A,_,P){this.matrixWorld.copyPosition(P.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=m,c.material.uniforms.backgroundBlurriness.value=E.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Jg.makeRotationFromEuler(E.backgroundRotation)).transpose(),m.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(wd),c.material.toneMapped=Mt.getTransfer(m.colorSpace)!==Ct,(h!==m||u!==m.version||f!==n.toneMapping)&&(c.material.needsUpdate=!0,h=m,u=m.version,f=n.toneMapping),c.layers.enableAll(),w.unshift(c,c.geometry,c.material,0,0,null)):m&&m.isTexture&&(l===void 0&&(l=new Cn(new tn(2,2),new Pn({name:"BackgroundMaterial",uniforms:Rs(Ti.background.uniforms),vertexShader:Ti.background.vertexShader,fragmentShader:Ti.background.fragmentShader,side:as,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=m,l.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,l.material.toneMapped=Mt.getTransfer(m.colorSpace)!==Ct,m.matrixAutoUpdate===!0&&m.updateMatrix(),l.material.uniforms.uvTransform.value.copy(m.matrix),(h!==m||u!==m.version||f!==n.toneMapping)&&(l.material.needsUpdate=!0,h=m,u=m.version,f=n.toneMapping),l.layers.enableAll(),w.unshift(l,l.geometry,l.material,0,0,null))}function T(w,E){w.getRGB(Kl,Ph(n)),t.buffers.color.setClear(Kl.r,Kl.g,Kl.b,E,r)}function y(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),d=new WeakMap,x!==null&&(x.dispose(),x=null)}return{getClearColor:function(){return a},setClearColor:function(w,E=1){a.set(w),o=E,T(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(w){o=w,T(a,o)},render:p,addToRenderList:M,dispose:y}}function $g(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=f(null),r=s,a=!1;function o(U,B,S,C,F){let D=!1,O=u(U,C,S,B);r!==O&&(r=O,c(r.object)),D=d(U,C,S,F),D&&x(U,C,S,F),F!==null&&e.update(F,n.ELEMENT_ARRAY_BUFFER),(D||a)&&(a=!1,y(U,B,S,C),F!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(F).buffer))}function l(){return n.createVertexArray()}function c(U){return n.bindVertexArray(U)}function h(U){return n.deleteVertexArray(U)}function u(U,B,S,C){let F=C.wireframe===!0,D=i[B.id];D===void 0&&(D={},i[B.id]=D);let O=U.isInstancedMesh===!0?U.id:0,V=D[O];V===void 0&&(V={},D[O]=V);let z=V[S.id];z===void 0&&(z={},V[S.id]=z);let L=z[F];return L===void 0&&(L=f(l()),z[F]=L),L}function f(U){let B=[],S=[],C=[];for(let F=0;F<t;F++)B[F]=0,S[F]=0,C[F]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:B,enabledAttributes:S,attributeDivisors:C,object:U,attributes:{},index:null}}function d(U,B,S,C){let F=r.attributes,D=B.attributes,O=0,V=S.getAttributes();for(let z in V)if(V[z].location>=0){let $=F[z],W=D[z];if(W===void 0&&(z==="instanceMatrix"&&U.instanceMatrix&&(W=U.instanceMatrix),z==="instanceColor"&&U.instanceColor&&(W=U.instanceColor)),$===void 0||$.attribute!==W||W&&$.data!==W.data)return!0;O++}return r.attributesNum!==O||r.index!==C}function x(U,B,S,C){let F={},D=B.attributes,O=0,V=S.getAttributes();for(let z in V)if(V[z].location>=0){let $=D[z];$===void 0&&(z==="instanceMatrix"&&U.instanceMatrix&&($=U.instanceMatrix),z==="instanceColor"&&U.instanceColor&&($=U.instanceColor));let W={};W.attribute=$,$&&$.data&&(W.data=$.data),F[z]=W,O++}r.attributes=F,r.attributesNum=O,r.index=C}function v(){let U=r.newAttributes;for(let B=0,S=U.length;B<S;B++)U[B]=0}function g(U){p(U,0)}function p(U,B){let S=r.newAttributes,C=r.enabledAttributes,F=r.attributeDivisors;S[U]=1,C[U]===0&&(n.enableVertexAttribArray(U),C[U]=1),F[U]!==B&&(n.vertexAttribDivisor(U,B),F[U]=B)}function M(){let U=r.newAttributes,B=r.enabledAttributes;for(let S=0,C=B.length;S<C;S++)B[S]!==U[S]&&(n.disableVertexAttribArray(S),B[S]=0)}function T(U,B,S,C,F,D,O){O===!0?n.vertexAttribIPointer(U,B,S,F,D):n.vertexAttribPointer(U,B,S,C,F,D)}function y(U,B,S,C){v();let F=C.attributes,D=S.getAttributes(),O=B.defaultAttributeValues;for(let V in D){let z=D[V];if(z.location>=0){let L=F[V];if(L===void 0&&(V==="instanceMatrix"&&U.instanceMatrix&&(L=U.instanceMatrix),V==="instanceColor"&&U.instanceColor&&(L=U.instanceColor)),L!==void 0){let $=L.normalized,W=L.itemSize,j=e.get(L);if(j===void 0)continue;let G=j.buffer,he=j.type,Z=j.bytesPerElement,ce=he===n.INT||he===n.UNSIGNED_INT||L.gpuType===ul;if(L.isInterleavedBufferAttribute){let ee=L.data,ie=ee.isInterleavedBuffer===!0?ee.stride:ee.itemSize,de=L.offset;if(ee.isInstancedInterleavedBuffer||ee.isInstancedBufferAttribute){for(let se=0;se<z.locationSize;se++)p(z.location+se,ee.meshPerAttribute);U.isInstancedMesh!==!0&&C._maxInstanceCount===void 0&&(C._maxInstanceCount=ee.meshPerAttribute*ee.count)}else for(let se=0;se<z.locationSize;se++)g(z.location+se);n.bindBuffer(n.ARRAY_BUFFER,G);for(let se=0;se<z.locationSize;se++)T(z.location+se,W/z.locationSize,he,$,ie*Z,(de+W/z.locationSize*se)*Z,ce)}else{if(L.isInstancedBufferAttribute){for(let ee=0;ee<z.locationSize;ee++)p(z.location+ee,L.meshPerAttribute);U.isInstancedMesh!==!0&&C._maxInstanceCount===void 0&&(C._maxInstanceCount=L.meshPerAttribute*L.count)}else for(let ee=0;ee<z.locationSize;ee++)g(z.location+ee);n.bindBuffer(n.ARRAY_BUFFER,G);for(let ee=0;ee<z.locationSize;ee++)T(z.location+ee,W/z.locationSize,he,$,W*Z,W/z.locationSize*ee*Z,ce)}}else if(O!==void 0){let $=O[V];if($!==void 0)switch($.length){case 2:n.vertexAttrib2fv(z.location,$);break;case 3:n.vertexAttrib3fv(z.location,$);break;case 4:n.vertexAttrib4fv(z.location,$);break;default:n.vertexAttrib1fv(z.location,$)}}}}M()}function w(){_();for(let U in i){let B=i[U];for(let S in B){let C=B[S];for(let F in C){let D=C[F];for(let O in D)h(D[O].object),delete D[O];delete C[F]}}delete i[U]}}function E(U){if(i[U.id]===void 0)return;let B=i[U.id];for(let S in B){let C=B[S];for(let F in C){let D=C[F];for(let O in D)h(D[O].object),delete D[O];delete C[F]}}delete i[U.id]}function m(U){for(let B in i){let S=i[B];for(let C in S){let F=S[C];if(F[U.id]===void 0)continue;let D=F[U.id];for(let O in D)h(D[O].object),delete D[O];delete F[U.id]}}}function A(U){for(let B in i){let S=i[B],C=U.isInstancedMesh===!0?U.id:0,F=S[C];if(F!==void 0){for(let D in F){let O=F[D];for(let V in O)h(O[V].object),delete O[V];delete F[D]}delete S[C],Object.keys(S).length===0&&delete i[B]}}}function _(){P(),a=!0,r!==s&&(r=s,c(r.object))}function P(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:_,resetDefaultState:P,dispose:w,releaseStatesOfGeometry:E,releaseStatesOfObject:A,releaseStatesOfProgram:m,initAttributes:v,enableAttribute:g,disableUnusedAttributes:M}}function jg(n,e,t){let i;function s(l){i=l}function r(l,c){n.drawArrays(i,l,c),t.update(c,i,1)}function a(l,c,h){h!==0&&(n.drawArraysInstanced(i,l,c,h),t.update(c,i,h))}function o(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let f=0;for(let d=0;d<h;d++)f+=c[d];t.update(f,i,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Qg(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let m=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(m.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(m){return!(m!==ni&&i.convert(m)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(m){let A=m===ti&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(m!==In&&m!==Bn&&!A&&i.convert(m)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function l(m){if(m==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";m="mediump"}return m==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(nt("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=t.logarithmicDepthBuffer===!0&&u===!1;t.reversedDepthBuffer===!0&&u===!1&&nt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&u===!0&&nt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=n.getParameter(n.MAX_TEXTURE_SIZE),g=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),p=n.getParameter(n.MAX_VERTEX_ATTRIBS),M=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),T=n.getParameter(n.MAX_VARYING_VECTORS),y=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),w=n.getParameter(n.MAX_SAMPLES),E=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:x,maxTextureSize:v,maxCubemapSize:g,maxAttributes:p,maxVertexUniforms:M,maxVaryings:T,maxFragmentUniforms:y,maxSamples:w,samples:E}}function ex(n){let e=this,t=null,i=0,s=!1,r=!1,a=new Qn,o=new rt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||i!==0||s;return s=f,i=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){t=h(u,f,0)},this.setState=function(u,f,d){let x=u.clippingPlanes,v=u.clipIntersection,g=u.clipShadows,p=n.get(u);if(!s||x===null||x.length===0||r&&!g)r?h(null):c();else{let M=r?0:i,T=M*4,y=p.clippingState||null;l.value=y,y=h(x,f,T,d);for(let w=0;w!==T;++w)y[w]=t[w];p.clippingState=y,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=M}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(u,f,d,x){let v=u!==null?u.length:0,g=null;if(v!==0){if(g=l.value,x!==!0||g===null){let p=d+v*4,M=f.matrixWorldInverse;o.getNormalMatrix(M),(g===null||g.length<p)&&(g=new Float32Array(p));for(let T=0,y=d;T!==v;++T,y+=4)a.copy(u[T]).applyMatrix4(M,o),a.normal.toArray(g,y),g[y+3]=a.constant}l.value=g,l.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,g}}var rd=256,tx=3,nx=20,Td=256,Ad=16,ix=3,sx=new X,rx=new Ze,ec=class n{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new jl(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){let{size:a=256,position:o=sx}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,f=l.autoClearColor,d=l.autoClearDepth,x=l.autoClearStencil,v=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,v===null&&(e.background=l.getClearColor(rx));let g=new mr(i,s,h);return g.position.copy(o),g.update(l,e),l.autoClear=u,l.autoClearColor=f,l.autoClearDepth=d,l.autoClearStencil=x,e.background=v,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(rd,Zl(e))}_fromTexture(e,t){e.mapping===zi||e.mapping===cs?this._setSize(e.image.length===0?rd:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let i=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(i),i}_allocateTarget(){let e=this._cubeSize,t=Ql(e,!1,!1),i=Math.log2(e)-tx;for(let s=0;s<=i;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==t||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=Ql(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=ax(),this._integrationMaterial=ox());let t=this._cubeSize,i=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/Ad);for(let a=0;a<=i;a++){let o=n.lodToRoughness(a,i);if(a>i-ix)r.roughness.value=o,this._cubeMapGenerator.render(e,a,this._integrationMaterial);else{let l=o>0?Math.log2(t)+.5*Math.log2(6/(Td*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._cubeMapGenerator.render(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=lx());let i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,i),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,i)}};function ax(){return yr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Td}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function ox(){return yr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Ad}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function lx(){return yr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${nx}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function cx(n){let e=new WeakMap,t=new WeakMap,i=null;function s(f,d=!1){return f==null?null:d?a(f):r(f)}function r(f){if(f&&f.isTexture){let d=f.mapping;if(d===ws||d===_a)if(e.has(f)){let x=e.get(f).texture;return o(x,f.mapping)}else{let x=f.image;if(x&&x.height>0){let v=new Ra(x.height);return v.fromEquirectangularTexture(n,f),e.set(f,v),f.addEventListener("dispose",c),o(v.texture,f.mapping)}else return null}}return f}function a(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){let d=f.mapping,x=d===ws||d===_a,v=d===zi||d===cs;if(x||v){let g=t.get(f),p=g!==void 0?g.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==p)return i===null&&(i=new ec(n)),g=x?i.fromEquirectangular(f,g):i.fromCubemap(f,g),g.texture.pmremVersion=f.pmremVersion,t.set(f,g),g.texture;if(g!==void 0)return g.texture;{let M=f.image;return x&&M&&M.height>0||v&&M&&l(M)?(i===null&&(i=new ec(n)),g=x?i.fromEquirectangular(f):i.fromCubemap(f),g.texture.pmremVersion=f.pmremVersion,t.set(f,g),f.addEventListener("dispose",h),g.texture):null}}}return f}function o(f,d){return d===ws?f.mapping=zi:d===_a&&(f.mapping=cs),f}function l(f){let d=0,x=6;for(let v=0;v<x;v++)f[v]!==void 0&&d++;return d===x}function c(f){let d=f.target;d.removeEventListener("dispose",c);let x=e.get(d);x!==void 0&&(e.delete(d),x.dispose())}function h(f){let d=f.target;d.removeEventListener("dispose",h);let x=t.get(d);x!==void 0&&(t.delete(d),x.dispose())}function u(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:u}}function hx(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&fi("WebGLRenderer: "+i+" extension not supported."),s}}}function ux(n,e,t,i){let s={},r=new WeakMap,a=new FinalizationRegistry(x=>delete s[x]);function o(x){l(x.target)}function l(x){x.index!==null&&e.remove(x.index);for(let g in x.attributes)e.remove(x.attributes[g]);x.removeEventListener("dispose",o),delete s[x.id],a.unregister(x);let v=r.get(x);v&&(e.remove(v),r.delete(x)),i.releaseStatesOfGeometry(x),x.isInstancedBufferGeometry===!0&&delete x._maxInstanceCount,t.memory.geometries--}function c(x,v){return s[v.id]!==void 0||(v.addEventListener("dispose",o),s[v.id]=new WeakRef(v),a.register(v,v.id,v),t.memory.geometries++),v}function h(x){let v=x.attributes;for(let g in v)e.update(v[g],n.ARRAY_BUFFER)}function u(x){let v=x.index,g=x.attributes.position,p=0;if(g===void 0)return;let M=v!==null?v.count:g.count-1,T=g.count>=65535?Kr:Jr,y=new T(Math.ceil(M/3)*6,1),w=y.array;if(v!==null){let m=v.array;p=v.version;for(let A=0,_=0;A<M;A+=3){let P=m[A+0],U=m[A+1],B=m[A+2];w[_++]=P,w[_++]=U,w[_++]=U,w[_++]=B,w[_++]=B,w[_++]=P}}else{p=g.version;for(let m=0,A=0;m<M;m+=3){let _=m+0,P=m+1,U=m+2;w[A++]=_,w[A++]=P,w[A++]=P,w[A++]=U,w[A++]=U,w[A++]=_}}y.version=p;let E=r.get(x);E&&e.remove(E),r.set(x,y)}function f(x){let v=r.get(x);if(v){let g=x.index;g!==null&&v.version<g.version&&u(x)}else u(x);return r.get(x)}function d(){for(let x in s){let v=s[x].deref();v!==void 0&&l(v)}}return{get:c,update:h,getWireframeAttribute:f,dispose:d}}function fx(n,e,t){let i;function s(u){i=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,f){n.drawElements(i,f,r,u*a),t.update(f,i,1)}function c(u,f,d){d!==0&&(n.drawElementsInstanced(i,f,r,u*a,d),t.update(f,i,d))}function h(u,f,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,f,0,r,u,0,d);let v=0;for(let g=0;g<d;g++)v+=f[g];t.update(v,i,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function dx(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=o*(r/3);break;case n.LINES:t.lines+=o*(r/2);break;case n.LINE_STRIP:t.lines+=o*(r-1);break;case n.LINE_LOOP:t.lines+=o*r;break;case n.POINTS:t.points+=o*r;break;default:tt("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function px(n,e,t){let i=new WeakMap,s=new Lt;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,f=i.get(o);if(f===void 0||f.count!==u){let _=function(){m.dispose(),i.delete(o),o.removeEventListener("dispose",_)};f!==void 0&&f.texture.dispose();let d=o.morphAttributes.position!==void 0,x=o.morphAttributes.normal!==void 0,v=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],p=o.morphAttributes.normal||[],M=o.morphAttributes.color||[],T=0;d===!0&&(T=1),x===!0&&(T=2),v===!0&&(T=3);let y=o.attributes.position.count*T,w=1;y>e.maxTextureSize&&(w=Math.ceil(y/e.maxTextureSize),y=e.maxTextureSize);let E=new Float32Array(y*w*4*u),m=new Xr(E,y,w,u);m.type=Bn,m.needsUpdate=!0;let A=T*4;for(let P=0;P<u;P++){let U=g[P],B=p[P],S=M[P],C=y*w*4*P;for(let F=0;F<U.count;F++){let D=F*A;d===!0&&(s.fromBufferAttribute(U,F),E[C+D+0]=s.x,E[C+D+1]=s.y,E[C+D+2]=s.z,E[C+D+3]=0),x===!0&&(s.fromBufferAttribute(B,F),E[C+D+4]=s.x,E[C+D+5]=s.y,E[C+D+6]=s.z,E[C+D+7]=0),v===!0&&(s.fromBufferAttribute(S,F),E[C+D+8]=s.x,E[C+D+9]=s.y,E[C+D+10]=s.z,E[C+D+11]=S.itemSize===4?s.w:1)}}f={count:u,texture:m,size:new et(y,w)},i.set(o,f),o.addEventListener("dispose",_)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let d=0;for(let v=0;v<c.length;v++)d+=c[v];let x=o.morphTargetsRelative?1:1-d;l.getUniforms().setValue(n,"morphTargetBaseInfluence",x),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",f.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",f.size)}return{update:r}}function mx(n,e,t,i,s){let r=new WeakMap;function a(c){let h=s.render.frame,u=c.geometry,f=e.get(c,u);if(r.get(f)!==h&&(e.update(f),r.set(f,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let d=c.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return f}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:a,dispose:o}}var gx={[uh]:"LINEAR_TONE_MAPPING",[fh]:"REINHARD_TONE_MAPPING",[dh]:"CINEON_TONE_MAPPING",[xa]:"ACES_FILMIC_TONE_MAPPING",[mh]:"AGX_TONE_MAPPING",[gh]:"NEUTRAL_TONE_MAPPING",[ph]:"CUSTOM_TONE_MAPPING"};function xx(n,e,t,i,s,r){let a=new Un(e,t,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new Rt;h.setAttribute("position",new xt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new xt([0,2,0,0,2,0],2));let u=new Jo({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new Cn(h,u),d=new ma(-1,1,1,-1,0,1),x=null,v=null,g=!1,p,M=null,T=[],y=!1,w=performance.now();this.setSize=function(E,m){a.setSize(E,m),o!==null&&o.setSize(E,m),l!==null&&l.setSize(E,m);for(let A=0;A<T.length;A++){let _=T[A];_.setSize&&_.setSize(E,m)}},this.setEffects=function(E){T=E,y=T.length>0&&T[0].isRenderPass===!0;let m=a.width,A=a.height;T.length>0&&o===null&&(o=new Un(m,A,{type:ti,depthBuffer:!1,stencilBuffer:!1}),l=new Un(m,A,{type:ti,depthBuffer:!1,stencilBuffer:!1}));let _=s===!0&&T.some(P=>P.needsDepthTexture===!0);_!==(a.depthTexture!==null)&&(_===!0&&c===null&&(c=new Fi(m,A),r===!0&&(c.format=bi,c.type=As)),a.dispose(),a.depthTexture=_?c:null,a.resolveDepthBuffer=_,a.storeMultisampledDepthBuffer=_);for(let P=0;P<T.length;P++){let U=T[P];U.setSize&&U.setSize(m,A),_&&U.needsDepthTexture===!0&&U.setDepthTexture&&U.setDepthTexture(c)}},this.begin=function(E,m){if(g||E.toneMapping===Si&&T.length===0)return!1;if(M=m,m!==null){let A=m.width,_=m.height;(a.width!==A||a.height!==_)&&this.setSize(A,_)}return y===!1&&E.setRenderTarget(a),p=E.toneMapping,E.toneMapping=Si,!0},this.hasRenderPass=function(){return y},this.end=function(E){E.toneMapping=p,g=!0;let m=performance.now(),A=(m-w)/1e3;w=m;let _=a,P=o;for(let U=0;U<T.length;U++){let B=T[U];B.enabled!==!1&&(B.render(E,P,_,A),B.needsSwap!==!1&&(_=P,P=P===o?l:o))}if(x!==E.outputColorSpace||v!==E.toneMapping){x=E.outputColorSpace,v=E.toneMapping,u.defines={},Mt.getTransfer(x)===Ct&&(u.defines.SRGB_TRANSFER="");let U=gx[v];U&&(u.defines[U]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=_.texture,E.setRenderTarget(M),E.render(f,d),M=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),u.dispose()}}var Ed=new pn,Rd=new Fi(1,1),Cd=new na(1),Pd=new Xr,Id=new Wo,Ld=new ta,ad=[],od=[],ld=new Float32Array(16),cd=new Float32Array(9),hd=new Float32Array(4);function Mr(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=ad[s];if(r===void 0&&(r=new Float32Array(s),ad[s]=r),e!==0){i.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,n[a].toArray(r,o)}return r}function cn(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function hn(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function nc(n,e){let t=od[e];t===void 0&&(t=new Int32Array(e),od[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function _x(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function vx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(cn(t,e))return;n.uniform2fv(this.addr,e),hn(t,e)}}function yx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(cn(t,e))return;n.uniform3fv(this.addr,e),hn(t,e)}}function Mx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(cn(t,e))return;n.uniform4fv(this.addr,e),hn(t,e)}}function Sx(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(cn(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),hn(t,e)}else{if(cn(t,i))return;hd.set(i),n.uniformMatrix2fv(this.addr,!1,hd),hn(t,i)}}function bx(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(cn(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),hn(t,e)}else{if(cn(t,i))return;cd.set(i),n.uniformMatrix3fv(this.addr,!1,cd),hn(t,i)}}function wx(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(cn(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),hn(t,e)}else{if(cn(t,i))return;ld.set(i),n.uniformMatrix4fv(this.addr,!1,ld),hn(t,i)}}function Tx(n,e){let t=this.cache;e=Number(e),t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function Ax(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(cn(t,e))return;n.uniform2iv(this.addr,e),hn(t,e)}}function Ex(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(cn(t,e))return;n.uniform3iv(this.addr,e),hn(t,e)}}function Rx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(cn(t,e))return;n.uniform4iv(this.addr,e),hn(t,e)}}function Cx(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function Px(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(cn(t,e))return;n.uniform2uiv(this.addr,e),hn(t,e)}}function Ix(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(cn(t,e))return;n.uniform3uiv(this.addr,e),hn(t,e)}}function Lx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(cn(t,e))return;n.uniform4uiv(this.addr,e),hn(t,e)}}function ic(n){return n.version===0&&(n.compareFunction=Eh,n.needsUpdate=!0),n}function Dx(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?r=ic(Rd):r=Ed,t.setTexture2D(e||r,s)}function Nx(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||Id,s)}function Ux(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_CUBE_SHADOW?r=ic(Cd):r=Ld,t.setTextureCube(e||r,s)}function Fx(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||Pd,s)}function Ox(n){switch(n){case 5126:return _x;case 35664:return vx;case 35665:return yx;case 35666:return Mx;case 35674:return Sx;case 35675:return bx;case 35676:return wx;case 5124:case 35670:return Tx;case 35667:case 35671:return Ax;case 35668:case 35672:return Ex;case 35669:case 35673:return Rx;case 5125:return Cx;case 36294:return Px;case 36295:return Ix;case 36296:return Lx;case 35678:case 36198:case 36298:case 36306:case 35682:return Dx;case 35679:case 36299:case 36307:return Nx;case 35680:case 36300:case 36308:case 36293:return Ux;case 36289:case 36303:case 36311:case 36292:return Fx}}function Bx(n,e){n.uniform1fv(this.addr,e)}function zx(n,e){let t=Mr(e,this.size,2);n.uniform2fv(this.addr,t)}function kx(n,e){let t=Mr(e,this.size,3);n.uniform3fv(this.addr,t)}function Gx(n,e){let t=Mr(e,this.size,4);n.uniform4fv(this.addr,t)}function Vx(n,e){let t=Mr(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function Hx(n,e){let t=Mr(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function Wx(n,e){let t=Mr(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function Xx(n,e){n.uniform1iv(this.addr,e)}function qx(n,e){n.uniform2iv(this.addr,e)}function Yx(n,e){n.uniform3iv(this.addr,e)}function Zx(n,e){n.uniform4iv(this.addr,e)}function Jx(n,e){n.uniform1uiv(this.addr,e)}function Kx(n,e){n.uniform2uiv(this.addr,e)}function $x(n,e){n.uniform3uiv(this.addr,e)}function jx(n,e){n.uniform4uiv(this.addr,e)}function Qx(n,e,t){let i=this.cache,s=e.length,r=nc(t,s);cn(i,r)||(n.uniform1iv(this.addr,r),hn(i,r));let a;this.type===n.SAMPLER_2D_SHADOW?a=ic(Rd):a=Ed;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function e_(n,e,t){let i=this.cache,s=e.length,r=nc(t,s);cn(i,r)||(n.uniform1iv(this.addr,r),hn(i,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Id,r[a])}function t_(n,e,t){let i=this.cache,s=e.length,r=nc(t,s);cn(i,r)||(n.uniform1iv(this.addr,r),hn(i,r));let a;this.type===n.SAMPLER_CUBE_SHADOW?a=ic(Cd):a=Ld;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function n_(n,e,t){let i=this.cache,s=e.length,r=nc(t,s);cn(i,r)||(n.uniform1iv(this.addr,r),hn(i,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||Pd,r[a])}function i_(n){switch(n){case 5126:return Bx;case 35664:return zx;case 35665:return kx;case 35666:return Gx;case 35674:return Vx;case 35675:return Hx;case 35676:return Wx;case 5124:case 35670:return Xx;case 35667:case 35671:return qx;case 35668:case 35672:return Yx;case 35669:case 35673:return Zx;case 5125:return Jx;case 36294:return Kx;case 36295:return $x;case 36296:return jx;case 35678:case 36198:case 36298:case 36306:case 35682:return Qx;case 35679:case 36299:case 36307:return e_;case 35680:case 36300:case 36308:case 36293:return t_;case 36289:case 36303:case 36311:case 36292:return n_}}var Oh=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=Ox(t.type)}},Bh=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=i_(t.type)}},zh=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],i)}}},Nh=/(\w+)(\])?(\[|\.)?/g;function ud(n,e){n.seq.push(e),n.map[e.id]=e}function s_(n,e,t){let i=n.name,s=i.length;for(Nh.lastIndex=0;;){let r=Nh.exec(i),a=Nh.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){ud(t,c===void 0?new Oh(o,n,e):new Bh(o,n,e));break}else{let u=t.map[o];u===void 0&&(u=new zh(o),ud(t,u)),t=u}}}var vr=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);s_(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&i.push(a)}return i}};function fd(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var r_=37297,a_=0;function o_(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}var dd=new rt;function l_(n){Mt._getMatrix(dd,Mt.workingColorSpace,n);let e=`mat3( ${dd.elements.map(t=>t.toFixed(4))} )`;switch(Mt.getTransfer(n)){case Hr:return[e,"LinearTransferOETF"];case Ct:return[e,"sRGBTransferOETF"];default:return nt("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function pd(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+o_(n.getShaderSource(e),o)}else return r}function c_(n,e){let t=l_(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var h_={[uh]:"Linear",[fh]:"Reinhard",[dh]:"Cineon",[xa]:"ACESFilmic",[mh]:"AgX",[gh]:"Neutral",[ph]:"Custom"};function u_(n,e){let t=h_[e];return t===void 0?(nt("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var $l=new X;function f_(){Mt.getLuminanceCoefficients($l);let n=$l.x.toFixed(4),e=$l.y.toFixed(4),t=$l.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function d_(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ea).join(`
`)}function p_(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function m_(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),a=r.name,o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:n.getAttribLocation(e,a),locationSize:o}}return t}function Ea(n){return n!==""}function md(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function gd(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var g_=/^[ \t]*#include +<([\w\d./]+)>/gm;function kh(n){return n.replace(g_,x_)}function x_(n,e){let t=mt[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return kh(t)}var __=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function xd(n){return n.replace(__,v_)}function v_(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function _d(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var y_={[Ms]:"SHADOWMAP_TYPE_PCF",[gr]:"SHADOWMAP_TYPE_VSM"};function M_(n){return y_[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var S_={[cs]:"ENVMAP_MODE_REFRACTION"};function b_(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":S_[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var w_={[cl]:"ENVMAP_BLENDING_MULTIPLY",[Uf]:"ENVMAP_BLENDING_MIX",[Ff]:"ENVMAP_BLENDING_ADD"};function T_(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":w_[n.combine]||"ENVMAP_BLENDING_NONE"}function A_(n,e,t,i){let s=n.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=M_(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=b_(t),u=T_(t),f=d_(t),d=p_(r),x=s.createProgram(),v,g,p=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(v=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(Ea).join(`
`),v.length>0&&(v+=`
`),g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(Ea).join(`
`),g.length>0&&(g+=`
`)):(v=[_d(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ea).join(`
`),g=[_d(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Si?"#define TONE_MAPPING":"",t.toneMapping!==Si?mt.tonemapping_pars_fragment:"",t.toneMapping!==Si?u_("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",mt.colorspace_pars_fragment,c_("linearToOutputTexel",t.outputColorSpace),f_(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Ea).join(`
`)),a=kh(a),a=md(a,t),a=gd(a,t),o=kh(o),o=md(o,t),o=gd(o,t),a=xd(a),o=xd(o),t.isRawShaderMaterial!==!0&&(p=`#version 300 es
`,v=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,g=["#define varying in",t.glslVersion===Ch?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Ch?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let M=p+v+a,T=p+g+o,y=fd(s,s.VERTEX_SHADER,M),w=fd(s,s.FRAGMENT_SHADER,T);s.attachShader(x,y),s.attachShader(x,w),t.index0AttributeName!==void 0?s.bindAttribLocation(x,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function E(P){if(n.debug.checkShaderErrors){let U=s.getProgramInfoLog(x)||"",B=s.getShaderInfoLog(y)||"",S=s.getShaderInfoLog(w)||"",C=U.trim(),F=B.trim(),D=S.trim(),O=!0,V=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(O=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,x,y,w);else{let z=pd(s,y,"vertex"),L=pd(s,w,"fragment");tt("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+C+`
`+z+`
`+L)}else C!==""?nt("WebGLProgram: Program Info Log:",C):(F===""||D==="")&&(V=!1);V&&(P.diagnostics={runnable:O,programLog:C,vertexShader:{log:F,prefix:v},fragmentShader:{log:D,prefix:g}})}s.deleteShader(y),s.deleteShader(w),m=new vr(s,x),A=m_(s,x)}let m;this.getUniforms=function(){return m===void 0&&E(this),m};let A;this.getAttributes=function(){return A===void 0&&E(this),A};let _=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return _===!1&&(_=s.getProgramParameter(x,r_)),_},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=a_++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=y,this.fragmentShader=w,this}var E_=0,Gh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new Vh(e),t.set(e,i)),i}},Vh=class{constructor(e){this.id=E_++,this.code=e,this.usedTimes=0}};function R_(n){return n===hs||n===ba||n===wa}function C_(n,e,t,i,s,r){let a=new qr,o=new Gh,l=new Set,c=[],h=new Map,u=i.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(m){return l.add(m),m===0?"uv":`uv${m}`}function x(m,A,_,P,U,B){let S=P.fog,C=U.geometry,F=m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial?P.environment:null,D=m.isMeshStandardMaterial||m.isMeshLambertMaterial&&!m.envMap||m.isMeshPhongMaterial&&!m.envMap,O=e.get(m.envMap||F,D),V=f[m.type],z=i.precision;m.precision!==null&&(z=i.getMaxPrecision(m.precision),z!==m.precision&&nt("WebGLProgram.getParameters:",m.precision,"not supported, using",z,"instead."));let L=C.morphAttributes.position||C.morphAttributes.normal||C.morphAttributes.color,$=L!==void 0?L.length:0,W=0;C.morphAttributes.position!==void 0&&(W=1),C.morphAttributes.normal!==void 0&&(W=2),C.morphAttributes.color!==void 0&&(W=3);let j,G,he,Z;if(V){let De=Ti[V];j=De.vertexShader,G=De.fragmentShader}else{j=m.vertexShader,G=m.fragmentShader;let De=o.getVertexShaderStage(m),pt=o.getFragmentShaderStage(m);o.update(m,De,pt),he=De.id,Z=pt.id}let ce=n.getRenderTarget(),ee=n.state.buffers.depth.getReversed(),ie=U.isInstancedMesh===!0,de=U.isBatchedMesh===!0,se=!!m.map,me=!!m.matcap,Ye=!!O,je=Ye&&O.isPMREMTexture===!0,Wt=!!m.aoMap,ht=!!m.lightMap,ft=!!m.bumpMap&&m.wireframe===!1,At=!!m.normalMap,an=!!m.displacementMap,wt=!!m.emissiveMap,ue=!!m.metalnessMap,re=!!m.roughnessMap,ge=m.anisotropy>0,N=m.clearcoat>0,ze=m.diffuseRoughness>0,ot=m.dispersion>0,Qe=m.retroreflectivity>0,be=m.iridescence>0,lt=m.sheen>0,Ve=m.transmission>0,Ke=ge&&!!m.anisotropyMap,I=N&&!!m.clearcoatMap,b=N&&!!m.clearcoatNormalMap,J=N&&!!m.clearcoatRoughnessMap,_e=ze&&!!m.diffuseRoughnessMap,q=be&&!!m.iridescenceMap,pe=be&&!!m.iridescenceThicknessMap,ye=lt&&!!m.sheenColorMap,ne=lt&&!!m.sheenRoughnessMap,ae=!!m.specularMap,Re=!!m.specularColorMap,Be=!!m.specularIntensityMap,k=Ve&&!!m.transmissionMap,oe=Ve&&!!m.thicknessMap,Me=!!m.gradientMap,Te=!!m.alphaMap,Ie=m.alphaTest>0,Le=!!m.alphaHash,it=!!m.extensions,Se=Si;m.toneMapped&&(ce===null||ce.isXRRenderTarget===!0)&&(Se=n.toneMapping);let dt=je?O.isCompressedCubeTexture?O.image[0].mipmaps:O.mipmaps:null,Xe={shaderID:V,shaderType:m.type,shaderName:m.name,vertexShader:j,fragmentShader:G,defines:m.defines,customVertexShaderID:he,customFragmentShaderID:Z,isRawShaderMaterial:m.isRawShaderMaterial===!0,glslVersion:m.glslVersion,precision:z,batching:de,batchingColor:de&&U._colorsTexture!==null,instancing:ie,instancingColor:ie&&U.instanceColor!==null,instancingMorph:ie&&U.morphTexture!==null,outputColorSpace:ce===null?n.outputColorSpace:ce.isXRRenderTarget===!0?ce.texture.colorSpace:Mt.workingColorSpace,alphaToCoverage:!!m.alphaToCoverage,map:se,matcap:me,envMap:Ye,envMapMode:Ye&&O.mapping,envMapPMREM:je,envMapMaxLod:je?dt.length-1:null,envMapSize:je?dt[0].width:null,aoMap:Wt,lightMap:ht,bumpMap:ft,normalMap:At,displacementMap:an,emissiveMap:wt,normalMapObjectSpace:At&&m.normalMapType===zf,normalMapTangentSpace:At&&m.normalMapType===Ta,packedNormalMap:At&&m.normalMapType===Ta&&R_(m.normalMap.format),metalnessMap:ue,roughnessMap:re,anisotropy:ge,anisotropyMap:Ke,clearcoat:N,clearcoatMap:I,clearcoatNormalMap:b,clearcoatRoughnessMap:J,diffuseRoughness:ze,diffuseRoughnessMap:_e,dispersion:ot,retroreflection:Qe,iridescence:be,iridescenceMap:q,iridescenceThicknessMap:pe,sheen:lt,sheenColorMap:ye,sheenRoughnessMap:ne,specularMap:ae,specularColorMap:Re,specularIntensityMap:Be,transmission:Ve,transmissionMap:k,thicknessMap:oe,gradientMap:Me,opaque:m.transparent===!1&&m.blending===os&&m.alphaToCoverage===!1,alphaMap:Te,alphaTest:Ie,alphaHash:Le,combine:m.combine,mapUv:se&&d(m.map.channel),aoMapUv:Wt&&d(m.aoMap.channel),lightMapUv:ht&&d(m.lightMap.channel),bumpMapUv:ft&&d(m.bumpMap.channel),normalMapUv:At&&d(m.normalMap.channel),displacementMapUv:an&&d(m.displacementMap.channel),emissiveMapUv:wt&&d(m.emissiveMap.channel),metalnessMapUv:ue&&d(m.metalnessMap.channel),roughnessMapUv:re&&d(m.roughnessMap.channel),anisotropyMapUv:Ke&&d(m.anisotropyMap.channel),clearcoatMapUv:I&&d(m.clearcoatMap.channel),clearcoatNormalMapUv:b&&d(m.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:J&&d(m.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:_e&&d(m.diffuseRoughnessMap.channel),iridescenceMapUv:q&&d(m.iridescenceMap.channel),iridescenceThicknessMapUv:pe&&d(m.iridescenceThicknessMap.channel),sheenColorMapUv:ye&&d(m.sheenColorMap.channel),sheenRoughnessMapUv:ne&&d(m.sheenRoughnessMap.channel),specularMapUv:ae&&d(m.specularMap.channel),specularColorMapUv:Re&&d(m.specularColorMap.channel),specularIntensityMapUv:Be&&d(m.specularIntensityMap.channel),transmissionMapUv:k&&d(m.transmissionMap.channel),thicknessMapUv:oe&&d(m.thicknessMap.channel),alphaMapUv:Te&&d(m.alphaMap.channel),vertexTangents:!!C.attributes.tangent&&(At||ge),vertexNormals:!!C.attributes.normal,vertexColors:m.vertexColors,vertexAlphas:m.vertexColors===!0&&!!C.attributes.color&&C.attributes.color.itemSize===4,pointsUvs:U.isPoints===!0&&!!C.attributes.uv&&(se||Te),fog:!!S,useFog:m.fog===!0,fogExp2:!!S&&S.isFogExp2,flatShading:m.wireframe===!1&&(m.flatShading===!0||C.attributes.normal===void 0&&At===!1&&(m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshStandardMaterial||m.isMeshPhysicalMaterial)),sizeAttenuation:m.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:ee,skinning:U.isSkinnedMesh===!0,hasPositionAttribute:C.attributes.position!==void 0,morphTargets:C.morphAttributes.position!==void 0,morphNormals:C.morphAttributes.normal!==void 0,morphColors:C.morphAttributes.color!==void 0,morphTargetsCount:$,morphTextureStride:W,numSunLights:A.sun.length,numDirLights:A.directional.length,numPointLights:A.point.length,numSpotLights:A.spot.length,numSpotLightMaps:A.spotLightMap.length,numRectAreaLights:A.rectArea.length,numHemiLights:A.hemi.length,numSunLightShadows:A.sunShadowMap.length,numDirLightShadows:A.directionalShadowMap.length,numPointLightShadows:A.pointShadowMap.length,numSpotLightShadows:A.spotShadowMap.length,numSpotLightShadowsWithMaps:A.numSpotLightShadowsWithMaps,numLightProbeGrids:B.filter(De=>De.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:m.dithering,shadowMapEnabled:n.shadowMap.enabled&&_.length>0,shadowMapType:n.shadowMap.type,toneMapping:Se,decodeVideoTexture:se&&m.map.isVideoTexture===!0&&Mt.getTransfer(m.map.colorSpace)===Ct,decodeVideoTextureEmissive:wt&&m.emissiveMap.isVideoTexture===!0&&Mt.getTransfer(m.emissiveMap.colorSpace)===Ct,premultipliedAlpha:m.premultipliedAlpha,doubleSided:m.side===ln,flipSided:m.side===xn,useDepthPacking:m.depthPacking>=0,depthPacking:m.depthPacking||0,index0AttributeName:m.index0AttributeName,extensionClipCullDistance:it&&m.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(it&&m.extensions.multiDraw===!0||de)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:m.customProgramCacheKey()};return Xe.vertexUv1s=l.has(1),Xe.vertexUv2s=l.has(2),Xe.vertexUv3s=l.has(3),l.clear(),Xe}function v(m){let A=[];if(m.shaderID?A.push(m.shaderID):(A.push(m.customVertexShaderID),A.push(m.customFragmentShaderID)),m.defines!==void 0)for(let _ in m.defines)A.push(_),A.push(m.defines[_]);return m.isRawShaderMaterial===!1&&(g(A,m),p(A,m)),A.push(m.customProgramCacheKey),A.join()}function g(m,A){m.push(A.precision),m.push(A.outputColorSpace),m.push(A.envMapMode),m.push(A.envMapPMREM),m.push(A.envMapMaxLod),m.push(A.envMapSize),m.push(A.mapUv),m.push(A.alphaMapUv),m.push(A.lightMapUv),m.push(A.aoMapUv),m.push(A.bumpMapUv),m.push(A.normalMapUv),m.push(A.displacementMapUv),m.push(A.emissiveMapUv),m.push(A.metalnessMapUv),m.push(A.roughnessMapUv),m.push(A.anisotropyMapUv),m.push(A.clearcoatMapUv),m.push(A.clearcoatNormalMapUv),m.push(A.clearcoatRoughnessMapUv),m.push(A.diffuseRoughnessMapUv),m.push(A.iridescenceMapUv),m.push(A.iridescenceThicknessMapUv),m.push(A.sheenColorMapUv),m.push(A.sheenRoughnessMapUv),m.push(A.specularMapUv),m.push(A.specularColorMapUv),m.push(A.specularIntensityMapUv),m.push(A.transmissionMapUv),m.push(A.thicknessMapUv),m.push(A.combine),m.push(A.fogExp2),m.push(A.sizeAttenuation),m.push(A.morphTargetsCount),m.push(A.numSunLights),m.push(A.numDirLights),m.push(A.numPointLights),m.push(A.numSpotLights),m.push(A.numSpotLightMaps),m.push(A.numHemiLights),m.push(A.numRectAreaLights),m.push(A.numSunLightShadows),m.push(A.numDirLightShadows),m.push(A.numPointLightShadows),m.push(A.numSpotLightShadows),m.push(A.numSpotLightShadowsWithMaps),m.push(A.numLightProbeGrids),m.push(A.shadowMapType),m.push(A.toneMapping),m.push(A.numClippingPlanes),m.push(A.numClipIntersection),m.push(A.depthPacking)}function p(m,A){a.disableAll(),A.instancing&&a.enable(0),A.instancingColor&&a.enable(1),A.instancingMorph&&a.enable(2),A.matcap&&a.enable(3),A.envMap&&a.enable(4),A.normalMapObjectSpace&&a.enable(5),A.normalMapTangentSpace&&a.enable(6),A.clearcoat&&a.enable(7),A.iridescence&&a.enable(8),A.alphaTest&&a.enable(9),A.vertexColors&&a.enable(10),A.vertexAlphas&&a.enable(11),A.vertexUv1s&&a.enable(12),A.vertexUv2s&&a.enable(13),A.vertexUv3s&&a.enable(14),A.vertexTangents&&a.enable(15),A.anisotropy&&a.enable(16),A.alphaHash&&a.enable(17),A.batching&&a.enable(18),A.dispersion&&a.enable(19),A.retroreflection&&a.enable(24),A.diffuseRoughness&&a.enable(25),A.batchingColor&&a.enable(20),A.gradientMap&&a.enable(21),A.packedNormalMap&&a.enable(22),A.vertexNormals&&a.enable(23),m.push(a.mask),a.disableAll(),A.fog&&a.enable(0),A.useFog&&a.enable(1),A.flatShading&&a.enable(2),A.logarithmicDepthBuffer&&a.enable(3),A.reversedDepthBuffer&&a.enable(4),A.skinning&&a.enable(5),A.morphTargets&&a.enable(6),A.morphNormals&&a.enable(7),A.morphColors&&a.enable(8),A.premultipliedAlpha&&a.enable(9),A.shadowMapEnabled&&a.enable(10),A.doubleSided&&a.enable(11),A.flipSided&&a.enable(12),A.useDepthPacking&&a.enable(13),A.dithering&&a.enable(14),A.transmission&&a.enable(15),A.sheen&&a.enable(16),A.opaque&&a.enable(17),A.pointsUvs&&a.enable(18),A.decodeVideoTexture&&a.enable(19),A.decodeVideoTextureEmissive&&a.enable(20),A.alphaToCoverage&&a.enable(21),A.numLightProbeGrids>0&&a.enable(22),A.hasPositionAttribute&&a.enable(23),m.push(a.mask)}function M(m){let A=f[m.type],_;if(A){let P=Ti[A];_=ed.clone(P.uniforms)}else _=m.uniforms;return _}function T(m,A){let _=h.get(A);return _!==void 0?++_.usedTimes:(_=new A_(n,A,m,s),c.push(_),h.set(A,_)),_}function y(m){if(--m.usedTimes===0){let A=c.indexOf(m);c[A]=c[c.length-1],c.pop(),h.delete(m.cacheKey),m.destroy()}}function w(m){o.remove(m)}function E(){o.dispose()}return{getParameters:x,getProgramCacheKey:v,getUniforms:M,acquireProgram:T,releaseProgram:y,releaseShaderCache:w,programs:c,dispose:E}}function P_(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,l){n.get(a)[o]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function I_(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function vd(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function yd(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function a(f){let d=0;return f.isInstancedMesh&&(d+=2),f.isSkinnedMesh&&(d+=1),d}function o(f,d,x,v,g,p){let M=n[e];return M===void 0?(M={id:f.id,object:f,geometry:d,material:x,materialVariant:a(f),groupOrder:v,renderOrder:f.renderOrder,z:g,group:p},n[e]=M):(M.id=f.id,M.object=f,M.geometry=d,M.material=x,M.materialVariant=a(f),M.groupOrder=v,M.renderOrder=f.renderOrder,M.z=g,M.group=p),e++,M}function l(f,d,x,v,g,p,M){M.reversedDepth===!0&&(g=-g);let T=o(f,d,x,v,g,p);x.transmission>0?i.push(T):x.transparent===!0?s.push(T):t.push(T)}function c(f,d,x,v,g,p){let M=o(f,d,x,v,g,p);x.transmission>0?i.unshift(M):x.transparent===!0?s.unshift(M):t.unshift(M)}function h(f,d){t.length>1&&t.sort(f||I_),i.length>1&&i.sort(d||vd),s.length>1&&s.sort(d||vd)}function u(){for(let f=e,d=n.length;f<d;f++){let x=n[f];if(x.id===null)break;x.id=null,x.object=null,x.geometry=null,x.material=null,x.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:l,unshift:c,finish:u,sort:h}}function L_(){let n=new WeakMap;function e(i,s){let r=n.get(i),a;return r===void 0?(a=new yd,n.set(i,[a])):s>=r.length?(a=new yd,r.push(a)):a=r[s],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function D_(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new X,color:new Ze};break;case"SpotLight":t={position:new X,direction:new X,color:new Ze,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new X,color:new Ze,distance:0,decay:0};break;case"HemisphereLight":t={direction:new X,skyColor:new Ze,groundColor:new Ze};break;case"RectAreaLight":t={color:new Ze,position:new X,halfWidth:new X,halfHeight:new X};break}return n[e.id]=t,t}}}function N_(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new et};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new et};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new et,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var U_=0;function F_(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function O_(n){let e=new D_,t=N_(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new X,r=new Pt,a=new Pt;function o(c){let h=0,u=0,f=0,d=0,x=0,v=0,g=0,p=0,M=0,T=0,y=0,w=0,E=0,m=0,A=0,_=0;c.sort(F_);for(let U=0,B=c.length;U<B;U++){let S=c[U],C=S.color,F=S.intensity,D=S.distance,O=null;if(S.shadow&&S.shadow.map&&(S.shadow.map.texture.format===hs?O=S.shadow.map.texture:O=S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)h+=C.r*F,u+=C.g*F,f+=C.b*F;else if(S.isSunLight){let V=e.get(S);if(V.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let z=S.shadow,L=t.get(S);L.shadowIntensity=z.intensity,L.shadowBias=z.bias,L.shadowNormalBias=z.normalBias,L.shadowRadius=z.radius,L.shadowMapSize.copy(z.mapSize).multiply(z.getFrameExtents()),i.sunShadow[x]=L,i.sunShadowMap[x]=O;let $=z.getViewportCount();for(let W=0;W<$;W++)i.sunShadowMatrix[v+W]=z.getMatrix(W),i.sunShadowCascade[v+W]=z._cascadeData[W];v+=$,x++}i.sun[d]=V,d++}else if(S.isDirectionalLight){let V=e.get(S);if(V.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let z=S.shadow,L=t.get(S);L.shadowIntensity=z.intensity,L.shadowBias=z.bias,L.shadowNormalBias=z.normalBias,L.shadowRadius=z.radius,L.shadowMapSize=z.mapSize,i.directionalShadow[g]=L,i.directionalShadowMap[g]=O,i.directionalShadowMatrix[g]=S.shadow.matrix,w++}i.directional[g]=V,g++}else if(S.isSpotLight){let V=e.get(S);V.position.setFromMatrixPosition(S.matrixWorld),V.color.copy(C).multiplyScalar(F),V.distance=D,V.coneCos=Math.cos(S.angle),V.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),V.decay=S.decay,i.spot[M]=V;let z=S.shadow;if(S.map&&(i.spotLightMap[A]=S.map,A++,z.updateMatrices(S),S.castShadow&&_++),i.spotLightMatrix[M]=z.matrix,S.castShadow){let L=t.get(S);L.shadowIntensity=z.intensity,L.shadowBias=z.bias,L.shadowNormalBias=z.normalBias,L.shadowRadius=z.radius,L.shadowMapSize=z.mapSize,i.spotShadow[M]=L,i.spotShadowMap[M]=O,m++}M++}else if(S.isRectAreaLight){let V=e.get(S);V.color.copy(C).multiplyScalar(F),V.halfWidth.set(S.width*.5,0,0),V.halfHeight.set(0,S.height*.5,0),i.rectArea[T]=V,T++}else if(S.isPointLight){let V=e.get(S);if(V.color.copy(S.color).multiplyScalar(S.intensity),V.distance=S.distance,V.decay=S.decay,S.castShadow){let z=S.shadow,L=t.get(S);L.shadowIntensity=z.intensity,L.shadowBias=z.bias,L.shadowNormalBias=z.normalBias,L.shadowRadius=z.radius,L.shadowMapSize=z.mapSize,L.shadowCameraNear=z.camera.near,L.shadowCameraFar=z.camera.far,i.pointShadow[p]=L,i.pointShadowMap[p]=O,i.pointShadowMatrix[p]=S.shadow.matrix,E++}i.point[p]=V,p++}else if(S.isHemisphereLight){let V=e.get(S);V.skyColor.copy(S.color).multiplyScalar(F),V.groundColor.copy(S.groundColor).multiplyScalar(F),i.hemi[y]=V,y++}}T>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Ne.LTC_FLOAT_1,i.rectAreaLTC2=Ne.LTC_FLOAT_2):(i.rectAreaLTC1=Ne.LTC_HALF_1,i.rectAreaLTC2=Ne.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=f;let P=i.hash;(P.sunLength!==d||P.directionalLength!==g||P.pointLength!==p||P.spotLength!==M||P.rectAreaLength!==T||P.hemiLength!==y||P.numSunShadows!==x||P.numDirectionalShadows!==w||P.numPointShadows!==E||P.numSpotShadows!==m||P.numSpotMaps!==A)&&(i.sun.length=d,i.directional.length=g,i.spot.length=M,i.rectArea.length=T,i.point.length=p,i.hemi.length=y,i.sunShadow.length=x,i.sunShadowMap.length=x,i.sunShadowMatrix.length=v,i.sunShadowCascade.length=v,i.directionalShadow.length=w,i.directionalShadowMap.length=w,i.directionalShadowMatrix.length=w,i.pointShadow.length=E,i.pointShadowMap.length=E,i.pointShadowMatrix.length=E,i.spotShadow.length=m,i.spotShadowMap.length=m,i.spotLightMatrix.length=m+A-_,i.spotLightMap.length=A,i.numSpotLightShadowsWithMaps=_,P.sunLength=d,P.directionalLength=g,P.pointLength=p,P.spotLength=M,P.rectAreaLength=T,P.hemiLength=y,P.numSunShadows=x,P.numDirectionalShadows=w,P.numPointShadows=E,P.numSpotShadows=m,P.numSpotMaps=A,i.version=U_++)}function l(c,h){let u=0,f=0,d=0,x=0,v=0,g=0,p=h.matrixWorldInverse;for(let M=0,T=c.length;M<T;M++){let y=c[M];if(y.isSunLight){let w=i.sun[u];w.direction.setFromMatrixPosition(y.matrixWorld),w.direction.transformDirection(p),u++}else if(y.isDirectionalLight){let w=i.directional[f];w.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(p),f++}else if(y.isSpotLight){let w=i.spot[x];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(p),w.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(p),x++}else if(y.isRectAreaLight){let w=i.rectArea[v];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(p),a.identity(),r.copy(y.matrixWorld),r.premultiply(p),a.extractRotation(r),w.halfWidth.set(y.width*.5,0,0),w.halfHeight.set(0,y.height*.5,0),w.halfWidth.applyMatrix4(a),w.halfHeight.applyMatrix4(a),v++}else if(y.isPointLight){let w=i.point[d];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(p),d++}else if(y.isHemisphereLight){let w=i.hemi[g];w.direction.setFromMatrixPosition(y.matrixWorld),w.direction.transformDirection(p),g++}}}return{setup:o,setupView:l,state:i}}function Md(n){let e=new O_(n),t=[],i=[],s=[];function r(u){h.camera=u,t.length=0,i.length=0,s.length=0}function a(u){u.isLightProbeGrid?s.push(u):t.push(u)}function o(u){i.push(u)}function l(){e.setup(t),s.sort((u,f)=>u.priority-f.priority||u.id-f.id)}function c(u){e.setupView(t,u)}let h={lightsArray:t,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function B_(n){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new Md(n),e.set(s,[o])):r>=a.length?(o=new Md(n),a.push(o)):o=a[r],o}function i(){e=new WeakMap}return{get:t,dispose:i}}var z_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,k_=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,G_=[new X(1,0,0),new X(-1,0,0),new X(0,1,0),new X(0,-1,0),new X(0,0,1),new X(0,0,-1)],V_=[new X(0,-1,0),new X(0,-1,0),new X(0,0,1),new X(0,0,-1),new X(0,-1,0),new X(0,-1,0)],Sd=new Pt,Aa=new X,Uh=new X;function H_(n,e,t){let i=new es,s=new et,r=new et,a=new Lt,o=new Ko,l=new $o,c={},h=t.maxTextureSize,u={[as]:xn,[xn]:as,[ln]:ln},f=new Pn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new et},radius:{value:4}},vertexShader:z_,fragmentShader:k_}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let x=new Rt;x.setAttribute("position",new rn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new Cn(x,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ms;let p=this.type;this.render=function(E,m,A){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||E.length===0)return;this.type===gf&&(nt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Ms);let _=n.getRenderTarget(),P=n.getActiveCubeFace(),U=n.getActiveMipmapLevel(),B=n.state;B.setBlending(Ss),B.buffers.depth.getReversed()===!0?B.buffers.color.setClear(0,0,0,0):B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);let S=p!==this.type;S&&m.traverse(function(C){C.material&&(Array.isArray(C.material)?C.material.forEach(F=>F.needsUpdate=!0):C.material.needsUpdate=!0)});for(let C=0,F=E.length;C<F;C++){let D=E[C],O=D.shadow;if(O===void 0){nt("WebGLShadowMap:",D,"has no shadow.");continue}if(O.autoUpdate===!1&&O.needsUpdate===!1)continue;s.copy(O.mapSize);let V=O.getFrameExtents();s.multiply(V),r.copy(O.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/V.x),s.x=r.x*V.x,O.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/V.y),s.y=r.y*V.y,O.mapSize.y=r.y));let z=n.state.buffers.depth.getReversed();if(O.camera._reversedDepth=z,O.map===null||S===!0){if(O.map!==null&&(O.map.depthTexture!==null&&(O.map.depthTexture.dispose(),O.map.depthTexture=null),O.map.dispose()),this.type===gr){if(D.isPointLight){nt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}O.map=new Un(s.x,s.y,{format:hs,type:ti,minFilter:Rn,magFilter:Rn,generateMipmaps:!1}),O.map.texture.name=D.name+".shadowMap",O.map.depthTexture=new Fi(s.x,s.y,Bn),O.map.depthTexture.name=D.name+".shadowMapDepth",O.map.depthTexture.format=di,O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=Jt,O.map.depthTexture.magFilter=Jt}else D.isPointLight?(O.map=new Ra(s.x),O.map.depthTexture=new na(s.x,ei)):(O.map=new Un(s.x,s.y),O.map.depthTexture=new Fi(s.x,s.y,ei)),O.map.depthTexture.name=D.name+".shadowMap",O.map.depthTexture.format=di,this.type===Ms?(O.map.depthTexture.compareFunction=z?Ah:Th,O.map.depthTexture.minFilter=Rn,O.map.depthTexture.magFilter=Rn):(O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=Jt,O.map.depthTexture.magFilter=Jt);O.camera.updateProjectionMatrix()}O.map.isWebGLCubeRenderTarget!==!0&&(O.map.width!==s.x||O.map.height!==s.y)&&O.map.setSize(s.x,s.y);let L=O.map.isWebGLCubeRenderTarget?6:O.getViewportCount();D.isPointLight!==!0&&O.updateMatrices(D,A);let $=(O.camera.layers.mask&4294967294)!==0?O.camera.layers:A.layers;for(let W=0;W<L;W++){let j=O.getCamera(W);if(D.isPointLight){let G=O.camera,he=O.matrix,Z=D.distance||G.far;Z!==G.far&&(G.far=Z,G.updateProjectionMatrix()),Aa.setFromMatrixPosition(D.matrixWorld),G.position.copy(Aa),Uh.copy(G.position),Uh.add(G_[W]),G.up.copy(V_[W]),G.lookAt(Uh),G.updateMatrixWorld(),he.makeTranslation(-Aa.x,-Aa.y,-Aa.z),Sd.multiplyMatrices(G.projectionMatrix,G.matrixWorldInverse),O._frustum.setFromProjectionMatrix(Sd,G.coordinateSystem,G.reversedDepth)}if(O.map.isWebGLCubeRenderTarget)n.setRenderTarget(O.map,W),n.clear();else{W===0&&(n.setRenderTarget(O.map),n.clear());let G=O.getViewport(W);a.set(r.x*G.x,r.y*G.y,r.x*G.z,r.y*G.w),B.viewport(a)}i=O.getFrustum(W),y(m,A,j,D,$,this.type)}O.isPointLightShadow!==!0&&this.type===gr&&M(O,A),O.needsUpdate=!1}p=this.type,g.needsUpdate=!1,n.setRenderTarget(_,P,U)};function M(E,m){let A=e.update(v);f.defines.VSM_SAMPLES!==E.blurSamples&&(f.defines.VSM_SAMPLES=E.blurSamples,d.defines.VSM_SAMPLES=E.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),E.mapPass===null?E.mapPass=new Un(s.x,s.y,{format:hs,type:ti}):(E.mapPass.width!==E.map.width||E.mapPass.height!==E.map.height)&&E.mapPass.setSize(E.map.width,E.map.height),f.uniforms.shadow_pass.value=E.map.depthTexture,f.uniforms.resolution.value.set(E.map.width,E.map.height),f.uniforms.radius.value=E.radius,n.setRenderTarget(E.mapPass),n.clear(),n.renderBufferDirect(m,null,A,f,v,null),d.uniforms.shadow_pass.value=E.mapPass.texture,d.uniforms.resolution.value.set(E.map.width,E.map.height),d.uniforms.radius.value=E.radius,n.setRenderTarget(E.map),n.clear(),n.renderBufferDirect(m,null,A,d,v,null)}function T(E,m,A,_){let P=null,U=A.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(U!==void 0)P=U;else if(P=A.isPointLight===!0?l:o,n.localClippingEnabled&&m.clipShadows===!0&&Array.isArray(m.clippingPlanes)&&m.clippingPlanes.length!==0||m.displacementMap&&m.displacementScale!==0||m.alphaMap&&m.alphaTest>0||m.map&&m.alphaTest>0||m.alphaToCoverage===!0){let B=P.uuid,S=m.uuid,C=c[B];C===void 0&&(C={},c[B]=C);let F=C[S];F===void 0&&(F=P.clone(),C[S]=F,m.addEventListener("dispose",w)),P=F}if(P.visible=m.visible,P.wireframe=m.wireframe,_===gr?P.side=m.shadowSide!==null?m.shadowSide:m.side:P.side=m.shadowSide!==null?m.shadowSide:u[m.side],P.alphaMap=m.alphaMap,P.alphaTest=m.alphaToCoverage===!0?.5:m.alphaTest,P.map=m.map,P.clipShadows=m.clipShadows,P.clippingPlanes=m.clippingPlanes,P.clipIntersection=m.clipIntersection,P.displacementMap=m.displacementMap,P.displacementScale=m.displacementScale,P.displacementBias=m.displacementBias,P.wireframeLinewidth=m.wireframeLinewidth,P.linewidth=m.linewidth,A.isPointLight===!0&&P.isMeshDistanceMaterial===!0){let B=n.properties.get(P);B.light=A}return P}function y(E,m,A,_,P,U){if(E.visible===!1)return;if(E.layers.test(P)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&U===gr)&&(!E.frustumCulled||E.intersectsFrustum(i))){E.modelViewMatrix.multiplyMatrices(A.matrixWorldInverse,E.matrixWorld);let C=e.update(E),F=E.material;if(Array.isArray(F)){let D=C.groups;for(let O=0,V=D.length;O<V;O++){let z=D[O],L=F[z.materialIndex];if(L&&L.visible){let $=T(E,L,_,U);E.onBeforeShadow(n,E,m,A,C,$,z),n.renderBufferDirect(A,null,C,$,E,z),E.onAfterShadow(n,E,m,A,C,$,z)}}}else if(F.visible){let D=T(E,F,_,U);E.onBeforeShadow(n,E,m,A,C,D,null),n.renderBufferDirect(A,null,C,D,E,null),E.onAfterShadow(n,E,m,A,C,D,null)}}let S=E.children;for(let C=0,F=S.length;C<F;C++)y(S[C],m,A,_,P,U)}function w(E){E.target.removeEventListener("dispose",w);for(let A in c){let _=c[A],P=E.target.uuid;P in _&&(_[P].dispose(),delete _[P])}}}function W_(n,e){function t(){let k=!1,oe=new Lt,Me=null,Te=new Lt(0,0,0,0);return{setMask:function(Ie){Me!==Ie&&!k&&(n.colorMask(Ie,Ie,Ie,Ie),Me=Ie)},setLocked:function(Ie){k=Ie},setClear:function(Ie,Le,it,Se,dt){dt===!0&&(Ie*=Se,Le*=Se,it*=Se),oe.set(Ie,Le,it,Se),Te.equals(oe)===!1&&(n.clearColor(Ie,Le,it,Se),Te.copy(oe))},reset:function(){k=!1,Me=null,Te.set(-1,0,0,0)}}}function i(){let k=!1,oe=!1,Me=null,Te=null,Ie=null;return{setReversed:function(Le){if(oe!==Le){let it=e.get("EXT_clip_control");Le?it.clipControlEXT(it.LOWER_LEFT_EXT,it.ZERO_TO_ONE_EXT):it.clipControlEXT(it.LOWER_LEFT_EXT,it.NEGATIVE_ONE_TO_ONE_EXT),oe=Le;let Se=Ie;Ie=null,this.setClear(Se)}},getReversed:function(){return oe},setTest:function(Le){Le?ee(n.DEPTH_TEST):ie(n.DEPTH_TEST)},setMask:function(Le){Me!==Le&&!k&&(n.depthMask(Le),Me=Le)},setFunc:function(Le){if(oe&&(Le=Jf[Le]),Te!==Le){switch(Le){case Lo:n.depthFunc(n.NEVER);break;case Do:n.depthFunc(n.ALWAYS);break;case No:n.depthFunc(n.LESS);break;case nr:n.depthFunc(n.LEQUAL);break;case Uo:n.depthFunc(n.EQUAL);break;case Fo:n.depthFunc(n.GEQUAL);break;case Oo:n.depthFunc(n.GREATER);break;case Bo:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}Te=Le}},setLocked:function(Le){k=Le},setClear:function(Le){Ie!==Le&&(Ie=Le,oe&&(Le=1-Le),n.clearDepth(Le))},reset:function(){k=!1,Me=null,Te=null,Ie=null,oe=!1}}}function s(){let k=!1,oe=null,Me=null,Te=null,Ie=null,Le=null,it=null,Se=null,dt=null;return{setTest:function(Xe){k||(Xe?ee(n.STENCIL_TEST):ie(n.STENCIL_TEST))},setMask:function(Xe){oe!==Xe&&!k&&(n.stencilMask(Xe),oe=Xe)},setFunc:function(Xe,De,pt){(Me!==Xe||Te!==De||Ie!==pt)&&(n.stencilFunc(Xe,De,pt),Me=Xe,Te=De,Ie=pt)},setOp:function(Xe,De,pt){(Le!==Xe||it!==De||Se!==pt)&&(n.stencilOp(Xe,De,pt),Le=Xe,it=De,Se=pt)},setLocked:function(Xe){k=Xe},setClear:function(Xe){dt!==Xe&&(n.clearStencil(Xe),dt=Xe)},reset:function(){k=!1,oe=null,Me=null,Te=null,Ie=null,Le=null,it=null,Se=null,dt=null}}}let r=new t,a=new i,o=new s,l={},c=new WeakMap,h={},u={},f={},d=new WeakMap,x=[],v=null,g=!1,p=null,M=null,T=null,y=null,w=null,E=null,m=null,A=new Ze(0,0,0),_=0,P=!1,U=null,B=null,S=null,C=null,F=null,D=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),O=!1,V=0,z=n.getParameter(n.VERSION);z.indexOf("WebGL")!==-1?(V=parseFloat(/^WebGL (\d)/.exec(z)[1]),O=V>=1):z.indexOf("OpenGL ES")!==-1&&(V=parseFloat(/^OpenGL ES (\d)/.exec(z)[1]),O=V>=2);let L=null,$={},W=n.getParameter(n.SCISSOR_BOX),j=n.getParameter(n.VIEWPORT),G=new Lt().fromArray(W),he=new Lt().fromArray(j);function Z(k,oe,Me,Te){let Ie=new Uint8Array(4),Le=n.createTexture();n.bindTexture(k,Le),n.texParameteri(k,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(k,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let it=0;it<Me;it++)k===n.TEXTURE_3D||k===n.TEXTURE_2D_ARRAY?n.texImage3D(oe,0,n.RGBA,1,1,Te,0,n.RGBA,n.UNSIGNED_BYTE,Ie):n.texImage2D(oe+it,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,Ie);return Le}let ce={};ce[n.TEXTURE_2D]=Z(n.TEXTURE_2D,n.TEXTURE_2D,1),ce[n.TEXTURE_CUBE_MAP]=Z(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),ce[n.TEXTURE_2D_ARRAY]=Z(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),ce[n.TEXTURE_3D]=Z(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ee(n.DEPTH_TEST),a.setFunc(nr),At(!1),an(ah),ee(n.CULL_FACE),ht(Ss);function ee(k){h[k]!==!0&&(n.enable(k),h[k]=!0)}function ie(k){h[k]!==!1&&(n.disable(k),h[k]=!1)}function de(k,oe){return k===n.FRAMEBUFFER?f[n.DRAW_FRAMEBUFFER]===oe&&f[n.READ_FRAMEBUFFER]===oe?!1:(n.bindFramebuffer(n.FRAMEBUFFER,oe),f[n.DRAW_FRAMEBUFFER]=oe,f[n.READ_FRAMEBUFFER]=oe,!0):f[k]===oe?!1:(n.bindFramebuffer(k,oe),f[k]=oe,!0)}function se(k){return k===n.FRAMEBUFFER&&(k=n.DRAW_FRAMEBUFFER),f[k]||null}function me(k,oe){let Me=x,Te=!1;if(k){Me=d.get(oe),Me===void 0&&(Me=[],d.set(oe,Me));let Ie=k.textures;if(Me.length!==Ie.length||Me[0]!==n.COLOR_ATTACHMENT0){for(let Le=0,it=Ie.length;Le<it;Le++)Me[Le]=n.COLOR_ATTACHMENT0+Le;Me.length=Ie.length,Te=!0}}else Me[0]!==n.BACK&&(Me[0]=n.BACK,Te=!0);Te&&n.drawBuffers(Me)}function Ye(k){return v!==k?(n.useProgram(k),v=k,!0):!1}let je={[bs]:n.FUNC_ADD,[_f]:n.FUNC_SUBTRACT,[vf]:n.FUNC_REVERSE_SUBTRACT};je[yf]=n.MIN,je[Mf]=n.MAX;let Wt={[Sf]:n.ZERO,[bf]:n.ONE,[wf]:n.SRC_COLOR,[ch]:n.SRC_ALPHA,[Pf]:n.SRC_ALPHA_SATURATE,[Rf]:n.DST_COLOR,[Af]:n.DST_ALPHA,[Tf]:n.ONE_MINUS_SRC_COLOR,[hh]:n.ONE_MINUS_SRC_ALPHA,[Cf]:n.ONE_MINUS_DST_COLOR,[Ef]:n.ONE_MINUS_DST_ALPHA,[If]:n.CONSTANT_COLOR,[Lf]:n.ONE_MINUS_CONSTANT_COLOR,[Df]:n.CONSTANT_ALPHA,[Nf]:n.ONE_MINUS_CONSTANT_ALPHA};function ht(k,oe,Me,Te,Ie,Le,it,Se,dt,Xe){if(k===Ss){g===!0&&(ie(n.BLEND),g=!1);return}if(g===!1&&(ee(n.BLEND),g=!0),k!==xf){if(k!==p||Xe!==P){if((M!==bs||w!==bs)&&(n.blendEquation(n.FUNC_ADD),M=bs,w=bs),Xe)switch(k){case os:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ls:n.blendFunc(n.ONE,n.ONE);break;case oh:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case lh:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:tt("WebGLState: Invalid blending: ",k);break}else switch(k){case os:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ls:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case oh:tt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case lh:tt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:tt("WebGLState: Invalid blending: ",k);break}T=null,y=null,E=null,m=null,A.set(0,0,0),_=0,p=k,P=Xe}return}Ie=Ie||oe,Le=Le||Me,it=it||Te,(oe!==M||Ie!==w)&&(n.blendEquationSeparate(je[oe],je[Ie]),M=oe,w=Ie),(Me!==T||Te!==y||Le!==E||it!==m)&&(n.blendFuncSeparate(Wt[Me],Wt[Te],Wt[Le],Wt[it]),T=Me,y=Te,E=Le,m=it),(Se.equals(A)===!1||dt!==_)&&(n.blendColor(Se.r,Se.g,Se.b,dt),A.copy(Se),_=dt),p=k,P=!1}function ft(k,oe){k.side===ln?ie(n.CULL_FACE):ee(n.CULL_FACE);let Me=k.side===xn;oe&&(Me=!Me),At(Me),k.blending===os&&k.transparent===!1?ht(Ss):ht(k.blending,k.blendEquation,k.blendSrc,k.blendDst,k.blendEquationAlpha,k.blendSrcAlpha,k.blendDstAlpha,k.blendColor,k.blendAlpha,k.premultipliedAlpha),a.setFunc(k.depthFunc),a.setTest(k.depthTest),a.setMask(k.depthWrite),r.setMask(k.colorWrite);let Te=k.stencilWrite;o.setTest(Te),Te&&(o.setMask(k.stencilWriteMask),o.setFunc(k.stencilFunc,k.stencilRef,k.stencilFuncMask),o.setOp(k.stencilFail,k.stencilZFail,k.stencilZPass)),ue(k.polygonOffset,k.polygonOffsetFactor,k.polygonOffsetUnits),k.alphaToCoverage===!0?ee(n.SAMPLE_ALPHA_TO_COVERAGE):ie(n.SAMPLE_ALPHA_TO_COVERAGE)}function At(k){U!==k&&(k?n.frontFace(n.CW):n.frontFace(n.CCW),U=k)}function an(k){k!==pf?(ee(n.CULL_FACE),k!==B&&(k===ah?n.cullFace(n.BACK):k===mf?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):ie(n.CULL_FACE),B=k}function wt(k){k!==S&&(O&&n.lineWidth(k),S=k)}function ue(k,oe,Me){k?(ee(n.POLYGON_OFFSET_FILL),(C!==oe||F!==Me)&&(C=oe,F=Me,a.getReversed()&&(oe=-oe,Me=-Me),n.polygonOffset(oe,Me))):ie(n.POLYGON_OFFSET_FILL)}function re(k){k?ee(n.SCISSOR_TEST):ie(n.SCISSOR_TEST)}function ge(k){k===void 0&&(k=n.TEXTURE0+D-1),L!==k&&(n.activeTexture(k),L=k)}function N(k,oe,Me){Me===void 0&&(L===null?Me=n.TEXTURE0+D-1:Me=L);let Te=$[Me];Te===void 0&&(Te={type:void 0,texture:void 0},$[Me]=Te),(Te.type!==k||Te.texture!==oe)&&(L!==Me&&(n.activeTexture(Me),L=Me),n.bindTexture(k,oe||ce[k]),Te.type=k,Te.texture=oe)}function ze(){let k=$[L];k!==void 0&&k.type!==void 0&&(n.bindTexture(k.type,null),k.type=void 0,k.texture=void 0)}function ot(){try{n.compressedTexImage2D(...arguments)}catch(k){tt("WebGLState:",k)}}function Qe(){try{n.compressedTexImage3D(...arguments)}catch(k){tt("WebGLState:",k)}}function be(){try{n.texSubImage2D(...arguments)}catch(k){tt("WebGLState:",k)}}function lt(){try{n.texSubImage3D(...arguments)}catch(k){tt("WebGLState:",k)}}function Ve(){try{n.compressedTexSubImage2D(...arguments)}catch(k){tt("WebGLState:",k)}}function Ke(){try{n.compressedTexSubImage3D(...arguments)}catch(k){tt("WebGLState:",k)}}function I(){try{n.texStorage2D(...arguments)}catch(k){tt("WebGLState:",k)}}function b(){try{n.texStorage3D(...arguments)}catch(k){tt("WebGLState:",k)}}function J(){try{n.texImage2D(...arguments)}catch(k){tt("WebGLState:",k)}}function _e(){try{n.texImage3D(...arguments)}catch(k){tt("WebGLState:",k)}}function q(k){return u[k]!==void 0?u[k]:n.getParameter(k)}function pe(k,oe){u[k]!==oe&&(n.pixelStorei(k,oe),u[k]=oe)}function ye(k){G.equals(k)===!1&&(n.scissor(k.x,k.y,k.z,k.w),G.copy(k))}function ne(k){he.equals(k)===!1&&(n.viewport(k.x,k.y,k.z,k.w),he.copy(k))}function ae(k,oe){let Me=c.get(oe);Me===void 0&&(Me=new WeakMap,c.set(oe,Me));let Te=Me.get(k);Te===void 0&&(Te=n.getUniformBlockIndex(oe,k.name),n.uniformBlockBinding(oe,Te,Te),Me.set(k,Te))}function Re(k,oe,Me){let Ie=c.get(oe).get(k);l[Ie]!==Me&&(n.bindBufferBase(n.UNIFORM_BUFFER,Ie,Me),l[Ie]=Me)}function Be(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),h={},u={},L=null,$={},f={},l={},d=new WeakMap,x=[],v=null,g=!1,p=null,M=null,T=null,y=null,w=null,E=null,m=null,A=new Ze(0,0,0),_=0,P=!1,U=null,B=null,S=null,C=null,F=null,G.set(0,0,n.canvas.width,n.canvas.height),he.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ee,disable:ie,bindFramebuffer:de,getBoundFramebuffer:se,drawBuffers:me,useProgram:Ye,setBlending:ht,setMaterial:ft,setFlipSided:At,setCullFace:an,setLineWidth:wt,setPolygonOffset:ue,setScissorTest:re,activeTexture:ge,bindTexture:N,unbindTexture:ze,compressedTexImage2D:ot,compressedTexImage3D:Qe,texImage2D:J,texImage3D:_e,pixelStorei:pe,getParameter:q,updateUBOMapping:ae,uniformBlockBinding:Re,texStorage2D:I,texStorage3D:b,texSubImage2D:be,texSubImage3D:lt,compressedTexSubImage2D:Ve,compressedTexSubImage3D:Ke,scissor:ye,viewport:ne,reset:Be}}function X_(n,e,t,i,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new et,h=new WeakMap,u=new Set,f,d=new WeakMap,x=new Set,v=new FinalizationRegistry(I=>x.delete(I)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(I,b){return g?new OffscreenCanvas(I,b):rr("canvas")}function M(I,b,J){let _e=1,q=Ke(I);if((q.width>J||q.height>J)&&(_e=J/Math.max(q.width,q.height)),_e<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){let pe=Math.floor(_e*q.width),ye=Math.floor(_e*q.height);f===void 0&&(f=p(pe,ye));let ne=b?p(pe,ye):f;return ne.width=pe,ne.height=ye,ne.getContext("2d").drawImage(I,0,0,pe,ye),nt("WebGLRenderer: Texture has been resized from ("+q.width+"x"+q.height+") to ("+pe+"x"+ye+")."),ne}else return"data"in I&&nt("WebGLRenderer: Image in DataTexture is too big ("+q.width+"x"+q.height+")."),I;return I}function T(I){return I.type===Bn&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:I.generateMipmaps}function y(I){n.generateMipmap(I)}function w(I){return I.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?n.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function E(I,b,J,_e,q,pe=!1){if(I!==null){if(n[I]!==void 0)return n[I];nt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let ye;_e&&(ye=e.get("EXT_texture_norm16"),ye||nt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let ne=b;if(b===n.RED&&(J===n.FLOAT&&(ne=n.R32F),J===n.HALF_FLOAT&&(ne=n.R16F),J===n.UNSIGNED_BYTE&&(ne=n.R8),J===n.UNSIGNED_SHORT&&ye&&(ne=ye.R16_EXT),J===n.SHORT&&ye&&(ne=ye.R16_SNORM_EXT)),b===n.RED_INTEGER&&(J===n.UNSIGNED_BYTE&&(ne=n.R8UI),J===n.UNSIGNED_SHORT&&(ne=n.R16UI),J===n.UNSIGNED_INT&&(ne=n.R32UI),J===n.BYTE&&(ne=n.R8I),J===n.SHORT&&(ne=n.R16I),J===n.INT&&(ne=n.R32I)),b===n.RG&&(J===n.FLOAT&&(ne=n.RG32F),J===n.HALF_FLOAT&&(ne=n.RG16F),J===n.UNSIGNED_BYTE&&(ne=n.RG8),J===n.UNSIGNED_SHORT&&ye&&(ne=ye.RG16_EXT),J===n.SHORT&&ye&&(ne=ye.RG16_SNORM_EXT)),b===n.RG_INTEGER&&(J===n.UNSIGNED_BYTE&&(ne=n.RG8UI),J===n.UNSIGNED_SHORT&&(ne=n.RG16UI),J===n.UNSIGNED_INT&&(ne=n.RG32UI),J===n.BYTE&&(ne=n.RG8I),J===n.SHORT&&(ne=n.RG16I),J===n.INT&&(ne=n.RG32I)),b===n.RGB_INTEGER&&(J===n.UNSIGNED_BYTE&&(ne=n.RGB8UI),J===n.UNSIGNED_SHORT&&(ne=n.RGB16UI),J===n.UNSIGNED_INT&&(ne=n.RGB32UI),J===n.BYTE&&(ne=n.RGB8I),J===n.SHORT&&(ne=n.RGB16I),J===n.INT&&(ne=n.RGB32I)),b===n.RGBA_INTEGER&&(J===n.UNSIGNED_BYTE&&(ne=n.RGBA8UI),J===n.UNSIGNED_SHORT&&(ne=n.RGBA16UI),J===n.UNSIGNED_INT&&(ne=n.RGBA32UI),J===n.BYTE&&(ne=n.RGBA8I),J===n.SHORT&&(ne=n.RGBA16I),J===n.INT&&(ne=n.RGBA32I)),b===n.RGB&&(J===n.UNSIGNED_SHORT&&ye&&(ne=ye.RGB16_EXT),J===n.SHORT&&ye&&(ne=ye.RGB16_SNORM_EXT),J===n.UNSIGNED_INT_5_9_9_9_REV&&(ne=n.RGB9_E5),J===n.UNSIGNED_INT_10F_11F_11F_REV&&(ne=n.R11F_G11F_B10F)),b===n.RGBA){let ae=pe?Hr:Mt.getTransfer(q);J===n.FLOAT&&(ne=n.RGBA32F),J===n.HALF_FLOAT&&(ne=n.RGBA16F),J===n.UNSIGNED_BYTE&&(ne=ae===Ct?n.SRGB8_ALPHA8:n.RGBA8),J===n.UNSIGNED_SHORT&&ye&&(ne=ye.RGBA16_EXT),J===n.SHORT&&ye&&(ne=ye.RGBA16_SNORM_EXT),J===n.UNSIGNED_SHORT_4_4_4_4&&(ne=n.RGBA4),J===n.UNSIGNED_SHORT_5_5_5_1&&(ne=n.RGB5_A1)}return(ne===n.R16F||ne===n.R32F||ne===n.RG16F||ne===n.RG32F||ne===n.RGBA16F||ne===n.RGBA32F)&&e.get("EXT_color_buffer_float"),ne}function m(I,b){let J;return I?b===null||b===ei||b===As?J=n.DEPTH24_STENCIL8:b===Bn?J=n.DEPTH32F_STENCIL8:b===xr&&(J=n.DEPTH24_STENCIL8,nt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===ei||b===As?J=n.DEPTH_COMPONENT24:b===Bn?J=n.DEPTH_COMPONENT32F:b===xr&&(J=n.DEPTH_COMPONENT16),J}function A(I,b){return T(I)===!0||I.isFramebufferTexture&&I.minFilter!==Jt&&I.minFilter!==Rn?Math.log2(Math.max(b.width,b.height))+1:I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?b.mipmaps.length:1}function _(I){let b=new WeakRef(I);i.get(I).__ref=b,x.add(b),v.register(I,b,b)}function P(I){let b=i.get(I).__ref;b!==void 0&&(x.delete(b),v.unregister(b))}function U(I){S(I.target)}function B(I){C(I.target)}function S(I){I.removeEventListener("dispose",U),P(I),D(I),I.isVideoTexture&&h.delete(I),I.isHTMLTexture&&u.delete(I)}function C(I){I.removeEventListener("dispose",B),P(I),V(I)}function F(){for(let I of x){let b=I.deref();b!==void 0&&(b.isRenderTarget===!0?C(b):S(b))}x.clear(),u.clear()}function D(I){let b=i.get(I);if(b.__webglInit===void 0)return;let J=I.source,_e=d.get(J);if(_e){let q=_e[b.__cacheKey];q.usedTimes--,q.usedTimes===0&&O(I),Object.keys(_e).length===0&&d.delete(J)}i.remove(I)}function O(I){let b=i.get(I);n.deleteTexture(b.__webglTexture);let J=I.source,_e=d.get(J);delete _e[b.__cacheKey],a.memory.textures--}function V(I){let b=i.get(I);b.__depthDisposeCallback&&b.__depthDisposeCallback();let J=I.depthTexture;if(J&&J.renderTarget===I&&S(J),I.isWebGLCubeRenderTarget)for(let q=0;q<6;q++){if(Array.isArray(b.__webglFramebuffer[q]))for(let pe=0;pe<b.__webglFramebuffer[q].length;pe++)n.deleteFramebuffer(b.__webglFramebuffer[q][pe]);else n.deleteFramebuffer(b.__webglFramebuffer[q]);b.__webglDepthbuffer&&n.deleteRenderbuffer(b.__webglDepthbuffer[q])}else{if(Array.isArray(b.__webglFramebuffer))for(let q=0;q<b.__webglFramebuffer.length;q++)n.deleteFramebuffer(b.__webglFramebuffer[q]);else n.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&n.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&n.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let q=0;q<b.__webglColorRenderbuffer.length;q++)b.__webglColorRenderbuffer[q]&&n.deleteRenderbuffer(b.__webglColorRenderbuffer[q]);b.__webglDepthRenderbuffer&&n.deleteRenderbuffer(b.__webglDepthRenderbuffer)}let _e=I.textures;for(let q=0,pe=_e.length;q<pe;q++){let ye=i.get(_e[q]);ye.__webglTexture&&(n.deleteTexture(ye.__webglTexture),a.memory.textures--),i.remove(_e[q])}i.remove(I)}let z=0;function L(){z=0}function $(){return z}function W(I){z=I}function j(){let I=z;return I>=s.maxTextures&&nt("WebGLTextures: Trying to use "+(I+1)+" texture units while this GPU supports only "+s.maxTextures),z+=1,I}function G(I){let b=[];return b.push(I.wrapS),b.push(I.wrapT),b.push(I.wrapR||0),b.push(I.magFilter),b.push(I.minFilter),b.push(I.anisotropy),b.push(I.internalFormat),b.push(I.format),b.push(I.type),b.push(I.generateMipmaps),b.push(I.mipmapsAutoUpdate),b.push(I.premultiplyAlpha),b.push(I.flipY),b.push(I.unpackAlignment),b.push(I.colorSpace),b.join()}function he(I,b){let J=i.get(I);if(I.isVideoTexture&&lt(I),I.isRenderTargetTexture===!1&&I.isExternalTexture!==!0&&I.version>0&&J.__version!==I.version){let _e=I.image;if(_e===null)nt("WebGLRenderer: Texture marked for update but no image data found.");else if(_e.complete===!1)nt("WebGLRenderer: Texture marked for update but image is incomplete");else{ht(J,I,b);return}}else I.isExternalTexture&&(J.__webglTexture=I.sourceTexture?I.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,J.__webglTexture,n.TEXTURE0+b)}function Z(I,b){let J=i.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&J.__version!==I.version){ht(J,I,b);return}else I.isExternalTexture&&(J.__webglTexture=I.sourceTexture?I.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,J.__webglTexture,n.TEXTURE0+b)}function ce(I,b){let J=i.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&J.__version!==I.version){ht(J,I,b);return}t.bindTexture(n.TEXTURE_3D,J.__webglTexture,n.TEXTURE0+b)}function ee(I,b){let J=i.get(I);if(I.version>0&&J.__version!==I.version){ft(J,I,b);return}t.bindTexture(n.TEXTURE_CUBE_MAP,J.__webglTexture,n.TEXTURE0+b)}let ie={[ir]:n.REPEAT,[ui]:n.CLAMP_TO_EDGE,[zo]:n.MIRRORED_REPEAT},de={[Jt]:n.NEAREST,[hl]:n.NEAREST_MIPMAP_NEAREST,[_h]:n.NEAREST_MIPMAP_LINEAR,[Rn]:n.LINEAR,[Of]:n.LINEAR_MIPMAP_NEAREST,[Ts]:n.LINEAR_MIPMAP_LINEAR},se={[Gf]:n.NEVER,[Eh]:n.ALWAYS,[Vf]:n.LESS,[Th]:n.LEQUAL,[Hf]:n.EQUAL,[Ah]:n.GEQUAL,[Wf]:n.GREATER,[Xf]:n.NOTEQUAL};function me(I,b){let J=b.magFilter,_e=b.minFilter;if(b.type===Bn&&b.format!==di&&b.format!==bi&&e.has("OES_texture_float_linear")===!1&&((J!==Jt||_e!==Jt&&_e!==hl)&&fi("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),J=Jt,_e=_e!==Jt&&_e!==Rn&&b.mipmaps.length>0?hl:Jt),n.texParameteri(I,n.TEXTURE_WRAP_S,ie[b.wrapS]),n.texParameteri(I,n.TEXTURE_WRAP_T,ie[b.wrapT]),(I===n.TEXTURE_3D||I===n.TEXTURE_2D_ARRAY)&&n.texParameteri(I,n.TEXTURE_WRAP_R,ie[b.wrapR]),n.texParameteri(I,n.TEXTURE_MAG_FILTER,de[J]),n.texParameteri(I,n.TEXTURE_MIN_FILTER,de[_e]),b.compareFunction&&(n.texParameteri(I,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(I,n.TEXTURE_COMPARE_FUNC,se[b.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===Jt||b.minFilter!==_h&&b.minFilter!==Ts||b.type===Bn&&e.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||i.get(b).__currentAnisotropy){let q=e.get("EXT_texture_filter_anisotropic");n.texParameterf(I,q.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,s.getMaxAnisotropy())),i.get(b).__currentAnisotropy=b.anisotropy}}}function Ye(I,b){let J=!1;I.__webglInit===void 0&&(I.__webglInit=!0,b.addEventListener("dispose",U),_(b));let _e=b.source,q=d.get(_e);q===void 0&&(q={},d.set(_e,q));let pe=G(b);if(pe!==I.__cacheKey){q[pe]===void 0&&(q[pe]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,J=!0),q[pe].usedTimes++;let ye=q[I.__cacheKey];ye!==void 0&&(q[I.__cacheKey].usedTimes--,ye.usedTimes===0&&O(b)),I.__cacheKey=pe,I.__webglTexture=q[pe].texture}return J}function je(I,b,J){return Math.floor(Math.floor(I/J)/b)}function Wt(I,b,J,_e){let pe=I.updateRanges;if(pe.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,b.width,b.height,J,_e,b.data);else{pe.sort((Be,k)=>Be.start-k.start);let ye=0;for(let Be=1;Be<pe.length;Be++){let k=pe[ye],oe=pe[Be],Me=k.start+k.count,Te=je(oe.start,b.width,4),Ie=je(k.start,b.width,4);oe.start<=Me+1&&Te===Ie&&je(oe.start+oe.count-1,b.width,4)===Te?k.count=Math.max(k.count,oe.start+oe.count-k.start):(++ye,pe[ye]=oe)}pe.length=ye+1;let ne=t.getParameter(n.UNPACK_ROW_LENGTH),ae=t.getParameter(n.UNPACK_SKIP_PIXELS),Re=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,b.width);for(let Be=0,k=pe.length;Be<k;Be++){let oe=pe[Be],Me=Math.floor(oe.start/4),Te=Math.ceil(oe.count/4),Ie=Me%b.width,Le=Math.floor(Me/b.width),it=Te,Se=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,Ie),t.pixelStorei(n.UNPACK_SKIP_ROWS,Le),t.texSubImage2D(n.TEXTURE_2D,0,Ie,Le,it,Se,J,_e,b.data)}I.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,ne),t.pixelStorei(n.UNPACK_SKIP_PIXELS,ae),t.pixelStorei(n.UNPACK_SKIP_ROWS,Re)}}function ht(I,b,J){let _e=n.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(_e=n.TEXTURE_2D_ARRAY),b.isData3DTexture&&(_e=n.TEXTURE_3D);let q=Ye(I,b),pe=b.source;t.bindTexture(_e,I.__webglTexture,n.TEXTURE0+J);let ye=i.get(pe);if(pe.version!==ye.__version||q===!0){if(t.activeTexture(n.TEXTURE0+J),(typeof ImageBitmap<"u"&&b.image instanceof ImageBitmap)===!1){let Se=Mt.getPrimaries(Mt.workingColorSpace),dt=b.colorSpace===ki?null:Mt.getPrimaries(b.colorSpace),Xe=b.colorSpace===ki||Se===dt?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,b.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Xe)}t.pixelStorei(n.UNPACK_ALIGNMENT,b.unpackAlignment);let ae=M(b.image,!1,s.maxTextureSize);ae=Ve(b,ae);let Re=r.convert(b.format,b.colorSpace),Be=r.convert(b.type),k=E(b.internalFormat,Re,Be,b.normalized,b.colorSpace,b.isVideoTexture);me(_e,b);let oe,Me=b.mipmaps,Te=b.isVideoTexture!==!0,Ie=ye.__version===void 0||q===!0,Le=pe.dataReady,it=A(b,ae);if(b.isDepthTexture)k=m(b.format===bi,b.type),Ie&&(Te?t.texStorage2D(n.TEXTURE_2D,1,k,ae.width,ae.height):t.texImage2D(n.TEXTURE_2D,0,k,ae.width,ae.height,0,Re,Be,null));else if(b.isDataTexture)if(Me.length>0){Te&&Ie&&t.texStorage2D(n.TEXTURE_2D,it,k,Me[0].width,Me[0].height);for(let Se=0,dt=Me.length;Se<dt;Se++)oe=Me[Se],Te?Le&&t.texSubImage2D(n.TEXTURE_2D,Se,0,0,oe.width,oe.height,Re,Be,oe.data):t.texImage2D(n.TEXTURE_2D,Se,k,oe.width,oe.height,0,Re,Be,oe.data);b.generateMipmaps=!1}else Te?(Ie&&t.texStorage2D(n.TEXTURE_2D,it,k,ae.width,ae.height),Le&&Wt(b,ae,Re,Be)):t.texImage2D(n.TEXTURE_2D,0,k,ae.width,ae.height,0,Re,Be,ae.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){Te&&Ie&&t.texStorage3D(n.TEXTURE_2D_ARRAY,it,k,Me[0].width,Me[0].height,ae.depth);for(let Se=0,dt=Me.length;Se<dt;Se++)if(oe=Me[Se],b.format!==ni)if(Re!==null)if(Te){if(Le)if(b.layerUpdates.size>0){let Xe=Dh(oe.width,oe.height,b.format,b.type);for(let De of b.layerUpdates){let pt=oe.data.subarray(De*Xe/oe.data.BYTES_PER_ELEMENT,(De+1)*Xe/oe.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,Se,0,0,De,oe.width,oe.height,1,Re,pt)}}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,Se,0,0,0,oe.width,oe.height,ae.depth,Re,oe.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,Se,k,oe.width,oe.height,ae.depth,0,oe.data,0,0);else nt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Te?Le&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,Se,0,0,0,oe.width,oe.height,ae.depth,Re,Be,oe.data):t.texImage3D(n.TEXTURE_2D_ARRAY,Se,k,oe.width,oe.height,ae.depth,0,Re,Be,oe.data);b.layerUpdates.size>0&&b.clearLayerUpdates()}else{Te&&Ie&&t.texStorage2D(n.TEXTURE_2D,it,k,Me[0].width,Me[0].height);for(let Se=0,dt=Me.length;Se<dt;Se++)oe=Me[Se],b.format!==ni?Re!==null?Te?Le&&t.compressedTexSubImage2D(n.TEXTURE_2D,Se,0,0,oe.width,oe.height,Re,oe.data):t.compressedTexImage2D(n.TEXTURE_2D,Se,k,oe.width,oe.height,0,oe.data):nt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Te?Le&&t.texSubImage2D(n.TEXTURE_2D,Se,0,0,oe.width,oe.height,Re,Be,oe.data):t.texImage2D(n.TEXTURE_2D,Se,k,oe.width,oe.height,0,Re,Be,oe.data)}else if(b.isDataArrayTexture)if(Te){if(Ie&&t.texStorage3D(n.TEXTURE_2D_ARRAY,it,k,ae.width,ae.height,ae.depth),Le)if(b.layerUpdates.size>0){let Se=Dh(ae.width,ae.height,b.format,b.type);for(let dt of b.layerUpdates){let Xe=ae.data.subarray(dt*Se/ae.data.BYTES_PER_ELEMENT,(dt+1)*Se/ae.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,dt,ae.width,ae.height,1,Re,Be,Xe)}b.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,ae.width,ae.height,ae.depth,Re,Be,ae.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,k,ae.width,ae.height,ae.depth,0,Re,Be,ae.data);else if(b.isData3DTexture)Te?(Ie&&t.texStorage3D(n.TEXTURE_3D,it,k,ae.width,ae.height,ae.depth),Le&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,ae.width,ae.height,ae.depth,Re,Be,ae.data)):t.texImage3D(n.TEXTURE_3D,0,k,ae.width,ae.height,ae.depth,0,Re,Be,ae.data);else if(b.isFramebufferTexture){if(Ie)if(Te)t.texStorage2D(n.TEXTURE_2D,it,k,ae.width,ae.height);else{let Se=ae.width,dt=ae.height;for(let Xe=0;Xe<it;Xe++)t.texImage2D(n.TEXTURE_2D,Xe,k,Se,dt,0,Re,Be,null),Se>>=1,dt>>=1}}else if(b.isHTMLTexture){if(typeof n.texElementSubImage2D=="function"){let Se=n.canvas;if(Se.getAttribute("content")!=="drawable"&&Se.setAttribute("content","drawable"),ae.hasAttribute("drawable")||ae.setAttribute("drawable",""),ae.parentNode!==Se){Se.appendChild(ae),u.add(b),Se.onpaint=pt=>{let nn=pt.changedElements;for(let Xn of u)nn.includes(Xn.image)&&(Xn.needsUpdate=!0)},Se.requestPaint();return}let dt;try{dt=Se.getElementImageDefaultSize(ae)}catch(pt){if(pt.name!=="InvalidStateError")throw pt;Se.requestPaint();return}let Xe=Math.ceil(dt.width),De=Math.ceil(dt.height);if(Xe===0||De===0)return;(Ie||I.__width!==Xe||I.__height!==De)&&(t.texImage2D(n.TEXTURE_2D,0,n.RGBA8,Xe,De,0,n.RGBA,n.UNSIGNED_BYTE,null),I.__width=Xe,I.__height=De),n.texElementSubImage2D(n.TEXTURE_2D,0,0,0,ae,{width:Xe,height:De}),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(Me.length>0){if(Te&&Ie){let Se=Ke(Me[0]);t.texStorage2D(n.TEXTURE_2D,it,k,Se.width,Se.height)}for(let Se=0,dt=Me.length;Se<dt;Se++)oe=Me[Se],Te?Le&&t.texSubImage2D(n.TEXTURE_2D,Se,0,0,Re,Be,oe):t.texImage2D(n.TEXTURE_2D,Se,k,Re,Be,oe);b.generateMipmaps=!1}else if(Te){if(Ie){let Se=Ke(ae);t.texStorage2D(n.TEXTURE_2D,it,k,Se.width,Se.height)}Le&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,Re,Be,ae)}else t.texImage2D(n.TEXTURE_2D,0,k,Re,Be,ae);T(b)&&b.mipmapsAutoUpdate===!0&&y(_e),ye.__version=pe.version,b.onUpdate&&b.onUpdate(b)}I.__version=b.version}function ft(I,b,J){if(b.image.length!==6)return;let _e=Ye(I,b),q=b.source;t.bindTexture(n.TEXTURE_CUBE_MAP,I.__webglTexture,n.TEXTURE0+J);let pe=i.get(q);if(q.version!==pe.__version||_e===!0){t.activeTexture(n.TEXTURE0+J);let ye=Mt.getPrimaries(Mt.workingColorSpace),ne=b.colorSpace===ki?null:Mt.getPrimaries(b.colorSpace),ae=b.colorSpace===ki||ye===ne?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,b.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,b.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,ae);let Re=b.isCompressedTexture||b.image[0].isCompressedTexture,Be=b.image[0]&&b.image[0].isDataTexture,k=[];for(let De=0;De<6;De++)!Re&&!Be?k[De]=M(b.image[De],!0,s.maxCubemapSize):k[De]=Be?b.image[De].image:b.image[De],k[De]=Ve(b,k[De]);let oe=k[0],Me=r.convert(b.format,b.colorSpace),Te=r.convert(b.type),Ie=E(b.internalFormat,Me,Te,b.normalized,b.colorSpace),Le=b.isVideoTexture!==!0,it=pe.__version===void 0||_e===!0,Se=q.dataReady,dt=A(b,oe);me(n.TEXTURE_CUBE_MAP,b);let Xe;if(b.isDepthTexture){if(Ie=m(b.format===bi,b.type),it)if(Le)t.texStorage2D(n.TEXTURE_CUBE_MAP,1,Ie,oe.width,oe.height);else for(let De=0;De<6;De++)t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+De,0,Ie,oe.width,oe.height,0,Me,Te,null)}else if(Re){Le&&it&&t.texStorage2D(n.TEXTURE_CUBE_MAP,dt,Ie,oe.width,oe.height);for(let De=0;De<6;De++){Xe=k[De].mipmaps;for(let pt=0;pt<Xe.length;pt++){let nn=Xe[pt];b.format!==ni?Me!==null?Le?Se&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+De,pt,0,0,nn.width,nn.height,Me,nn.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+De,pt,Ie,nn.width,nn.height,0,nn.data):nt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Le?Se&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+De,pt,0,0,nn.width,nn.height,Me,Te,nn.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+De,pt,Ie,nn.width,nn.height,0,Me,Te,nn.data)}}}else{if(Xe=b.mipmaps,Le&&it){Xe.length>0&&dt++;let De=Ke(k[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,dt,Ie,De.width,De.height)}for(let De=0;De<6;De++)if(Be){Le?Se&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+De,0,0,0,k[De].width,k[De].height,Me,Te,k[De].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+De,0,Ie,k[De].width,k[De].height,0,Me,Te,k[De].data);for(let pt=0;pt<Xe.length;pt++){let Xn=Xe[pt].image[De].image;Le?Se&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+De,pt+1,0,0,Xn.width,Xn.height,Me,Te,Xn.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+De,pt+1,Ie,Xn.width,Xn.height,0,Me,Te,Xn.data)}}else{Le?Se&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+De,0,0,0,Me,Te,k[De]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+De,0,Ie,Me,Te,k[De]);for(let pt=0;pt<Xe.length;pt++){let nn=Xe[pt];Le?Se&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+De,pt+1,0,0,Me,Te,nn.image[De]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+De,pt+1,Ie,Me,Te,nn.image[De])}}}T(b)&&b.mipmapsAutoUpdate===!0&&y(n.TEXTURE_CUBE_MAP),pe.__version=q.version,b.onUpdate&&b.onUpdate(b)}I.__version=b.version}function At(I,b,J,_e,q,pe){let ye=r.convert(J.format,J.colorSpace),ne=r.convert(J.type),ae=E(J.internalFormat,ye,ne,J.normalized,J.colorSpace),Re=i.get(b),Be=i.get(J);if(Be.__renderTarget=b,!Re.__hasExternalTextures){let k=Math.max(1,b.width>>pe),oe=Math.max(1,b.height>>pe);q===n.TEXTURE_3D||q===n.TEXTURE_2D_ARRAY?t.texImage3D(q,pe,ae,k,oe,b.depth,0,ye,ne,null):t.texImage2D(q,pe,ae,k,oe,0,ye,ne,null)}t.bindFramebuffer(n.FRAMEBUFFER,I),be(b)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,_e,q,Be.__webglTexture,0,Qe(b)):(q===n.TEXTURE_2D||q>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&q<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,_e,q,Be.__webglTexture,pe),t.bindFramebuffer(n.FRAMEBUFFER,null)}function an(I,b,J){if(n.bindRenderbuffer(n.RENDERBUFFER,I),b.depthBuffer){let _e=b.depthTexture,q=_e&&_e.isDepthTexture?_e.type:null,pe=m(b.stencilBuffer,q),ye=b.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;be(b)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Qe(b),pe,b.width,b.height):J?n.renderbufferStorageMultisample(n.RENDERBUFFER,Qe(b),pe,b.width,b.height):n.renderbufferStorage(n.RENDERBUFFER,pe,b.width,b.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,ye,n.RENDERBUFFER,I)}else{let _e=b.textures;for(let q=0;q<_e.length;q++){let pe=_e[q],ye=r.convert(pe.format,pe.colorSpace),ne=r.convert(pe.type),ae=E(pe.internalFormat,ye,ne,pe.normalized,pe.colorSpace);be(b)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Qe(b),ae,b.width,b.height):J?n.renderbufferStorageMultisample(n.RENDERBUFFER,Qe(b),ae,b.width,b.height):n.renderbufferStorage(n.RENDERBUFFER,ae,b.width,b.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function wt(I,b,J){let _e=b.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,I),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let q=i.get(b.depthTexture);q.__renderTarget=b;let pe=_e?b.depthTexture.image[0]:b.depthTexture.image;(!q.__webglTexture||pe.width!==b.width||pe.height!==b.height)&&(pe.width=b.width,pe.height=b.height,b.depthTexture.needsUpdate=!0),_e?ee(b.depthTexture,0):he(b.depthTexture,0);let ye=q.__webglTexture,ne=Qe(b),ae=_e?n.TEXTURE_CUBE_MAP_POSITIVE_X+J:n.TEXTURE_2D,Re=b.depthTexture.format===bi?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(b.depthTexture.format===di)be(b)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Re,ae,ye,0,ne):n.framebufferTexture2D(n.FRAMEBUFFER,Re,ae,ye,0);else if(b.depthTexture.format===bi)be(b)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Re,ae,ye,0,ne):n.framebufferTexture2D(n.FRAMEBUFFER,Re,ae,ye,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function ue(I){let b=i.get(I),J=I.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==I.depthTexture){let _e=I.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),_e){let q=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,_e.removeEventListener("dispose",q)};_e.addEventListener("dispose",q),b.__depthDisposeCallback=q}b.__boundDepthTexture=_e}if(I.depthTexture&&!b.__autoAllocateDepthBuffer)if(J)for(let _e=0;_e<6;_e++)wt(b.__webglFramebuffer[_e],I,_e);else I.texture.mipmaps.length>0?wt(b.__webglFramebuffer[0],I,0):wt(b.__webglFramebuffer,I,0);else if(J){b.__webglDepthbuffer=[];for(let _e=0;_e<6;_e++)if(t.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer[_e]),b.__webglDepthbuffer[_e]===void 0)b.__webglDepthbuffer[_e]=n.createRenderbuffer(),an(b.__webglDepthbuffer[_e],I,!1);else{let q=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,pe=b.__webglDepthbuffer[_e];n.bindRenderbuffer(n.RENDERBUFFER,pe),n.framebufferRenderbuffer(n.FRAMEBUFFER,q,n.RENDERBUFFER,pe)}}else if(I.texture.mipmaps.length>0?t.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=n.createRenderbuffer(),an(b.__webglDepthbuffer,I,!1);else{let q=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,pe=b.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,pe),n.framebufferRenderbuffer(n.FRAMEBUFFER,q,n.RENDERBUFFER,pe)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function re(I,b,J){let _e=i.get(I);b!==void 0&&At(_e.__webglFramebuffer,I,I.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),J!==void 0&&ue(I)}function ge(I){let b=I.texture,J=i.get(I),_e=i.get(b);I.addEventListener("dispose",B),_(I);let q=I.textures,pe=I.isWebGLCubeRenderTarget===!0,ye=q.length>1;if(ye||(_e.__webglTexture===void 0&&(_e.__webglTexture=n.createTexture()),_e.__version=b.version,a.memory.textures++),pe){J.__webglFramebuffer=[];for(let ne=0;ne<6;ne++)if(b.mipmaps.length>0){J.__webglFramebuffer[ne]=[];for(let ae=0;ae<b.mipmaps.length;ae++)J.__webglFramebuffer[ne][ae]=n.createFramebuffer()}else J.__webglFramebuffer[ne]=n.createFramebuffer()}else{if(b.mipmaps.length>0){J.__webglFramebuffer=[];for(let ne=0;ne<b.mipmaps.length;ne++)J.__webglFramebuffer[ne]=n.createFramebuffer()}else J.__webglFramebuffer=n.createFramebuffer();if(ye)for(let ne=0,ae=q.length;ne<ae;ne++){let Re=i.get(q[ne]);Re.__webglTexture===void 0&&(Re.__webglTexture=n.createTexture(),a.memory.textures++)}if(I.samples>0&&be(I)===!1){J.__webglMultisampledFramebuffer=n.createFramebuffer(),J.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,J.__webglMultisampledFramebuffer);for(let ne=0;ne<q.length;ne++){let ae=q[ne];J.__webglColorRenderbuffer[ne]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,J.__webglColorRenderbuffer[ne]);let Re=r.convert(ae.format,ae.colorSpace),Be=r.convert(ae.type),k=E(ae.internalFormat,Re,Be,ae.normalized,ae.colorSpace,I.isXRRenderTarget===!0),oe=Qe(I);n.renderbufferStorageMultisample(n.RENDERBUFFER,oe,k,I.width,I.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ne,n.RENDERBUFFER,J.__webglColorRenderbuffer[ne])}n.bindRenderbuffer(n.RENDERBUFFER,null),I.depthBuffer&&(J.__webglDepthRenderbuffer=n.createRenderbuffer(),an(J.__webglDepthRenderbuffer,I,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(pe){t.bindTexture(n.TEXTURE_CUBE_MAP,_e.__webglTexture),me(n.TEXTURE_CUBE_MAP,b);for(let ne=0;ne<6;ne++)if(b.mipmaps.length>0)for(let ae=0;ae<b.mipmaps.length;ae++)At(J.__webglFramebuffer[ne][ae],I,b,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ne,ae);else At(J.__webglFramebuffer[ne],I,b,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0);T(b)?y(n.TEXTURE_CUBE_MAP):b.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),t.unbindTexture()}else if(ye){for(let ne=0,ae=q.length;ne<ae;ne++){let Re=q[ne],Be=i.get(Re),k=n.TEXTURE_2D;(I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(k=I.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(k,Be.__webglTexture),me(k,Re),At(J.__webglFramebuffer,I,Re,n.COLOR_ATTACHMENT0+ne,k,0),T(Re)&&y(k)}t.unbindTexture()}else{let ne=n.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(ne=I.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(ne,_e.__webglTexture),me(ne,b),b.mipmaps.length>0)for(let ae=0;ae<b.mipmaps.length;ae++)At(J.__webglFramebuffer[ae],I,b,n.COLOR_ATTACHMENT0,ne,ae);else At(J.__webglFramebuffer,I,b,n.COLOR_ATTACHMENT0,ne,0);T(b)?y(ne):b.mipmaps.length>0&&n.texParameteri(ne,n.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),t.unbindTexture()}I.depthBuffer&&ue(I)}function N(I){let b=I.textures;for(let J=0,_e=b.length;J<_e;J++){let q=b[J];if(T(q)&&q.mipmapsAutoUpdate===!0){let pe=w(I),ye=i.get(q).__webglTexture;t.bindTexture(pe,ye),y(pe),t.unbindTexture()}}}let ze=[];function ot(I){if(I.samples>0){if(be(I)===!1){let b=I.textures,J=I.width,_e=I.height,q=n.COLOR_BUFFER_BIT,pe=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ye=i.get(I),ne=b.length>1;if(ne)for(let Re=0;Re<b.length;Re++)t.bindFramebuffer(n.FRAMEBUFFER,ye.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Re,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,ye.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Re,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,ye.__webglMultisampledFramebuffer),I.texture.mipmaps.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,ye.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,ye.__webglFramebuffer);for(let Re=0;Re<b.length;Re++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(q|=n.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(q|=n.STENCIL_BUFFER_BIT)),ne){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,ye.__webglColorRenderbuffer[Re]);let Be=i.get(b[Re]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Be,0)}n.blitFramebuffer(0,0,J,_e,0,0,J,_e,q,n.NEAREST),l===!0&&(ze.length=0,ze.push(n.COLOR_ATTACHMENT0+Re),I.depthBuffer&&I.storeMultisampledDepthBuffer===!1&&ze.push(pe),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,ze))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),ne)for(let Re=0;Re<b.length;Re++){t.bindFramebuffer(n.FRAMEBUFFER,ye.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Re,n.RENDERBUFFER,ye.__webglColorRenderbuffer[Re]);let Be=i.get(b[Re]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,ye.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Re,n.TEXTURE_2D,Be,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,ye.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.storeMultisampledDepthBuffer===!1&&l){let b=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[b])}}}function Qe(I){return Math.min(s.maxSamples,I.samples)}function be(I){let b=i.get(I);return I.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function lt(I){let b=a.render.frame;h.get(I)!==b&&(h.set(I,b),I.update())}function Ve(I,b){let J=I.colorSpace,_e=I.format,q=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||J!==Vr&&J!==ki&&(Mt.getTransfer(J)===Ct?(_e!==ni||q!==In)&&nt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):tt("WebGLTextures: Unsupported texture color space:",J)),b}function Ke(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(c.width=I.naturalWidth||I.width,c.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(c.width=I.displayWidth,c.height=I.displayHeight):(c.width=I.width,c.height=I.height),c}this.allocateTextureUnit=j,this.resetTextureUnits=L,this.getTextureUnits=$,this.setTextureUnits=W,this.setTexture2D=he,this.setTexture2DArray=Z,this.setTexture3D=ce,this.setTextureCube=ee,this.rebindTextures=re,this.setupRenderTarget=ge,this.updateRenderTargetMipmap=N,this.updateMultisampleRenderTarget=ot,this.setupDepthRenderbuffer=ue,this.setupFrameBufferTexture=At,this.useMultisampledRTT=be,this.dispose=F}function q_(n,e){function t(i,s=ki){let r,a=Mt.getTransfer(s);if(i===In)return n.UNSIGNED_BYTE;if(i===fl)return n.UNSIGNED_SHORT_4_4_4_4;if(i===dl)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Mh)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Sh)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===vh)return n.BYTE;if(i===yh)return n.SHORT;if(i===xr)return n.UNSIGNED_SHORT;if(i===ul)return n.INT;if(i===ei)return n.UNSIGNED_INT;if(i===Bn)return n.FLOAT;if(i===ti)return n.HALF_FLOAT;if(i===bh)return n.ALPHA;if(i===wh)return n.RGB;if(i===ni)return n.RGBA;if(i===di)return n.DEPTH_COMPONENT;if(i===bi)return n.DEPTH_STENCIL;if(i===pl)return n.RED;if(i===ml)return n.RED_INTEGER;if(i===hs)return n.RG;if(i===gl)return n.RG_INTEGER;if(i===xl)return n.RGBA_INTEGER;if(i===va||i===ya||i===Ma||i===Sa)if(a===Ct)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===va)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===ya)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Ma)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Sa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===va)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===ya)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Ma)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Sa)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===_l||i===vl||i===yl||i===Ml)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===_l)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===vl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===yl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Ml)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Sl||i===bl||i===wl||i===Tl||i===Al||i===ba||i===El)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Sl||i===bl)return a===Ct?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===wl)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===Tl)return r.COMPRESSED_R11_EAC;if(i===Al)return r.COMPRESSED_SIGNED_R11_EAC;if(i===ba)return r.COMPRESSED_RG11_EAC;if(i===El)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Rl||i===Cl||i===Pl||i===Il||i===Ll||i===Dl||i===Nl||i===Ul||i===Fl||i===Ol||i===Bl||i===zl||i===kl||i===Gl)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Rl)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Cl)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Pl)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Il)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Ll)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Dl)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Nl)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Ul)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Fl)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Ol)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Bl)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===zl)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===kl)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Gl)return a===Ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Vl||i===Hl||i===Wl)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===Vl)return a===Ct?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Hl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Wl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Xl||i===ql||i===wa||i===Yl)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===Xl)return r.COMPRESSED_RED_RGTC1_EXT;if(i===ql)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===wa)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Yl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===As?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var Y_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Z_=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Hh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new ia(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new Pn({vertexShader:Y_,fragmentShader:Z_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Cn(new tn(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Wh=class extends pi{constructor(e,t){super();let i=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,f=null,d=null,x=null,v=typeof XRWebGLBinding<"u",g=new Hh,p={},M=t.getContextAttributes(),T=null,y=null,w=[],E=[],m=new et,A=null,_=null,P=new Sn;P.viewport=new Lt;let U=new Sn;U.viewport=new Lt;let B=[P,U],S=new ll,C=null,F=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(G){let he=w[G];return he===void 0&&(he=new lr,w[G]=he),he.getTargetRaySpace()},this.getControllerGrip=function(G){let he=w[G];return he===void 0&&(he=new lr,w[G]=he),he.getGripSpace()},this.getHand=function(G){let he=w[G];return he===void 0&&(he=new lr,w[G]=he),he.getHandSpace()};function D(G){let he=E.indexOf(G.inputSource);if(he===-1)return;let Z=w[he];Z!==void 0&&(Z.update(G.inputSource,G.frame,c||a),Z.dispatchEvent({type:G.type,data:G.inputSource}))}function O(){s.removeEventListener("select",D),s.removeEventListener("selectstart",D),s.removeEventListener("selectend",D),s.removeEventListener("squeeze",D),s.removeEventListener("squeezestart",D),s.removeEventListener("squeezeend",D),s.removeEventListener("end",O),s.removeEventListener("inputsourceschange",V);for(let G=0;G<w.length;G++){let he=E[G];he!==null&&(E[G]=null,w[G].disconnect(he))}C=null,F=null,g.reset();for(let G in p)delete p[G];if(e.setRenderTarget(T),d=null,f=null,u=null,s=null,y=null,j.stop(),i.isPresenting=!1,e.setPixelRatio(A),e.setSize(m.width,m.height,!1),_!==null){let G=_.camera;G.fov=_.fov,G.zoom=_.zoom,G.updateProjectionMatrix(),_=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(G){r=G,i.isPresenting===!0&&nt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(G){o=G,i.isPresenting===!0&&nt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(G){c=G},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&v&&(u=new XRWebGLBinding(s,t)),u},this.getFrame=function(){return x},this.getSession=function(){return s},this.setSession=async function(G){if(s=G,s!==null){if(T=e.getRenderTarget(),s.addEventListener("select",D),s.addEventListener("selectstart",D),s.addEventListener("selectend",D),s.addEventListener("squeeze",D),s.addEventListener("squeezestart",D),s.addEventListener("squeezeend",D),s.addEventListener("end",O),s.addEventListener("inputsourceschange",V),M.xrCompatible!==!0&&await t.makeXRCompatible(),A=e.getPixelRatio(),e.getSize(m),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let Z=null,ce=null,ee=null;M.depth&&(ee=M.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Z=M.stencil?bi:di,ce=M.stencil?As:ei);let ie={colorFormat:t.RGBA8,depthFormat:ee,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(ie),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),y=new Un(f.textureWidth,f.textureHeight,{format:ni,type:In,depthTexture:new Fi(f.textureWidth,f.textureHeight,ce,void 0,void 0,void 0,void 0,void 0,void 0,Z),stencilBuffer:M.stencil,colorSpace:e.outputColorSpace,samples:M.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let Z={antialias:M.antialias,alpha:!0,depth:M.depth,stencil:M.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,t,Z),s.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),y=new Un(d.framebufferWidth,d.framebufferHeight,{format:ni,type:In,colorSpace:e.outputColorSpace,stencilBuffer:M.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),j.setContext(s),j.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function V(G){for(let he=0;he<G.removed.length;he++){let Z=G.removed[he],ce=E.indexOf(Z);ce>=0&&(E[ce]=null,w[ce].disconnect(Z))}for(let he=0;he<G.added.length;he++){let Z=G.added[he],ce=E.indexOf(Z);if(ce===-1){for(let ie=0;ie<w.length;ie++)if(ie>=E.length){E.push(Z),ce=ie;break}else if(E[ie]===null){E[ie]=Z,ce=ie;break}if(ce===-1)break}let ee=w[ce];ee&&ee.connect(Z)}}function z(G,he){he===null?G.matrixWorld.copy(G.matrix):G.matrixWorld.multiplyMatrices(he.matrixWorld,G.matrix),G.matrixWorldInverse.copy(G.matrixWorld).invert()}this.updateCamera=function(G){if(s===null)return;let he=G.near,Z=G.far;g.texture!==null&&(g.depthNear>0&&(he=g.depthNear),g.depthFar>0&&(Z=g.depthFar)),S.near=U.near=P.near=he,S.far=U.far=P.far=Z,(C!==S.near||F!==S.far)&&(s.updateRenderState({depthNear:S.near,depthFar:S.far}),C=S.near,F=S.far),S.layers.mask=G.layers.mask|6,P.layers.mask=S.layers.mask&-5,U.layers.mask=S.layers.mask&-3;let ce=G.parent,ee=S.cameras;z(S,ce);for(let ie=0;ie<ee.length;ie++)z(ee[ie],ce);S.projectionMatrix.copy(P.projectionMatrix),S.projectionMatrixInverse.copy(P.projectionMatrixInverse),_===null&&G.isPerspectiveCamera&&(_={camera:G,fov:G.fov,zoom:G.zoom}),L(G,S,ce)};function L(G,he,Z){Z===null?G.matrix.copy(he.matrixWorld):(G.matrix.copy(Z.matrixWorld),G.matrix.invert(),G.matrix.multiply(he.matrixWorld)),G.matrix.decompose(G.position,G.quaternion,G.scale),G.updateMatrixWorld(!0),G.projectionMatrix.copy(he.projectionMatrix),G.projectionMatrixInverse.copy(he.projectionMatrixInverse),G.isPerspectiveCamera&&(G.fov=Go*2*Math.atan(1/G.projectionMatrix.elements[5]),G.zoom=1)}this.getCamera=function(){return S},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function(G){l=G,f!==null&&(f.fixedFoveation=G),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=G)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(S)},this.getCameraTexture=function(G){return p[G]};let $=null;function W(G,he){if(h=he.getViewerPose(c||a),x=he,h!==null){let Z=h.views;d!==null&&(e.setRenderTargetFramebuffer(y,d.framebuffer),e.setRenderTarget(y));let ce=!1;Z.length!==S.cameras.length&&(S.cameras.length=0,ce=!0);for(let se=0;se<Z.length;se++){let me=Z[se],Ye=null;if(d!==null)Ye=d.getViewport(me);else{let Wt=u.getViewSubImage(f,me);Ye=Wt.viewport,se===0&&(e.setRenderTargetTextures(y,Wt.colorTexture,Wt.depthStencilTexture),e.setRenderTarget(y))}let je=B[se];je===void 0&&(je=new Sn,je.layers.enable(se),je.viewport=new Lt,B[se]=je),je.matrix.fromArray(me.transform.matrix),je.matrix.decompose(je.position,je.quaternion,je.scale),je.projectionMatrix.fromArray(me.projectionMatrix),je.projectionMatrixInverse.copy(je.projectionMatrix).invert(),je.viewport.set(Ye.x,Ye.y,Ye.width,Ye.height),se===0&&(S.matrix.copy(je.matrix),S.matrix.decompose(S.position,S.quaternion,S.scale)),ce===!0&&S.cameras.push(je)}let ee=s.enabledFeatures;if(ee&&ee.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&v){u=i.getBinding();let se=u.getDepthInformation(Z[0]);se&&se.isValid&&se.texture&&g.init(se,s.renderState)}if(ee&&ee.includes("camera-access")&&v){e.state.unbindTexture(),u=i.getBinding();for(let se=0;se<Z.length;se++){let me=Z[se].camera;if(me){let Ye=p[me];Ye||(Ye=new ia,p[me]=Ye);let je=u.getCameraImage(me);Ye.sourceTexture=je}}}}for(let Z=0;Z<w.length;Z++){let ce=E[Z],ee=w[Z];ce!==null&&ee!==void 0&&ee.update(ce,he,c||a)}$&&$(G,he),he.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:he}),x=null}let j=new bd;j.setAnimationLoop(W),this.setAnimationLoop=function(G){$=G},this.dispose=function(){}}},J_=new Pt,Dd=new rt;Dd.set(-1,0,0,0,1,0,0,0,1);function K_(n,e){function t(g,p){g.matrixAutoUpdate===!0&&g.updateMatrix(),p.value.copy(g.matrix)}function i(g,p){p.color.getRGB(g.fogColor.value,Ph(n)),p.isFog?(g.fogNear.value=p.near,g.fogFar.value=p.far):p.isFogExp2&&(g.fogDensity.value=p.density)}function s(g,p,M,T,y){p.isNodeMaterial?p.uniformsNeedUpdate=!1:p.isMeshBasicMaterial?r(g,p):p.isMeshLambertMaterial?(r(g,p),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)):p.isMeshToonMaterial?(r(g,p),u(g,p)):p.isMeshPhongMaterial?(r(g,p),h(g,p),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)):p.isMeshStandardMaterial?(r(g,p),f(g,p),p.isMeshPhysicalMaterial&&d(g,p,y)):p.isMeshMatcapMaterial?(r(g,p),x(g,p)):p.isMeshDepthMaterial?r(g,p):p.isMeshDistanceMaterial?(r(g,p),v(g,p)):p.isMeshNormalMaterial?r(g,p):p.isLineBasicMaterial?(a(g,p),p.isLineDashedMaterial&&o(g,p)):p.isPointsMaterial?l(g,p,M,T):p.isSpriteMaterial?c(g,p):p.isShadowMaterial?(g.color.value.copy(p.color),g.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(g,p){g.opacity.value=p.opacity,p.color&&g.diffuse.value.copy(p.color),p.emissive&&g.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(g.map.value=p.map,t(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.bumpMap&&(g.bumpMap.value=p.bumpMap,t(p.bumpMap,g.bumpMapTransform),g.bumpScale.value=p.bumpScale,p.side===xn&&(g.bumpScale.value*=-1)),p.normalMap&&(g.normalMap.value=p.normalMap,t(p.normalMap,g.normalMapTransform),g.normalScale.value.copy(p.normalScale),p.side===xn&&g.normalScale.value.negate()),p.displacementMap&&(g.displacementMap.value=p.displacementMap,t(p.displacementMap,g.displacementMapTransform),g.displacementScale.value=p.displacementScale,g.displacementBias.value=p.displacementBias),p.emissiveMap&&(g.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,g.emissiveMapTransform)),p.specularMap&&(g.specularMap.value=p.specularMap,t(p.specularMap,g.specularMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest);let M=e.get(p),T=M.envMap,y=M.envMapRotation;T&&(g.envMap.value=T,g.envMapRotation.value.setFromMatrix4(J_.makeRotationFromEuler(y)).transpose(),T.isCubeTexture&&T.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(Dd),g.reflectivity.value=p.reflectivity,g.ior.value=p.ior,g.refractionRatio.value=p.refractionRatio),p.lightMap&&(g.lightMap.value=p.lightMap,g.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,g.lightMapTransform)),p.aoMap&&(g.aoMap.value=p.aoMap,g.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,g.aoMapTransform))}function a(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,p.map&&(g.map.value=p.map,t(p.map,g.mapTransform))}function o(g,p){g.dashSize.value=p.dashSize,g.totalSize.value=p.dashSize+p.gapSize,g.scale.value=p.scale}function l(g,p,M,T){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.size.value=p.size*M,g.scale.value=T*.5,p.map&&(g.map.value=p.map,t(p.map,g.uvTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function c(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.rotation.value=p.rotation,p.map&&(g.map.value=p.map,t(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function h(g,p){g.specular.value.copy(p.specular),g.shininess.value=Math.max(p.shininess,1e-4)}function u(g,p){p.gradientMap&&(g.gradientMap.value=p.gradientMap)}function f(g,p){g.metalness.value=p.metalness,p.metalnessMap&&(g.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,g.metalnessMapTransform)),g.roughness.value=p.roughness,p.roughnessMap&&(g.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,g.roughnessMapTransform)),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)}function d(g,p,M){g.ior.value=p.ior,p.diffuseRoughness>0&&(g.diffuseRoughness.value=p.diffuseRoughness,p.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=p.diffuseRoughnessMap,t(p.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),p.sheen>0&&(g.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),g.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(g.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,g.sheenColorMapTransform)),p.sheenRoughnessMap&&(g.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,g.sheenRoughnessMapTransform))),p.clearcoat>0&&(g.clearcoat.value=p.clearcoat,g.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(g.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,g.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(g.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===xn&&g.clearcoatNormalScale.value.negate())),p.dispersion>0&&(g.dispersion.value=p.dispersion),p.retroreflectivity>0&&(g.retroreflectivity.value=p.retroreflectivity),p.iridescence>0&&(g.iridescence.value=p.iridescence,g.iridescenceIOR.value=p.iridescenceIOR,g.iridescenceThicknessMinimum.value=p.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=p.iridescenceThicknessMaximum,p.iridescenceMap&&(g.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,g.iridescenceMapTransform)),p.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),p.transmission>0&&(g.transmission.value=p.transmission,g.transmissionSamplerMap.value=M.texture,g.transmissionSamplerSize.value.set(M.width,M.height),p.transmissionMap&&(g.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,g.transmissionMapTransform)),g.thickness.value=p.thickness,p.thicknessMap&&(g.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=p.attenuationDistance,g.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(g.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(g.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=p.specularIntensity,g.specularColor.value.copy(p.specularColor),p.specularColorMap&&(g.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,g.specularColorMapTransform)),p.specularIntensityMap&&(g.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,g.specularIntensityMapTransform))}function x(g,p){p.matcap&&(g.matcap.value=p.matcap)}function v(g,p){let M=e.get(p).light;g.referencePosition.value.setFromMatrixPosition(M.matrixWorld),g.nearDistance.value=M.shadow.camera.near,g.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function $_(n,e,t,i){let s={},r={};function a(M,T){let y=T.program;i.uniformBlockBinding(M,y,s[M.id])}function o(M,T){let y=s[M.id];y===void 0&&(x(M),y=l(M),s[M.id]=y,M.addEventListener("dispose",g));let w=T.program;i.updateUBOMapping(M,w);let E=e.render.frame;r[M.id]!==E&&(c(M),r[M.id]=E)}function l(M){let T=n.createBuffer(),y=M.__size,w=M.usage;return n.bindBuffer(n.UNIFORM_BUFFER,T),n.bufferData(n.UNIFORM_BUFFER,y,w),n.bindBuffer(n.UNIFORM_BUFFER,null),T}function c(M){let T=s[M.id],y=M.uniforms,w=M.__cache;n.bindBuffer(n.UNIFORM_BUFFER,T);for(let E=0,m=y.length;E<m;E++){let A=y[E];if(Array.isArray(A))for(let _=0,P=A.length;_<P;_++)h(A[_],E,_,w);else h(A,E,0,w)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function h(M,T,y,w){if(f(M,T,y,w)===!0){let E=M.__offset,m=M.value;if(Array.isArray(m)){let A=0;for(let _=0;_<m.length;_++){let P=m[_],U=v(P,!0);u(P,M.__data,A),A+=U.storage/Float32Array.BYTES_PER_ELEMENT}}else u(m,M.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,E,M.__data)}}function u(M,T,y){typeof M=="number"||typeof M=="boolean"?T[y]=M:M.isMatrix3?(T[y]=M.elements[0],T[y+1]=M.elements[1],T[y+2]=M.elements[2],T[y+3]=0,T[y+4]=M.elements[3],T[y+5]=M.elements[4],T[y+6]=M.elements[5],T[y+7]=0,T[y+8]=M.elements[6],T[y+9]=M.elements[7],T[y+10]=M.elements[8],T[y+11]=0):ArrayBuffer.isView(M)?T.set(M.subarray(0,T.length-y),y):M.toArray(T,y)}function f(M,T,y,w){let E=M.value,m=T+"_"+y;if(Array.isArray(E)){w[m]===void 0&&(w[m]=[]);let A=w[m],_=!1;for(let P=0;P<E.length;P++)d(E[P],A,P)===!0&&(_=!0);return _}return d(E,w,m)}function d(M,T,y){if(T[y]===void 0)return typeof M=="number"||typeof M=="boolean"?T[y]=M:ArrayBuffer.isView(M)?T[y]=M.slice():T[y]=M.clone(),!0;{let w=T[y];if(typeof M=="number"||typeof M=="boolean"){if(w!==M)return T[y]=M,!0}else{if(ArrayBuffer.isView(M))return!0;if(w.equals(M)===!1)return w.copy(M),!0}}return!1}function x(M){let T=M.uniforms,y=0,w=16;for(let m=0,A=T.length;m<A;m++){let _=Array.isArray(T[m])?T[m]:[T[m]];for(let P=0,U=_.length;P<U;P++){let B=_[P],S=Array.isArray(B.value)?B.value:[B.value],C=Array.isArray(T[m])||Array.isArray(B.value),F=y;for(let O=0,V=S.length;O<V;O++){let z=S[O],L=v(z,C),$=y%w,W=$%L.boundary,j=$+W;y+=W,j!==0&&w-j<L.storage&&(y+=w-j),O===0&&(F=y),y+=L.storage}let D=B.type==="int"?Int32Array:B.type==="uint"?Uint32Array:Float32Array;B.__data=new D((y-F)/Float32Array.BYTES_PER_ELEMENT),B.__offset=F}}let E=y%w;return E>0&&(y+=w-E),M.__size=y,M.__cache={},this}function v(M,T){let y={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(y.boundary=4,y.storage=4):M.isVector2?(y.boundary=8,y.storage=8):M.isVector3||M.isColor?(y.boundary=16,y.storage=12):M.isVector4?(y.boundary=16,y.storage=16):M.isMatrix3?(y.boundary=16,y.storage=48):M.isMatrix4?(y.boundary=16,y.storage=64):M.isTexture?nt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(M)?(y.boundary=16,y.storage=M.byteLength):nt("WebGLRenderer: Unsupported uniform value type.",M),T===!0&&(y.boundary=16,y.storage=Math.ceil(y.storage/16)*16),y}function g(M){let T=M.target;T.removeEventListener("dispose",g),n.deleteBuffer(s[T.id]),delete s[T.id],delete r[T.id]}function p(){for(let M in s)n.deleteBuffer(s[M]);s={},r={}}return{bind:a,update:o,dispose:p}}var j_=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),wi=null;function Q_(){return wi===null&&(wi=new jr(j_,16,16,hs,ti),wi.name="DFG_LUT",wi.minFilter=Rn,wi.magFilter=Rn,wi.wrapS=ui,wi.wrapT=ui,wi.generateMipmaps=!1,wi.needsUpdate=!0),wi}var tc=class{constructor(e={}){let{canvas:t=qf(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1,outputBufferType:d=In}=e;this.isWebGLRenderer=!0;let x;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");x=i.getContextAttributes().alpha}else x=a;let v=d,g=new Set([xl,gl,ml]),p=new Set([In,ei,xr,As,fl,dl]),M=new Uint32Array(4),T=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[],intensity:[]},w=null,E=null,m=[],A=[],_=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Si,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let P=this,U=!1,B=null,S=null,C=null,F=null;this._outputColorSpace=en;let D=0,O=0,V=null,z=-1,L=null,$=new Lt,W=new Lt,j=null,G=new Ze(0),he=0,Z=t.width,ce=t.height,ee=1,ie=null,de=null,se=new Lt(0,0,Z,ce),me=new Lt(0,0,Z,ce),Ye=!1,je=new es,Wt=new qo,ht=!1,ft=!1,At=new Pt,an=new X,wt=new Lt,ue={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},re=!1;function ge(){return V===null?ee:1}let N=i;function ze(R,H){return t.getContext(R,H)}let ot,Qe,be,lt,Ve,Ke,I,b,J,_e,q,pe,ye,ne,ae,Re,Be,k,oe,Me,Te,Ie,Le;try{let R={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"188"}`),t.addEventListener("webglcontextlost",dt,!1),t.addEventListener("webglcontextrestored",Xe,!1),t.addEventListener("webglcontextcreationerror",De,!1),N===null){let H="webgl2";if(N=ze(H,R),N===null)throw ze(H)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}it()}catch(R){throw t.removeEventListener("webglcontextlost",dt,!1),t.removeEventListener("webglcontextrestored",Xe,!1),t.removeEventListener("webglcontextcreationerror",De,!1),tt("WebGLRenderer: "+R.message),R}function it(){ot=new hx(N),ot.init(),Te=new q_(N,ot),Qe=new Qg(N,ot,e,Te),be=new W_(N,ot),Qe.reversedDepthBuffer&&f&&be.buffers.depth.setReversed(!0),S=N.createFramebuffer(),C=N.createFramebuffer(),F=N.createFramebuffer(),lt=new dx(N),Ve=new P_,Ke=new X_(N,ot,be,Ve,Qe,Te,lt),I=new cx(P),b=new fm(N),Ie=new $g(N,b),J=new ux(N,b,lt,Ie),_e=new mx(N,J,b,Ie,lt),k=new px(N,Qe,Ke),ae=new ex(Ve),q=new C_(P,I,ot,Qe,Ie,ae),pe=new K_(P,Ve),ye=new L_,ne=new B_(ot),Be=new Kg(P,I,be,_e,x,l),Re=new H_(P,_e,Qe),Le=new $_(N,lt,Qe,be),oe=new jg(N,ot,lt),Me=new fx(N,ot,lt),lt.programs=q.programs,P.capabilities=Qe,P.extensions=ot,P.properties=Ve,P.renderLists=ye,P.shadowMap=Re,P.state=be,P.info=lt}v!==In&&(_=new xx(v,t.width,t.height,o,s,r));let Se=new Wh(P,N);this.xr=Se,this.getContext=function(){return N},this.getContextAttributes=function(){return N.getContextAttributes()},this.forceContextLoss=function(){let R=ot.get("WEBGL_lose_context");R&&R.loseContext()},this.forceContextRestore=function(){let R=ot.get("WEBGL_lose_context");R&&R.restoreContext()},this.getPixelRatio=function(){return ee},this.setPixelRatio=function(R){R===void 0||R===ee||(ee=R,this.setSize(Z,ce,!1))},this.getSize=function(R){return R.set(Z,ce)},this.setSize=function(R,H,te=!0){if(Se.isPresenting){nt("WebGLRenderer: Can't change size while VR device is presenting.");return}Z=R,ce=H,t.width=Math.floor(R*ee),t.height=Math.floor(H*ee),te===!0&&(t.style.width=R+"px",t.style.height=H+"px"),_!==null&&_.setSize(t.width,t.height),this.setViewport(0,0,R,H)},this.getDrawingBufferSize=function(R){return R.set(Z*ee,ce*ee).floor()},this.setDrawingBufferSize=function(R,H,te){Z=R,ce=H,ee=te,t.width=Math.floor(R*te),t.height=Math.floor(H*te),_!==null&&_.setSize(t.width,t.height),this.setViewport(0,0,R,H)},this.setEffects=function(R){if(v===In){tt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(R){for(let H=0;H<R.length;H++)if(R[H].isOutputPass===!0){nt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}_.setEffects(R||[])},this.getCurrentViewport=function(R){return R.copy($)},this.getViewport=function(R){return R.copy(se)},this.setViewport=function(R,H,te,K){R.isVector4?se.set(R.x,R.y,R.z,R.w):se.set(R,H,te,K),be.viewport($.copy(se).multiplyScalar(ge()).round())},this.getScissor=function(R){return R.copy(me)},this.setScissor=function(R,H,te,K){R.isVector4?me.set(R.x,R.y,R.z,R.w):me.set(R,H,te,K),be.scissor(W.copy(me).multiplyScalar(ge()).round())},this.getScissorTest=function(){return Ye},this.setScissorTest=function(R){be.setScissorTest(Ye=R)},this.setOpaqueSort=function(R){ie=R},this.setTransparentSort=function(R){de=R},this.getClearColor=function(R){return R.copy(Be.getClearColor())},this.setClearColor=function(){Be.setClearColor(...arguments)},this.getClearAlpha=function(){return Be.getClearAlpha()},this.setClearAlpha=function(){Be.setClearAlpha(...arguments)},this.clear=function(R=!0,H=!0,te=!0){let K=0;if(R){let Q=!1;if(V!==null){let Ce=V.texture.format;Q=g.has(Ce)}if(Q){let Ce=V.texture.type,ke=p.has(Ce),Pe=Be.getClearColor(),Ue=Be.getClearAlpha(),$e=Pe.r,st=Pe.g,yt=Pe.b;ke?(M[0]=$e,M[1]=st,M[2]=yt,M[3]=Ue,N.clearBufferuiv(N.COLOR,0,M)):(T[0]=$e,T[1]=st,T[2]=yt,T[3]=Ue,N.clearBufferiv(N.COLOR,0,T))}else K|=N.COLOR_BUFFER_BIT}H&&(K|=N.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),te&&(K|=N.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),K!==0&&N.clear(K)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(R){R.setRenderer(this),B=R},this.dispose=function(){t.removeEventListener("webglcontextlost",dt,!1),t.removeEventListener("webglcontextrestored",Xe,!1),t.removeEventListener("webglcontextcreationerror",De,!1),_!==null&&_.dispose(),Be.dispose(),ye.dispose(),ne.dispose(),Ke.dispose(),Ve.dispose(),I.dispose(),_e.dispose(),J.dispose(),Ie.dispose(),Le.dispose(),q.dispose(),Se.dispose(),Se.removeEventListener("sessionstart",ru),Se.removeEventListener("sessionend",au),us.stop()};function dt(R){R.preventDefault(),Wr("WebGLRenderer: Context Lost."),U=!0}function Xe(){Wr("WebGLRenderer: Context Restored."),U=!1;let R=lt.autoReset,H=Re.enabled,te=Re.autoUpdate,K=Re.needsUpdate,Q=Re.type;it(),lt.autoReset=R,Re.enabled=H,Re.autoUpdate=te,Re.needsUpdate=K,Re.type=Q}function De(R){tt("WebGLRenderer: A WebGL context could not be created. Reason: ",R.statusMessage)}function pt(R){let H=R.target;H.removeEventListener("dispose",pt),nn(H)}function nn(R){Xn(R),Ve.remove(R)}function Xn(R){let H=Ve.get(R).programs;H!==void 0&&(H.forEach(function(te){q.releaseProgram(te)}),(R.isShaderMaterial||R.isNodeMaterial)&&q.releaseShaderCache(R))}this.renderBufferDirect=function(R,H,te,K,Q,Ce){H===null&&(H=ue);let ke=Q.isMesh&&Q.matrixWorld.determinantAffine()<0,Pe=Mp(R,H,te,K,Q);be.setMaterial(K,ke);let Ue=te.index,$e=1;if(K.wireframe===!0){if(Ue=J.getWireframeAttribute(te),Ue===void 0)return;$e=2}let st=te.drawRange,yt=te.attributes.position,We=st.start*$e,vt=(st.start+st.count)*$e;Ce!==null&&(We=Math.max(We,Ce.start*$e),vt=Math.min(vt,(Ce.start+Ce.count)*$e)),Ue!==null?(We=Math.max(We,0),vt=Math.min(vt,Ue.count)):yt!=null&&(We=Math.max(We,0),vt=Math.min(vt,yt.count));let jt=vt-We;if(jt<0||jt===1/0)return;Ie.setup(Q,K,Pe,te,Ue);let Ft,Dt=oe;if(Ue!==null&&(Ft=b.get(Ue),Dt=Me,Dt.setIndex(Ft)),Q.isMesh)K.wireframe===!0?(be.setLineWidth(K.wireframeLinewidth*ge()),Dt.setMode(N.LINES)):Dt.setMode(N.TRIANGLES);else if(Q.isLine){let _n=K.linewidth;_n===void 0&&(_n=1),be.setLineWidth(_n*ge()),Q.isLineSegments?Dt.setMode(N.LINES):Q.isLineLoop?Dt.setMode(N.LINE_LOOP):Dt.setMode(N.LINE_STRIP)}else Q.isPoints?Dt.setMode(N.POINTS):Q.isSprite&&Dt.setMode(N.TRIANGLES);if(Q.isBatchedMesh)if(ot.get("WEBGL_multi_draw"))Dt.renderMultiDraw(Q._multiDrawStarts,Q._multiDrawCounts,Q._multiDrawCount);else{let _n=Q._multiDrawStarts,Ge=Q._multiDrawCounts,Tn=Q._multiDrawCount,Et=Ue?b.get(Ue).bytesPerElement:1,fs=Ve.get(K).currentProgram.getUniforms();for(let vn=0;vn<Tn;vn++)fs.setValue(N,"_gl_DrawID",vn),Dt.render(_n[vn]/Et,Ge[vn])}else if(Q.isInstancedMesh)Dt.renderInstances(We,jt,Q.count);else if(te.isInstancedBufferGeometry){let _n=te._maxInstanceCount!==void 0?te._maxInstanceCount:1/0,Ge=Math.min(te.instanceCount,_n);Dt.renderInstances(We,jt,Ge)}else Dt.render(We,jt)};function su(R,H,te,K){B!==null&&R.isNodeMaterial&&B.setObject(K,R),ht===!0&&ae.setState(R,te,!1),R.transparent===!0&&R.side===ln&&R.forceSinglePass===!1?(R.side=xn,R.needsUpdate=!0,Ar(R,H,K),R.side=as,R.needsUpdate=!0,Ar(R,H,K),R.side=ln):Ar(R,H,K)}this.compile=function(R,H,te=null){te===null&&(te=R),B!==null&&B.renderStart(R,H,te),E=ne.get(te),E.init(H),A.push(E),te.traverseVisible(function(Q){Q.isLight&&Q.layers.test(H.layers)&&(E.pushLight(Q),Q.castShadow&&E.pushShadow(Q))}),R!==te&&R.traverseVisible(function(Q){Q.isLight&&Q.layers.test(H.layers)&&(E.pushLight(Q),Q.castShadow&&E.pushShadow(Q))}),E.setupLights(),B!==null&&B.updateLights(E.state.lightsArray),ft=this.localClippingEnabled,ht=ae.init(this.clippingPlanes,ft),ht===!0&&ae.setGlobalState(this.clippingPlanes,H),B!==null&&Re.render(E.state.shadowsArray,te,H);let K=new Set;return R.traverse(function(Q){if(!(Q.isMesh||Q.isPoints||Q.isLine||Q.isSprite))return;let Ce=Q.material;if(Ce)if(Array.isArray(Ce))for(let ke=0;ke<Ce.length;ke++){let Pe=Ce[ke];su(Pe,te,H,Q),K.add(Pe)}else su(Ce,te,H,Q),K.add(Ce)}),E=A.pop(),B!==null&&B.renderEnd(),K},this.compileAsync=function(R,H,te=null){let K=this.compile(R,H,te);return new Promise(Q=>{function Ce(){if(K.forEach(function(ke){let Ue=Ve.get(ke).currentProgram;(Ue===void 0||Ue.isReady())&&K.delete(ke)}),K.size===0){Q(R);return}setTimeout(Ce,10)}ot.get("KHR_parallel_shader_compile")!==null?Ce():setTimeout(Ce,10)})};let _c=null;function vp(R){_c&&_c(R)}function ru(){us.stop()}function au(){us.start()}let us=new bd;us.setAnimationLoop(vp),typeof self<"u"&&us.setContext(self),this.setAnimationLoop=function(R){_c=R,Se.setAnimationLoop(R),R===null?us.stop():us.start()},Se.addEventListener("sessionstart",ru),Se.addEventListener("sessionend",au),this.render=function(R,H){if(H!==void 0&&H.isCamera!==!0){tt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(U===!0)return;B!==null&&B.renderStart(R,H);let te=Se.enabled===!0&&Se.isPresenting===!0,K=_!==null&&(V===null||te)&&_.begin(P,V);if(R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),H.parent===null&&H.matrixWorldAutoUpdate===!0&&H.updateMatrixWorld(),Se.enabled===!0&&Se.isPresenting===!0&&(_===null||_.isCompositing()===!1)&&(Se.cameraAutoUpdate===!0&&Se.updateCamera(H),H=Se.getCamera()),R.isScene===!0&&R.onBeforeRender(P,R,H,V),E=ne.get(R,A.length),E.init(H),E.state.textureUnits=Ke.getTextureUnits(),A.push(E),At.multiplyMatrices(H.projectionMatrix,H.matrixWorldInverse),H.isArrayCamera?Wt.setFromArrayCamera(H):je.setFromProjectionMatrix(At,Vn,H.reversedDepth),ft=this.localClippingEnabled,ht=ae.init(this.clippingPlanes,ft),w=ye.get(R,m.length),w.init(),m.push(w),this.info.render.frame++,Se.enabled===!0&&Se.isPresenting===!0){let ke=P.xr.getDepthSensingMesh();ke!==null&&vc(ke,H,-1/0,P.sortObjects)}vc(R,H,0,P.sortObjects),w.finish(),B!==null&&B.updateLights(E.state.lightsArray),P.sortObjects===!0&&w.sort(ie,de),re=Se.enabled===!1||Se.isPresenting===!1||Se.hasDepthSensing()===!1,re&&Be.addToRenderList(w,R),this.info.autoReset===!0&&this.info.reset(),ht===!0&&ae.beginShadows();let Q=E.state.shadowsArray;if(Re.render(Q,R,H),ht===!0&&ae.endShadows(),(K&&_.hasRenderPass())===!1){let ke=w.opaque,Pe=w.transmissive;if(E.setupLights(),H.isArrayCamera){let Ue=H.cameras;if(Pe.length>0)for(let $e=0,st=Ue.length;$e<st;$e++){let yt=Ue[$e];lu(ke,Pe,R,yt)}re&&Be.render(R);for(let $e=0,st=Ue.length;$e<st;$e++){let yt=Ue[$e];ou(w,R,yt,yt.viewport)}}else Pe.length>0&&lu(ke,Pe,R,H),re&&Be.render(R),ou(w,R,H)}V!==null&&O===0&&(Ke.updateMultisampleRenderTarget(V),Ke.updateRenderTargetMipmap(V)),K&&_.end(P),R.isScene===!0&&R.onAfterRender(P,R,H),Ie.resetDefaultState(),z=-1,L=null,A.pop(),A.length>0?(E=A[A.length-1],Ke.setTextureUnits(E.state.textureUnits),ht===!0&&ae.setGlobalState(P.clippingPlanes,E.state.camera)):E=null,m.pop(),m.length>0?w=m[m.length-1]:w=null,B!==null&&B.renderEnd()};function vc(R,H,te,K){if(R.visible===!1)return;if(R.layers.test(H.layers)){if(R.isGroup)te=R.renderOrder;else if(R.isLOD)R.autoUpdate===!0&&R.update(H);else if(R.isLight)E.pushLight(R),R.castShadow&&E.pushShadow(R);else if(R.isSprite){let ke=H.isArrayCamera?Wt:je;if(!R.frustumCulled||R.intersectsFrustum(ke)){K&&wt.setFromMatrixPosition(R.matrixWorld).applyMatrix4(At);let Pe=_e.update(R),Ue=R.material;Ue.visible&&w.push(R,Pe,Ue,te,wt.z,null,H)}}else if(R.isMesh||R.isLine||R.isPoints){let ke=H.isArrayCamera?Wt:je;if(!R.frustumCulled||R.intersectsFrustum(ke)){let Pe=_e.update(R),Ue=R.material;if(K&&(R.boundingSphere!==void 0?(R.boundingSphere===null&&R.computeBoundingSphere(),wt.copy(R.boundingSphere.center)):(Pe.boundingSphere===null&&Pe.computeBoundingSphere(),wt.copy(Pe.boundingSphere.center)),wt.applyMatrix4(R.matrixWorld).applyMatrix4(At)),Array.isArray(Ue)){let $e=Pe.groups;for(let st=0,yt=$e.length;st<yt;st++){let We=$e[st],vt=Ue[We.materialIndex];vt&&vt.visible&&w.push(R,Pe,vt,te,wt.z,We,H)}}else Ue.visible&&w.push(R,Pe,Ue,te,wt.z,null,H)}}}let Ce=R.children;for(let ke=0,Pe=Ce.length;ke<Pe;ke++)vc(Ce[ke],H,te,K)}function ou(R,H,te,K){let{opaque:Q,transmissive:Ce,transparent:ke}=R;E.setupLightsView(te),ht===!0&&ae.setGlobalState(P.clippingPlanes,te),K&&be.viewport($.copy(K)),Q.length>0&&Va(Q,H,te),Ce.length>0&&Va(Ce,H,te),ke.length>0&&Va(ke,H,te),be.buffers.depth.setTest(!0),be.buffers.depth.setMask(!0),be.buffers.color.setMask(!0),be.setPolygonOffset(!1)}function lu(R,H,te,K){if((te.isScene===!0?te.overrideMaterial:null)!==null)return;if(E.state.transmissionRenderTarget[K.id]===void 0){let We=ot.has("EXT_color_buffer_half_float")||ot.has("EXT_color_buffer_float");E.state.transmissionRenderTarget[K.id]=new Un(1,1,{generateMipmaps:!0,type:We?ti:In,minFilter:Ts,samples:Math.max(4,Qe.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Mt.workingColorSpace})}let Ce=E.state.transmissionRenderTarget[K.id],ke=K.viewport||$;Ce.setSize(ke.z*P.transmissionResolutionScale,ke.w*P.transmissionResolutionScale);let Pe=P.getRenderTarget(),Ue=P.getActiveCubeFace(),$e=P.getActiveMipmapLevel();P.setRenderTarget(Ce),P.getClearColor(G),he=P.getClearAlpha(),he<1&&P.setClearColor(16777215,.5),P.clear(),re&&Be.render(te);let st=P.toneMapping;P.toneMapping=Si;let yt=K.viewport;if(K.viewport!==void 0&&(K.viewport=void 0),E.setupLightsView(K),ht===!0&&ae.setGlobalState(P.clippingPlanes,K),Va(R,te,K),Ke.updateMultisampleRenderTarget(Ce),Ke.updateRenderTargetMipmap(Ce),ot.has("WEBGL_multisampled_render_to_texture")===!1){let We=!1;for(let vt=0,jt=H.length;vt<jt;vt++){let Ft=H[vt],{object:Dt,geometry:_n,material:Ge,group:Tn}=Ft;if(Ge.side===ln&&Dt.layers.test(K.layers)){let Et=Ge.side;Ge.side=xn,Ge.needsUpdate=!0,cu(Dt,te,K,_n,Ge,Tn),Ge.side=Et,Ge.needsUpdate=!0,We=!0}}We===!0&&(Ke.updateMultisampleRenderTarget(Ce),Ke.updateRenderTargetMipmap(Ce))}P.setRenderTarget(Pe,Ue,$e),P.setClearColor(G,he),yt!==void 0&&(K.viewport=yt),P.toneMapping=st}function Va(R,H,te){let K=H.isScene===!0?H.overrideMaterial:null;for(let Q=0,Ce=R.length;Q<Ce;Q++){let ke=R[Q],{object:Pe,geometry:Ue,group:$e}=ke,st=ke.material;st.allowOverride===!0&&K!==null&&(st=K),Pe.layers.test(te.layers)&&cu(Pe,H,te,Ue,st,$e)}}function cu(R,H,te,K,Q,Ce){B!==null&&Q.isNodeMaterial&&B.setObject(R,Q),R.onBeforeRender(P,H,te,K,Q,Ce),R.modelViewMatrix.multiplyMatrices(te.matrixWorldInverse,R.matrixWorld),R.normalMatrix.getNormalMatrix(R.modelViewMatrix),Q.onBeforeRender(P,H,te,K,R,Ce),Q.transparent===!0&&Q.side===ln&&Q.forceSinglePass===!1?(Q.side=xn,Q.needsUpdate=!0,P.renderBufferDirect(te,H,K,Q,R,Ce),Q.side=as,Q.needsUpdate=!0,P.renderBufferDirect(te,H,K,Q,R,Ce),Q.side=ln):P.renderBufferDirect(te,H,K,Q,R,Ce),R.onAfterRender(P,H,te,K,Q,Ce)}function hu(R){let H=0;for(let te of R)te.texture!==null&&H++;return H}function Ar(R,H,te){H.isScene!==!0&&(H=ue);let K=Ve.get(R),Q=E.state.lights,Ce=E.state.shadowsArray,ke=Q.state.version,Pe=q.getParameters(R,Q.state,Ce,H,te,E.state.lightProbeGridArray),Ue=q.getProgramCacheKey(Pe),$e=K.programs;K.environment=R.isMeshStandardMaterial||R.isMeshLambertMaterial||R.isMeshPhongMaterial?H.environment:null,K.fog=H.fog;let st=R.isMeshStandardMaterial||R.isMeshLambertMaterial&&!R.envMap||R.isMeshPhongMaterial&&!R.envMap;K.envMap=I.get(R.envMap||K.environment,st),K.envMapRotation=K.environment!==null&&R.envMap===null?H.environmentRotation:R.envMapRotation,$e===void 0&&(R.addEventListener("dispose",pt),$e=new Map,K.programs=$e,K.programVariants=new Map);let yt=$e.get(Ue);if(yt!==void 0){if(K.currentProgram===yt&&K.lightsStateVersion===ke)return fu(R,Pe),yt}else Pe.uniforms=q.getUniforms(R),B!==null&&R.isNodeMaterial&&B.build(R,te,Pe),R.onBeforeCompile(Pe,P),yt=q.acquireProgram(Pe,Ue),$e.set(Ue,yt),K.uniforms=Pe.uniforms;let We=K.uniforms;return(!R.isShaderMaterial&&!R.isRawShaderMaterial||R.clipping===!0)&&(We.clippingPlanes=ae.uniform),fu(R,Pe),K.needsLights=bp(R),K.lightsStateVersion=ke,K.needsLights&&(We.ambientLightColor.value=Q.state.ambient,We.sunLights.value=Q.state.sun,We.sunLightShadows.value=Q.state.sunShadow,We.directionalLights.value=Q.state.directional,We.directionalLightShadows.value=Q.state.directionalShadow,We.spotLights.value=Q.state.spot,We.spotLightShadows.value=Q.state.spotShadow,We.rectAreaLights.value=Q.state.rectArea,We.ltc_1.value=Q.state.rectAreaLTC1,We.ltc_2.value=Q.state.rectAreaLTC2,We.pointLights.value=Q.state.point,We.pointLightShadows.value=Q.state.pointShadow,We.hemisphereLights.value=Q.state.hemi,We.sunShadowMatrix.value=Q.state.sunShadowMatrix,We.sunShadowCascade.value=Q.state.sunShadowCascade,We.directionalShadowMatrix.value=Q.state.directionalShadowMatrix,We.spotLightMatrix.value=Q.state.spotLightMatrix,We.spotLightMap.value=Q.state.spotLightMap,We.pointShadowMatrix.value=Q.state.pointShadowMatrix),K.numLightProbeGrids=hu(E.state.lightProbeGridArray),K.currentProgram=yt,K.uniformsList=null,yt}function yp(R,H,te,K,Q){let Ce=Ve.get(R),ke=Ce.currentProgram.id+","+K+","+Q,Pe=Ce.programVariants.get(ke);return Pe===void 0?(Pe=Ar(R,H,te),Ce.programVariants.set(ke,Pe)):(Ce.currentProgram=Pe,Ce.uniformsList=null,Ce.outputColorSpace=K,Ce.toneMapping=Q),Pe}function uu(R){if(R.uniformsList===null){let H=R.currentProgram.getUniforms();R.uniformsList=vr.seqWithValue(H.seq,R.uniforms)}return R.uniformsList}function fu(R,H){let te=Ve.get(R);te.outputColorSpace=H.outputColorSpace,te.batching=H.batching,te.batchingColor=H.batchingColor,te.instancing=H.instancing,te.instancingColor=H.instancingColor,te.instancingMorph=H.instancingMorph,te.skinning=H.skinning,te.morphTargets=H.morphTargets,te.morphNormals=H.morphNormals,te.morphColors=H.morphColors,te.morphTargetsCount=H.morphTargetsCount,te.numClippingPlanes=H.numClippingPlanes,te.numIntersection=H.numClipIntersection,te.vertexAlphas=H.vertexAlphas,te.vertexTangents=H.vertexTangents,te.toneMapping=H.toneMapping}function Mp(R,H,te,K,Q){H.isScene!==!0&&(H=ue),Ke.resetTextureUnits();let Ce=H.fog,ke=K.isMeshStandardMaterial||K.isMeshLambertMaterial||K.isMeshPhongMaterial?H.environment:null,Pe=V===null?P.outputColorSpace:V.isXRRenderTarget===!0?V.texture.colorSpace:Mt.workingColorSpace,Ue=K.isMeshStandardMaterial||K.isMeshLambertMaterial&&!K.envMap||K.isMeshPhongMaterial&&!K.envMap,$e=I.get(K.envMap||ke,Ue),st=K.vertexColors===!0&&!!te.attributes.color&&te.attributes.color.itemSize===4,yt=!!te.attributes.tangent&&(!!K.normalMap||K.anisotropy>0),We=!!te.morphAttributes.position,vt=!!te.morphAttributes.normal,jt=!!te.morphAttributes.color,Ft=Si;K.toneMapped&&(V===null||V.isXRRenderTarget===!0)&&(Ft=P.toneMapping);let Dt=te.morphAttributes.position||te.morphAttributes.normal||te.morphAttributes.color,_n=Dt!==void 0?Dt.length:0,Ge=Ve.get(K),Tn=E.state.lights;if(ht===!0&&(ft===!0||R!==L)){let zt=R===L&&K.id===z;ae.setState(K,R,zt)}let Et=!1,fs=!1;K.version===Ge.__version?Ge.needsLights&&Ge.lightsStateVersion!==Tn.state.version||Q.isBatchedMesh&&Ge.batching===!1||!Q.isBatchedMesh&&Ge.batching===!0||Q.isBatchedMesh&&Ge.batchingColor===!0&&Q._colorsTexture===null||Q.isBatchedMesh&&Ge.batchingColor===!1&&Q._colorsTexture!==null||Q.isInstancedMesh&&Ge.instancing===!1||!Q.isInstancedMesh&&Ge.instancing===!0||Q.isSkinnedMesh&&Ge.skinning===!1||!Q.isSkinnedMesh&&Ge.skinning===!0||Q.isInstancedMesh&&Ge.instancingColor===!0&&Q.instanceColor===null||Q.isInstancedMesh&&Ge.instancingColor===!1&&Q.instanceColor!==null||Q.isInstancedMesh&&Ge.instancingMorph===!0&&Q.morphTexture===null||Q.isInstancedMesh&&Ge.instancingMorph===!1&&Q.morphTexture!==null||Ge.envMap!==$e||K.fog===!0&&Ge.fog!==Ce||Ge.numClippingPlanes!==void 0&&(Ge.numClippingPlanes!==ae.numPlanes||Ge.numIntersection!==ae.numIntersection)||Ge.vertexAlphas!==st||Ge.vertexTangents!==yt||Ge.morphTargets!==We||Ge.morphNormals!==vt||Ge.morphColors!==jt||Ge.morphTargetsCount!==_n||Ge.numLightProbeGrids!==hu(E.state.lightProbeGridArray)?Et=!0:(Ge.outputColorSpace!==Pe||Ge.toneMapping!==Ft)&&(fs=!0):(Et=!0,Ge.__version=K.version);let vn=Ge.currentProgram;(Et===!0||fs===!0)&&(vn=fs===!0?yp(K,H,Q,Pe,Ft):Ar(K,H,Q),B&&K.isNodeMaterial&&B.onUpdateProgram(K,vn,Ge));let Ha=!1,qi=!1,ds=!1,Tt=vn.getUniforms(),fn=Ge.uniforms;if(be.useProgram(vn.program)&&(Ha=!0,qi=!0,ds=!0),K.id!==z&&(z=K.id,qi=!0),Ha||L!==R){be.buffers.depth.getReversed()&&R.reversedDepth!==!0&&(R._reversedDepth=!0,R.updateProjectionMatrix()),Tt.setValue(N,"projectionMatrix",R.projectionMatrix),Tt.setValue(N,"viewMatrix",R.matrixWorldInverse);let on=Tt.map.cameraPosition;on!==void 0&&on.setValue(N,an.setFromMatrixPosition(R.matrixWorld)),Qe.logarithmicDepthBuffer&&Tt.setValue(N,"logDepthBufFC",2/(Math.log(R.far+1)/Math.LN2)),(K.isMeshPhongMaterial||K.isMeshToonMaterial||K.isMeshLambertMaterial||K.isMeshBasicMaterial||K.isMeshStandardMaterial||K.isShaderMaterial)&&Tt.setValue(N,"isOrthographic",R.isOrthographicCamera===!0),L!==R&&(L=R,qi=!0,ds=!0)}if(Ge.needsLights&&(Tn.state.sunShadowMap.length>0&&Tt.setValue(N,"sunShadowMap",Tn.state.sunShadowMap,Ke),Tn.state.directionalShadowMap.length>0&&Tt.setValue(N,"directionalShadowMap",Tn.state.directionalShadowMap,Ke),Tn.state.spotShadowMap.length>0&&Tt.setValue(N,"spotShadowMap",Tn.state.spotShadowMap,Ke),Tn.state.pointShadowMap.length>0&&Tt.setValue(N,"pointShadowMap",Tn.state.pointShadowMap,Ke)),Q.isSkinnedMesh){Tt.setOptional(N,Q,"bindMatrix"),Tt.setOptional(N,Q,"bindMatrixInverse");let zt=Q.skeleton;zt&&(zt.boneTexture===null&&zt.computeBoneTexture(),Tt.setValue(N,"boneTexture",zt.boneTexture,Ke))}Q.isBatchedMesh&&(Tt.setOptional(N,Q,"batchingTexture"),Tt.setValue(N,"batchingTexture",Q._matricesTexture,Ke),Tt.setOptional(N,Q,"batchingIdTexture"),Tt.setValue(N,"batchingIdTexture",Q._indirectTexture,Ke),Tt.setOptional(N,Q,"batchingColorTexture"),Q._colorsTexture!==null&&Tt.setValue(N,"batchingColorTexture",Q._colorsTexture,Ke));let qn=te.morphAttributes;if((qn.position!==void 0||qn.normal!==void 0||qn.color!==void 0)&&k.update(Q,te,vn),(qi||Ge.receiveShadow!==Q.receiveShadow)&&(Ge.receiveShadow=Q.receiveShadow,Tt.setValue(N,"receiveShadow",Q.receiveShadow)),(K.isMeshStandardMaterial||K.isMeshLambertMaterial||K.isMeshPhongMaterial)&&K.envMap===null&&H.environment!==null&&(fn.envMapIntensity.value=H.environmentIntensity),fn.dfgLUT!==void 0&&(fn.dfgLUT.value=Q_()),qi){if(Tt.setValue(N,"toneMappingExposure",P.toneMappingExposure),Ge.needsLights&&Sp(fn,ds),Ce&&K.fog===!0&&pe.refreshFogUniforms(fn,Ce),pe.refreshMaterialUniforms(fn,K,ee,ce,E.state.transmissionRenderTarget[R.id]),Ge.needsLights&&Ge.numLightProbeGrids>0){let zt=y,on=0;for(let li of E.state.lightProbeGridArray)li.texture!==null&&(zt.textures[on]=li.texture,zt.min[on]=li.boundingBox.min,zt.max[on]=li.boundingBox.max,zt.resolution[on]=li.resolution,zt.intensity[on]=li.intensity,on++);for(let li in zt)zt[li].length=on;fn.probesSH.value=zt.textures,fn.probesMin.value=zt.min,fn.probesMax.value=zt.max,fn.probesResolution.value=zt.resolution,fn.probesIntensity.value=zt.intensity}vr.upload(N,uu(Ge),fn,Ke)}if(K.isShaderMaterial&&K.uniformsNeedUpdate===!0&&(vr.upload(N,uu(Ge),fn,Ke),K.uniformsNeedUpdate=!1),K.isSpriteMaterial&&Tt.setValue(N,"center",Q.center),Tt.setValue(N,"modelViewMatrix",Q.modelViewMatrix),Tt.setValue(N,"normalMatrix",Q.normalMatrix),Tt.setValue(N,"modelMatrix",Q.matrixWorld),K.uniformsGroups!==void 0){let zt=K.uniformsGroups;for(let on=0,li=zt.length;on<li;on++){let pu=zt[on];Le.update(pu,vn),Le.bind(pu,vn)}}return vn}function Sp(R,H){R.ambientLightColor.needsUpdate=H,R.sunLights.needsUpdate=H,R.sunLightShadows.needsUpdate=H,R.directionalLights.needsUpdate=H,R.directionalLightShadows.needsUpdate=H,R.pointLights.needsUpdate=H,R.pointLightShadows.needsUpdate=H,R.spotLights.needsUpdate=H,R.spotLightShadows.needsUpdate=H,R.rectAreaLights.needsUpdate=H,R.hemisphereLights.needsUpdate=H}function bp(R){return R.isMeshLambertMaterial||R.isMeshToonMaterial||R.isMeshPhongMaterial||R.isMeshStandardMaterial||R.isShadowMaterial||R.isShaderMaterial&&R.lights===!0}this.getActiveCubeFace=function(){return D},this.getActiveMipmapLevel=function(){return O},this.getRenderTarget=function(){return V},this.setRenderTargetTextures=function(R,H,te){let K=Ve.get(R);K.__autoAllocateDepthBuffer=R.resolveDepthBuffer===!1,K.__autoAllocateDepthBuffer===!1&&(K.__useRenderToTexture=!1),Ve.get(R.texture).__webglTexture=H,Ve.get(R.depthTexture).__webglTexture=K.__autoAllocateDepthBuffer?void 0:te,K.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(R,H){let te=Ve.get(R);te.__webglFramebuffer=H,te.__useDefaultFramebuffer=H===void 0},this.setRenderTarget=function(R,H=0,te=0){V=R,D=H,O=te;let K=null,Q=!1,Ce=!1;if(R){let Pe=Ve.get(R);if(Pe.__useDefaultFramebuffer!==void 0){be.bindFramebuffer(N.FRAMEBUFFER,Pe.__webglFramebuffer),$.copy(R.viewport),W.copy(R.scissor),j=R.scissorTest,be.viewport($),be.scissor(W),be.setScissorTest(j),z=-1;return}else if(Pe.__webglFramebuffer===void 0)Ke.setupRenderTarget(R);else if(Pe.__hasExternalTextures)Ke.rebindTextures(R,Ve.get(R.texture).__webglTexture,Ve.get(R.depthTexture).__webglTexture);else if(R.depthBuffer){let st=R.depthTexture;if(Pe.__boundDepthTexture!==st){if(st!==null&&Ve.has(st)&&(R.width!==st.image.width||R.height!==st.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ke.setupDepthRenderbuffer(R)}}let Ue=R.texture;(Ue.isData3DTexture||Ue.isDataArrayTexture||Ue.isCompressedArrayTexture)&&(Ce=!0);let $e=Ve.get(R).__webglFramebuffer;R.isWebGLCubeRenderTarget?(Array.isArray($e[H])?K=$e[H][te]:K=$e[H],Q=!0):R.samples>0&&Ke.useMultisampledRTT(R)===!1?K=Ve.get(R).__webglMultisampledFramebuffer:Array.isArray($e)?K=$e[te]:K=$e,$.copy(R.viewport),W.copy(R.scissor),j=R.scissorTest}else $.copy(se).multiplyScalar(ee).round(),W.copy(me).multiplyScalar(ee).round(),j=Ye;if(te!==0&&(K=S),be.bindFramebuffer(N.FRAMEBUFFER,K)&&be.drawBuffers(R,K),be.viewport($),be.scissor(W),be.setScissorTest(j),Q){let Pe=Ve.get(R.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_CUBE_MAP_POSITIVE_X+H,Pe.__webglTexture,te)}else if(Ce){let Pe=H;for(let Ue=0;Ue<R.textures.length;Ue++){let $e=Ve.get(R.textures[Ue]);N.framebufferTextureLayer(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0+Ue,$e.__webglTexture,te,Pe)}}else if(R!==null&&te!==0){let Pe=Ve.get(R.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,Pe.__webglTexture,te)}z=-1};function du(R){let H=Ve.get(R);return(H.__readFormat!==R.format||H.__readType!==R.type)&&(H.__readFormat=R.format,H.__readType=R.type,H.__formatReadable=Qe.textureFormatReadable(R.format),H.__typeReadable=Qe.textureTypeReadable(R.type)),H}this.readRenderTargetPixels=function(R,H,te,K,Q,Ce,ke,Pe=0){if(!(R&&R.isWebGLRenderTarget)){tt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ue=Ve.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&ke!==void 0&&(Ue=Ue[ke]),Array.isArray(Ue)&&(Ue=Ue[0]),Ue){let $e=be.getBoundFramebuffer(N.READ_FRAMEBUFFER);be.bindFramebuffer(N.READ_FRAMEBUFFER,Ue);try{let st=R.textures[Pe],yt=st.format,We=st.type;R.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+Pe);let vt=du(st);if(vt.__formatReadable===!1){tt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(vt.__typeReadable===!1){tt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}H>=0&&H<=R.width-K&&te>=0&&te<=R.height-Q&&N.readPixels(H,te,K,Q,Te.convert(yt),Te.convert(We),Ce)}finally{be.bindFramebuffer(N.READ_FRAMEBUFFER,$e)}}},this.readRenderTargetPixelsAsync=async function(R,H,te,K,Q,Ce,ke,Pe=0){if(!(R&&R.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ue=Ve.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&ke!==void 0&&(Ue=Ue[ke]),Array.isArray(Ue)&&(Ue=Ue[0]),Ue)if(H>=0&&H<=R.width-K&&te>=0&&te<=R.height-Q){let $e=be.getBoundFramebuffer(N.READ_FRAMEBUFFER);be.bindFramebuffer(N.READ_FRAMEBUFFER,Ue);let st=R.textures[Pe],yt=st.format,We=st.type;R.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+Pe);let vt=du(st);if(vt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(vt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let jt=N.createBuffer();N.bindBuffer(N.PIXEL_PACK_BUFFER,jt),N.bufferData(N.PIXEL_PACK_BUFFER,Ce.byteLength,N.STREAM_READ),N.readPixels(H,te,K,Q,Te.convert(yt),Te.convert(We),0),N.bindBuffer(N.PIXEL_PACK_BUFFER,null),be.bindFramebuffer(N.READ_FRAMEBUFFER,$e);let Ft=N.fenceSync(N.SYNC_GPU_COMMANDS_COMPLETE,0);return N.flush(),await Zf(N,Ft,4),N.bindBuffer(N.PIXEL_PACK_BUFFER,jt),N.getBufferSubData(N.PIXEL_PACK_BUFFER,0,Ce),N.bindBuffer(N.PIXEL_PACK_BUFFER,null),N.deleteBuffer(jt),N.deleteSync(Ft),Ce}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(R,H=null,te=0){let K=Math.pow(2,-te),Q=Math.floor(R.image.width*K),Ce=Math.floor(R.image.height*K),ke=H!==null?H.x:0,Pe=H!==null?H.y:0;Ke.setTexture2D(R,0),be.activeTexture(N.TEXTURE0),N.copyTexSubImage2D(N.TEXTURE_2D,te,0,0,ke,Pe,Q,Ce),be.unbindTexture()},this.copyTextureToTexture=function(R,H,te=null,K=null,Q=0,Ce=0){let ke,Pe,Ue,$e,st,yt,We,vt,jt,Ft=R.isCompressedTexture?R.mipmaps[Ce]:R.image;if(te!==null)ke=te.max.x-te.min.x,Pe=te.max.y-te.min.y,Ue=te.isBox3?te.max.z-te.min.z:1,$e=te.min.x,st=te.min.y,yt=te.isBox3?te.min.z:0;else{let Tt=Math.pow(2,-Q);ke=Math.floor(R.width*Tt),Pe=Math.floor(R.height*Tt),R.isDataArrayTexture?Ue=Ft.depth:R.isData3DTexture?Ue=Math.floor(Ft.depth*Tt):Ue=1,$e=0,st=0,yt=0}K!==null?(We=K.x,vt=K.y,jt=K.z):(We=0,vt=0,jt=0);let Dt=Te.convert(H.format),_n=Te.convert(H.type),Ge;H.isData3DTexture?(Ke.setTexture3D(H,0),Ge=N.TEXTURE_3D):H.isDataArrayTexture||H.isCompressedArrayTexture?(Ke.setTexture2DArray(H,0),Ge=N.TEXTURE_2D_ARRAY):(Ke.setTexture2D(H,0),Ge=N.TEXTURE_2D),be.activeTexture(N.TEXTURE0),be.pixelStorei(N.UNPACK_FLIP_Y_WEBGL,H.flipY),be.pixelStorei(N.UNPACK_PREMULTIPLY_ALPHA_WEBGL,H.premultiplyAlpha),be.pixelStorei(N.UNPACK_ALIGNMENT,H.unpackAlignment);let Tn=be.getParameter(N.UNPACK_ROW_LENGTH),Et=be.getParameter(N.UNPACK_IMAGE_HEIGHT),fs=be.getParameter(N.UNPACK_SKIP_PIXELS),vn=be.getParameter(N.UNPACK_SKIP_ROWS),Ha=be.getParameter(N.UNPACK_SKIP_IMAGES);be.pixelStorei(N.UNPACK_ROW_LENGTH,Ft.width),be.pixelStorei(N.UNPACK_IMAGE_HEIGHT,Ft.height),be.pixelStorei(N.UNPACK_SKIP_PIXELS,$e),be.pixelStorei(N.UNPACK_SKIP_ROWS,st),be.pixelStorei(N.UNPACK_SKIP_IMAGES,yt);let qi=R.isDataArrayTexture||R.isData3DTexture,ds=H.isDataArrayTexture||H.isData3DTexture;if(R.isDepthTexture){let Tt=Ve.get(R),fn=Ve.get(H),qn=Ve.get(Tt.__renderTarget),zt=Ve.get(fn.__renderTarget);be.bindFramebuffer(N.READ_FRAMEBUFFER,qn.__webglFramebuffer),be.bindFramebuffer(N.DRAW_FRAMEBUFFER,zt.__webglFramebuffer);for(let on=0;on<Ue;on++)qi&&(N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,Ve.get(R).__webglTexture,Q,yt+on),N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,Ve.get(H).__webglTexture,Ce,jt+on)),N.blitFramebuffer($e,st,$e+ke,st+Pe,We,vt,We+ke,vt+Pe,N.DEPTH_BUFFER_BIT,N.NEAREST);be.bindFramebuffer(N.READ_FRAMEBUFFER,null),be.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else if(Q!==0||R.isRenderTargetTexture||Ve.has(R)){let Tt=Ve.get(R),fn=Ve.get(H);be.bindFramebuffer(N.READ_FRAMEBUFFER,C),be.bindFramebuffer(N.DRAW_FRAMEBUFFER,F);for(let qn=0;qn<Ue;qn++)qi?N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,Tt.__webglTexture,Q,yt+qn):N.framebufferTexture2D(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,Tt.__webglTexture,Q),ds?N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,fn.__webglTexture,Ce,jt+qn):N.framebufferTexture2D(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,fn.__webglTexture,Ce),Q!==0?N.blitFramebuffer($e,st,$e+ke,st+Pe,We,vt,We+ke,vt+Pe,N.COLOR_BUFFER_BIT,N.NEAREST):ds?N.copyTexSubImage3D(Ge,Ce,We,vt,jt+qn,$e,st,ke,Pe):N.copyTexSubImage2D(Ge,Ce,We,vt,$e,st,ke,Pe);be.bindFramebuffer(N.READ_FRAMEBUFFER,null),be.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else ds?R.isDataTexture||R.isData3DTexture?N.texSubImage3D(Ge,Ce,We,vt,jt,ke,Pe,Ue,Dt,_n,Ft.data):H.isCompressedArrayTexture?N.compressedTexSubImage3D(Ge,Ce,We,vt,jt,Ft.width,Ft.height,Ue,Dt,Ft.data):N.texSubImage3D(Ge,Ce,We,vt,jt,ke,Pe,Ue,Dt,_n,Ft):R.isDataTexture?N.texSubImage2D(N.TEXTURE_2D,Ce,We,vt,ke,Pe,Dt,_n,Ft.data):R.isCompressedTexture?N.compressedTexSubImage2D(N.TEXTURE_2D,Ce,We,vt,Ft.width,Ft.height,Dt,Ft.data):N.texSubImage2D(N.TEXTURE_2D,Ce,We,vt,ke,Pe,Dt,_n,Ft);be.pixelStorei(N.UNPACK_ROW_LENGTH,Tn),be.pixelStorei(N.UNPACK_IMAGE_HEIGHT,Et),be.pixelStorei(N.UNPACK_SKIP_PIXELS,fs),be.pixelStorei(N.UNPACK_SKIP_ROWS,vn),be.pixelStorei(N.UNPACK_SKIP_IMAGES,Ha),Ce===0&&H.generateMipmaps===!0&&H.mipmapsAutoUpdate===!0&&N.generateMipmap(Ge),be.unbindTexture()},this.initRenderTarget=function(R){Ve.get(R).__webglFramebuffer===void 0&&Ke.setupRenderTarget(R)},this.initTexture=function(R){R.isCubeTexture?Ke.setTextureCube(R,0):R.isData3DTexture?Ke.setTexture3D(R,0):R.isDataArrayTexture||R.isCompressedArrayTexture?Ke.setTexture2DArray(R,0):Ke.setTexture2D(R,0),be.unbindTexture()},this.resetState=function(){D=0,O=0,V=null,be.reset(),Ie.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Vn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Mt._getDrawingBufferColorSpace(e),t.unpackColorSpace=Mt._getUnpackColorSpace()}};var{PI:Cs,sin:Nd,cos:Ud}=Math,at=15545872,_t=16753951,Oe=15657693,He=1318179,we=5661546,qt=1192255,bt=(...n)=>new X(...n),Ca=new Map,Xh={},e1=new ha,qh=0,Fd=[];_r.onStart=()=>qh=1;_r.onLoad=()=>{qh=0,Fd.splice(0).forEach(n=>n())};_r.onProgress=(n,e,t)=>document.querySelector(".boot i")?.style.setProperty("width",100*e/t+"%");var Yh=()=>new Promise(n=>qh?Fd.push(n):n());function un(n,e=1){if(!Xh[n]){let t=Xh[n]=e1.load(window.SAR_LOCAL?.[n+".webp"]||"a/"+n+".webp");t.wrapS=t.wrapT=ir,t.repeat.setScalar(e),t.anisotropy=4,n.startsWith("n")||(t.colorSpace=en)}return Xh[n]}function Ps(n){return n.isMaterial?n:(Ca.has(n)||Ca.set(n,new Gt({color:n,metalness:n===qt?.6:n===we?.65:.17,roughness:n===qt?.09:n===at?.31:.61,envMapIntensity:n===qt?2.3:.93})),Ca.get(n))}function gt(n,e=0,t=0,i=0){let s=new Di;return s.position.set(e,t,i),n.add(s),s}function Ht(n,e,t,i=0,s=0,r=0){let a=new Cn(e,Ps(t));return n.add(a),a.position.set(i,s,r),a.castShadow=a.receiveShadow=!a.material.transparent,a}var t1=new ns,n1=new Bi(1,32,16),i1=new fr(1,1,1,16);function Y(n,e,t,i,s,r,a,o,l=0,c=0,h=0){let u=Ht(n,t1,e,t,i,s);return u.scale.set(r,a,o),u.rotation.set(l,c,h),u}function Vt(n,e,t,i,s,r,a,o){let l=Ht(n,n1,e,t,i,s);return l.scale.set(r,a,o),l}function ve(n,e,t,i,s=.05,r=s,a=16){let o=bt(...t),l=bt(...i),c=o.clone().lerp(l,.5),h=Ht(n,s===r&&a===16?i1:new fr(r,s,1,a),e,...c);return h.scale.set(s===r&&a===16?s:1,o.distanceTo(l),s===r&&a===16?s:1),h.quaternion.setFromUnitVectors(bt(0,1,0),l.sub(o).normalize()),h}function Nt(n,e,t,i,s,r,a=.05){return Ht(n,new oa(r,a,8,64),e,t,i,s)}function Is(n,e,...t){let i=new Rt;return i.setAttribute("position",new xt(t.flat(),3)),i.setIndex([0,1,2,0,2,3,2,1,0,3,2,0]),i.computeVertexNormals(),Ht(n,i,e)}function Yt(n){let e=new Map;n.updateWorldMatrix(!0,!0);let t=n.matrixWorld.clone().invert();return n.traverse(i=>{if(!i.isMesh)return;let s=e.get(i.material)||[[],[],[]],r=t.clone().multiply(i.matrixWorld),a=new rt().getNormalMatrix(r),o=bt(),{position:l,normal:c,uv:h}=i.geometry.attributes,u=i.geometry.index;for(let f=0;f<(u||l).count;f++){let d=u?u.getX(f):f;o.fromBufferAttribute(l,d).applyMatrix4(r),s[0].push(o.x,o.y,o.z),o.fromBufferAttribute(c,d).applyMatrix3(a).normalize(),s[1].push(o.x,o.y,o.z),s[2].push(h?h.getX(d):0,h?h.getY(d):0)}e.set(i.material,s)}),n.clear(),e.forEach((i,s)=>{let r=new Rt;["position","normal","uv"].forEach((a,o)=>r.setAttribute(a,new xt(i[o],o===2?2:3))),Ht(n,r,s)}),n}function Ai(n,e,t,i,s,r,a,o="#151f21",l=0){let c=document.createElement("canvas");c.width=512,c.height=128;let h=c.getContext("2d");h.fillStyle=o,h.textAlign="center",h.font="900 114px Arial",h.fillText(e,256,105,502);let u=new bn(c);u.colorSpace=en;let f=Ht(n,new tn(r,a),new Gt({map:u,alphaTest:.42}),t,i,s);return f.rotation.y=l,f}function Gi(n,e,t,i,s,r){let a=document.createElement("canvas");a.width=a.height=64;let o=a.getContext("2d"),l=o.createRadialGradient(32,32,0,32,32,32);[1,.6,.19,.05,0].forEach((h,u)=>l.addColorStop([0,.08,.21,.53,1][u],"rgba(255,255,255,"+h+")")),o.fillStyle=l,o.fillRect(0,0,64,64);let c=new yi(new vi({map:new bn(a),color:e,transparent:!0,blending:ls,depthWrite:!1}));return n.add(c),c.position.set(t,i,s),c.scale.setScalar(r),c}function Od(n){let e=gt(n),t=gt(e);Vt(t,at,0,.04,-.34,1.49,1.43,3.58),Vt(t,Oe,0,-.68,-.35,1.33,.92,3.29),Vt(t,He,0,-1.1,-.26,1.06,.6,2.53),Vt(t,qt,0,.21,-2.08,1.395,1.24,1.87),Vt(t,at,0,-.46,-2.02,1.41,.82,1.97),ve(t,at,[0,-.36,-3.93],[0,1.36,-2.94],.055),Y(t,He,0,1.34,-.13,1.28,.44,2.81);for(let o of[-1,1]){Vt(t,at,.63*o,1.11,.26,.63,.69,2.16),Vt(t,He,.69*o,1.23,-1.53,.42,.35,.22);for(let l=0;l<7;l++)ve(t,we,[.69*o-.33,1.04+l*.062,-1.735],[.69*o+.33,1.04+l*.062,-1.735],.014);ve(t,we,[.64*o,1.22,1.31],[.73*o,1.54,2.32],.435,.365,32),ve(t,He,[.73*o,1.54,2.33],[.73*o,1.56,2.37],.303),Y(t,at,o*1.32,.04,-.02,.29,1.92,2.82),Y(t,He,o*1.478,.043,0,.018,1.84,2.61),Y(t,at,o*1.49,.043,0,.015,1.806,2.565);for(let l of[-.61,.59])Y(t,He,o*1.51,.385,l,.055,.95,1.094),Y(t,qt,o*1.545,.385,l,.034,.843,.984);Y(t,Oe,o*1.51,-.58,0,.032,.46,2.56),Ai(t,"RESCUE",o*1.54,-.58,0,1.92,.4,"#122236",o*Cs/2),Y(t,we,o*1.55,-.19,-1,.1,.05,.23),ve(t,He,[o*1.28,-.14,-1.65],[o*.88,1.22,-2.68],.062),ve(t,Oe,[o*1.28,-.99,-1.83],[o*1.28,-.99,1.67],.05),Vt(t,at,o*1.36,-1,1.56,.48,.53,1.28),Vt(t,Oe,o*1.4,-1.26,1.54,.42,.36,1.1),ve(t,we,[o*1.36,-1.17,1.62],[o*1.55,-1.93,1.58],.115),Nt(t,He,o*1.53,-1.88,1.58,.235,.123).rotation.y=Cs/2,ve(t,we,[o*1.38,-1.88,1.58],[o*1.69,-1.88,1.58],.14);for(let l=0;l<9;l++)Y(t,He,o*1.216,1.23,l*.102-.43,.08,.29,.042,.22)}ve(t,we,[0,-1.31,-2.3],[0,-1.96,-2.59],.09),Nt(t,He,0,-1.96,-2.59,.2,.105).rotation.y=Cs/2,Vt(t,He,0,-1.22,-2.99,.33,.32,.34),ve(t,Oe,[0,-1.23,-3.25],[0,-1.23,-3.34],.16),ve(t,at,[0,0,1.48],[0,1.16,7.63],1.1,.23,32);for(let o of[4.25,4.83,5.41]){let l=1.13-(o-1.48)*.141;ve(t,Oe,[0,.189*(o-1.48),o],[0,.189*(o-1.18),o+.3],l,l-.043,32)}Y(t,at,0,1,5.65,4.6,.125,.74);for(let o of[-1,1])Y(t,Oe,o*2.24,1,5.65,.135,.56,.72);Vt(t,at,0,1.65,7.57,.2,1.54,.77).rotation.x=.36,Y(t,at,0,2.9,8.07,.19,1.38,.76,.35),Y(t,Oe,0,3.35,8.24,.2,.19,.776,.35),Nt(t,at,0,1.62,7.73,.91,.18).rotation.y=Cs/2,ve(t,He,[-.21,1.62,7.73],[.21,1.62,7.73],.82,.82,48),ve(t,He,[0,1.56,.06],[0,2.38,.06],.165);for(let o=0;o<4;o++)ve(t,we,[Nd(o*1.57)*.42,1.56,Ud(o*1.57)*.42],[Nd(o*1.57)*.28,2.24,Ud(o*1.57)*.28],.056);ve(t,we,[0,2.27,.06],[0,2.4,.06],.41),ve(t,He,[1.08,1.06,.22],[2.03,1.08,.24],.09),Y(t,_t,1.89,1.02,.23,.46,.37,.6),Yt(t);let i=gt(e,0,2.365,.06),s=gt(e,0,1.62,7.73),r=new Kt({color:2238768,transparent:!0,opacity:.47,depthWrite:!1,side:ln});for(let o=0;o<5;o++){let l=gt(i);l.rotation.y=o*Cs*2/5,Y(l,we,.68,0,0,.9,.085,.145),Y(l,r,4.13,.01,0,6.05,.06,.36,0,.026),Y(l,_t,7.06,0,-.079,.22,.05,.34);let c=gt(s);c.rotation.x=o*Cs/5;for(let h of[-1,1])Y(c,we,h*.23,0,0,.04,1.6,.09)}Yt(i),Yt(s),Ht(i,new aa(1,7.25,96),new Kt({color:1120289,transparent:!0,opacity:.087,depthWrite:!1,side:2})).rotation.x=Cs/2;let a=Gi(e,16720384,0,3.68,8.39,2.4);return Gi(e,16724497,-2.32,1,5.65,1.3),Gi(e,720810,2.32,1,5.65,1.3),{h:e,rotor:i,tail:s,beacon:a}}function Bd(n,e,t){let i=Qt(1230+e.l),s=[],r=new Rt,a=[],o=[],l=[],c=[],h=new Gt({map:un("c7_1024"),normalMap:un("n7_512"),vertexColors:!0,roughness:.76}),u=[];function f(m,A,_,P,U=!1){let B=i()*13,S=a.length/3,C=t?54:96,D=[[.002,P],[U?.34:.09,P-.13],[.52,P*.83],[.68,P*.7],[.74,P*.39],[.87,P*.22],[1,0],[1.19,-4.8],[1.45,-11],[1.51,-19]];function O(V){return _*(.95+.136*le(3*V+B)+.088*le(5*V-2*B)+.05*Ee(12*V)+.032*le(27*V+B))}for(let V=0;V<D.length;V++)for(let z=0;z<=C;z++){let L=z/C*Je*2,[$,W]=D[V],j=O(L)*$,G=le(L*16+B)*.35+.25*le(L*7-1)+.17*le(L*39)+.24*Ee(3*L+B+V);V>1&&V<8&&(W+=G*Math.min(2.1,P*.27),j+=G*.63);let he=le(L)*j,Z=Ee(L)*j;a.push(m+he,W,A+Z),o.push((he+.67*W)/4,(Z-.79*W)/4);let ce=Fe((W+.35+G)/2.6,0,1),ee=(.39+.44*ce)*(.87+G*.3);if(V<3&&_>11&&Ee(L*7+B)>.2?l.push(.38*ee,.55*ee,.26*ee):l.push(ee*.85,ee*.84,ee*.79),z<C&&V<D.length-1){let ie=S+V*(C+1)+z;c.push(ie,ie+C+1,ie+1,ie+1,ie+C+1,ie+C+2)}}for(let V=0;V<_*3;V++){let z=V*2.4,L=O(z)*(.72+i()*.33),$=.55+i()*_*.142;u.push([m+le(z)*L,-$*.58,A+Ee(z)*L,$*1.36,$*(1+i()),$*.85,z]),V%3===0&&s.push([m+le(z)*(L+1),A+Ee(z)*(L+1),z])}if(U){let V=gt(n,m,P,A);Y(V,5657938,0,-.82,0,8.8,1.85,8.3);for(let z of[-1,1]){Y(V,we,z*4,-1.05,0,.32,3.45,8.4);for(let L=-3;L<=3;L+=2)Y(V,_t,z*4.24,-.34,L,.36,.36,.83);ve(V,we,[z*4.2,-3.5,-4],[z*4.2,.12,4],.13)}for(let z=0;z<10;z++)Y(V,z%3?we:10919307,1.3,-.14-z*.23,4.25+z*.39,1.74,.25,.55);for(let z of[.48,2.12]){ve(V,Oe,[z,1,4],[z,-1.34,8],.056);for(let L=0;L<=4;L++)ve(V,we,[z,-.6*L-1,4+L],[z,1-.59*L,4+L],.058)}Yt(V)}}for(let m of e.rocks)e.l!==10&&f(m.x,m.z,m.r,m.r*.59);for(let m of e.sites)m.type==="lift"&&!m.drifting&&e.l!==3&&f(m.x,m.z,13+m.i*2,m.y-.59,!0);if(e.l||(f(-41,-74,16,6),f(-185,-203,68,42),f(192,-87,64,44)),e.l===6)for(let m of e.sites)f(m.x,m.z,43,6.6);r.setAttribute("position",new xt(a,3)),r.setAttribute("uv",new xt(o,2)),r.setAttribute("color",new xt(l,3)),r.setIndex(c),r.computeVertexNormals(),a.length&&Ht(n,r,h);let d=new Bt,x=new Fn(new ra(1,1),new Gt({map:h.map,color:5725276}),u.length);u.forEach(([m,A,_,P,U,B,S],C)=>{d.position.set(m,A,_),d.scale.set(P,U,B),d.rotation.set(.34*le(S*34),S,.45),d.updateMatrix(),x.setMatrixAt(C,d.matrix)}),u.length&&(x.castShadow=x.receiveShadow=!0,n.add(x));let v=document.createElement("canvas");v.width=v.height=128;let g=v.getContext("2d");for(let m=0;m<600;m++){let A=i()*6.28,_=i()**.8*51,P=64+le(A)*_,U=64+Ee(A)*_,B=1+9*i(),S=g.createRadialGradient(P,U,0,P,U,B);S.addColorStop(0,"rgba(245,252,255,"+.57*(1-_/56)+")"),S.addColorStop(1,"rgba(240,249,255,0)"),g.fillStyle=S,g.fillRect(P-B,U-B,2*B,2*B)}let p=new bn(v),M=t?32:108,T=t?15:35,y=new Fn(new tn,new Kt({map:p,transparent:!0,depthWrite:!1,opacity:.84}),M),w=new rn(new Float32Array(M*T*3),3),E=new Ui(new Rt().setAttribute("position",w),new Mi({color:15004927,transparent:!0,opacity:.82,size:.159,depthWrite:!1}));return y.frustumCulled=E.frustumCulled=!1,n.add(y,E),(m,A,_)=>{let P=0;for(let[U,B,S]of s){if(P===M||qe(U-m.x,B-m.z)>176)continue;let C=(A*.91+31+S*1.97)%1,F=Ns(U,B,A-C/.91);if(F<.28)continue;let D=Math.min(2.3,(.55+F*.57)*m.sea**.6),O=D*le(Je*C),V=F*m.sea+2.15*O;d.position.set(U+le(S)*2*C,V,B+Ee(S)*2*C),d.scale.set(4.2*O,4.8*O,1),d.quaternion.copy(_.quaternion),d.updateMatrix(),y.setMatrixAt(P,d.matrix);for(let z=0;z<T;z++){let L=S+z*51,$=C*1.4,W=$*(1+.7*le(17*z))*D;w.setXYZ(P*T+z,U+W*(le(S)+le(L)*2),V*.66+$*(4+1.8*Ee(z))*D-5*$*$,B+W*(Ee(S)+Ee(L)*2))}P++}y.count=P,y.instanceMatrix.needsUpdate=!0,w.needsUpdate=!0,E.geometry.setDrawRange(0,P*T)}}function zd(n,e){let t=gt(n),i=new Bi(1,6,4),s=Qt(82);for(let r of[-1,1]){if(e===0){for(let a=0;a<19;a++){let o=a*.135-1.22;for(let l of[-.87,.91])Ht(t,i,we,r*1.511,l,o).scale.setScalar(.012)}for(let a of[-1.24,1.24])for(let o of[-.31,.7])Y(t,we,r*1.515,o,a,.054,.14,.048);Y(t,He,r*1.345,1.035,0,.087,.04,3.1),ve(t,we,[r*1.31,-.96,.93],[r*1.88,-1.14,.93],.032),ve(t,we,[r*1.31,-.96,-1.42],[r*1.88,-1.14,-1.42],.032),ve(t,He,[r*1.88,-1.14,-1.42],[r*1.88,-1.14,.93],.042);for(let a=0;a<3;a++)Y(t,_t,r*1.548,-.173,.68+a*.12,.015,.092,.068,.35);ve(t,He,[r*.17,.03,-3.926],[r*.73,.48,-3.63],.018),ve(t,He,[r*.55,.16,-3.796],[r*.87,.73,-3.379],.024),ve(t,we,[r*.86,.76,2.05],[r*.77,2,2.94],.021);for(let a=0;a<4;a++){let o=1.7+.15*a;ve(t,He,[r*.91,1.26+(o-1.7)*.3,o],[r*.96,1.31+(o-1.7)*.3,o],.11)}Y(t,He,r*1.364,1.13,-1.11,.023,.23,.31),Ai(t,"07",r*1.385,1.13,-1.11,.27,.18,"#fff",r*Je/2),Y(t,_t,r*2.23,1.17,5.65,.15,.096,.8),ve(t,He,[r*.17,3.52,8.2],[r*.32,3.98,8.84],.014)}if(e===1){ve(t,Oe,[r*1.29,1,1.97],[r*1.29,3.12,1.91],.05);for(let a=0;a<4;a++)Nt(t,_t,r*1.18,1.14+a*.082,2.8,.437,.048).rotation.x=Je/2,Y(t,He,r*1.34,2.24,-2.15+a*.86,.068,.067,.26);Y(t,at,r*1.225,1.32,0,.085,.27,3.3),Ai(t,"COAST  07",r*1.298,1.37,-.71,2.32,.25,"#f2eee3",r*Je/2);for(let a=0;a<5;a++)Y(t,_t,r*1.845,.906,3.3-a*.17,.51,.18,.09);ve(t,we,[r*.37,2.07,-2.73],[r*.78,2.8,-2.94],.031)}if(e===2){ve(t,He,[r*1.012,3.38,-1.21],[r*1.012,3.4,3.75],.111);for(let a=0;a<9;a++)Y(t,_t,r*1.34,2.18,-1+a*.54,.18,.092,.38);for(let a=0;a<5;a++)Y(t,Oe,r*1.372,1.58,-2.38+a*.17,.05,.29,.09,.4)}}if(e===1){Y(t,we,0,1.11,3.31,1.15,.65,.88),Y(t,_t,0,1.445,3.31,1.2,.094,.94);for(let r=0;r<4;r++)ve(t,we,[-.6,3.13,-1.21+r*.35],[.6,3.13,-1.21+r*.35],.035);Vt(t,Oe,0,3.24,-1.74,.41,.29,.41)}Yt(t)}function kd(n){let e=new Set;n.traverse(t=>{let i=t.material;if(!i?.isMeshStandardMaterial||e.has(i)||i.userData.patina||i.alphaTest>0)return;e.add(i),i.userData.patina=!0;let s=i===Ps(at)||i===Ps(Oe)||i===Ps(_t)||i===Ps(we),r=i===Ps(qt),a=i.map?.image||i.map?".24":s?".13":".09";r&&(i.roughness=.17,i.metalness=.45,i.envMapIntensity=3.45),i.onBeforeCompile=o=>{o.vertexShader=`varying vec3 wall; varying vec3 fabric;
`+o.vertexShader.replace("#include <project_vertex>",`
 vec4 xyz=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 xyz=instanceMatrix*xyz;
 #endif
 wall=(modelMatrix*xyz).xyz; fabric=xyz.xyz;
 #include <project_vertex>`),o.fragmentShader=`
 varying vec3 wall; varying vec3 fabric;
 float grit(vec3 a){
 vec3 p=fract(a*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
 }
 float layer(vec2 p){
 vec2 i=floor(p); vec2 f=smoothstep(vec2(0.),vec2(1.),fract(p));
 return mix(mix(grit(vec3(i,0.)),grit(vec3(i+vec2(1.,0.),0.)),f.x),mix(grit(vec3(i+vec2(0.,1.),0.)),grit(vec3(i+vec2(1.),0.)),f.x),f.y);
 }
 `+o.fragmentShader.replace("#include <color_fragment>",`
 #include <color_fragment>
 vec2 uvGrain=fabric.xz+vec2(.27,1.)*fabric.y;
 float scratch=layer(uvGrain*vec2(9.,29.))*.36+layer(uvGrain*3.)*.41+grit(floor(fabric*115.))*.23;
 diffuseColor.rgb*=1.+(scratch-.51)*${a}*3.;
 float dirt=layer(uvGrain*.315)*layer(uvGrain*1.91);
 diffuseColor.rgb*=.875+.22*dirt;
 ${r?"diffuseColor.rgb+=vec3(.02,.047,.065)*smoothstep(1.4,2.9,fabric.y+fabric.x*.22);":""}
 ${s?"diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.31,.24,.17),.29*smoothstep(.59,.87,scratch));":""}
 `)},i.customProgramCacheKey=()=>a+s+r})}function Gd(n,e){let t=Array.from({length:31},()=>bt()),i=bt(),s=bt(),r=bt(),a=new tn(1,1,6,30),o=a.attributes.position,l=Ht(n,a,new Kt({color:12968936,transparent:!0,opacity:.62,depthWrite:!1,side:ln}));l.frustumCulled=!1;let c=425,h=new rn(new Float32Array(c*3),3),u=new Ui(new Rt().setAttribute("position",h),new Mi({color:14416127,size:.115,transparent:!0,opacity:.83,depthWrite:!1}));return n.add(u),u.frustumCulled=!1,(f,d,x,v)=>{if(l.visible=u.visible=f.active,!f.active)return;let g=v,p=bt(x.x,.52+Zt(f,x.x,x.z),x.z);for(let T of f.sites)if(T.type==="tank"&&qe(T.x-x.x,T.z-x.z)<10){let y=qe(f.x-T.x,f.z-T.z)||1;p.set(T.x+(f.x-T.x)*6.55/y,T.y+6.7+le(d*3.7)*2,T.z+(f.z-T.z)*6.55/y)}let M=1.2+g.distanceTo(p)*.095;for(let T=0;T<=30;T++){let y=T/30,w=t[T];w.lerpVectors(g,p,y),w.y+=M*4*y*(1-y)}for(let T=0;T<=30;T++){let y=t[T],w=(.102+T*.0037)*(1+.16*le(T*1.77-d*34));i.subVectors(t[Math.min(30,T+1)],t[Math.max(0,T-1)]).normalize(),s.set(-i.z,0,i.x).normalize(),r.crossVectors(i,s);for(let E=0;E<7;E++){let m=E*Math.PI/3,A=w*le(m),_=w*Ee(m);o.setXYZ(T*7+E,y.x+A*s.x+_*r.x,y.y+_*r.y,y.z+A*s.z+_*r.z)}}o.needsUpdate=!0;for(let T=0;T<c;T++){let y=(T*.618+d*1.78)%1,w=(.13+y*y*1.12)*le(T*100)*y;T<142?h.setXYZ(T,p.x+le(T*3)*y*3,p.y+y*(4+le(T*18)*3)-5*y*y,p.z+Ee(T*8)*y*3):h.setXYZ(T,g.x+(p.x-g.x)*y+w,g.y+(p.y-g.y)*y+M*4*y*(1-y)+w*Ee(T),g.z+(p.z-g.z)*y+w*le(T))}h.needsUpdate=!0}}function Vd(n,e){let t=Qt(91),i=document.createElement("canvas");i.width=i.height=128;let s=i.getContext("2d");for(let c=0;c<470;c++){let h=c*2.4,u=t()*54,f=64+le(h)*u,d=64+Ee(h)*u,x=3+12*t(),v=s.createRadialGradient(f,d,0,f,d,x);v.addColorStop(0,"rgba(255,255,255,"+.75*(1-u/62)+")"),v.addColorStop(1,"#fff0"),s.fillStyle=v,s.fillRect(f-x,d-x,x*2,x*2)}let r=new tn(1,1).rotateX(-Math.PI/2),a=new Fn(r,new Kt({map:new bn(i),transparent:!0,opacity:.57,depthWrite:!1}),e.fires.length),o=new Bt,l=new Ze;return n.add(a),a.frustumCulled=!1,a.renderOrder=-1,c=>{let h=0;for(let u of c.fires){let f=u.w>.02;if(!f&&u.h<.06&&u.b>.999)continue;let{x:d,z:x}=u,v=f?u.w:Math.max(u.h,Math.min(1,7*(1-u.b)));o.position.set(d,Zt(c,d,x)+.39,x),o.rotation.set((Zt(c,d,x-2)-Zt(c,d,x+2))/4,0,(Zt(c,d+2,x)-Zt(c,d-2,x))/4),o.scale.setScalar(4.9+5.4*v),o.updateMatrix(),a.setMatrixAt(h,o.matrix),a.setColorAt(h++,l.set(f?2369059:1840401))}a.count=h,a.instanceMatrix.needsUpdate=!0,a.instanceColor&&(a.instanceColor.needsUpdate=!0)}}function Hd(n){let e=document.createElement("canvas");e.width=e.height=64;let t=e.getContext("2d"),i=t.createRadialGradient(32,32,0,32,32,32);i.addColorStop(0,"#fff"),i.addColorStop(.38,"#ffffff90"),i.addColorStop(1,"#fff0"),t.fillStyle=i,t.fillRect(0,0,64,64);let s=400,r=new Bt,a=new Fn(new tn,new Kt({map:new bn(e),color:13363183,transparent:!0,depthWrite:!1,side:ln,opacity:.41}),s);return n.add(a),a.frustumCulled=!1,o=>{let l=o.drop,c=l?o.t-l.at:10;if(a.visible=c<3,!a.visible)return;let h=l.fromX??l.x,u=l.fromZ??l.z;for(let f=0;f<s;f++){let d=f*2.39996,x=f*.0731%1,v=Fe(c*1.15-f*65e-5,0,1),g=Fe((c-.87-f*65e-5)/1.6,0,1),p=(.2+v*v*3+25*g)*Math.sqrt(x),M=1.1+Math.sin(g*Math.PI)*(2+3*x);r.position.set(h+(l.x-h)*v+p*le(d),10.2-4.5*v*v+g*M,u+(l.z-u)*v+p*Ee(d));let T=(.23+.42*v+g*8)*Math.min(1,(3-c)*1.8);r.rotation.x=-.48,r.rotation.z=.11*le(f),r.scale.set(T,T*(3.8-3*Fe(g*6,0,1)),1),r.updateMatrix(),a.setMatrixAt(f,r.matrix)}a.instanceMatrix.needsUpdate=!0}}function sc(){let n=document.createElement("canvas");n.width=256,n.height=512;let e=n.getContext("2d"),t=Qt(45);e.fillStyle="#67554a",e.fillRect(124,65,8,447);function i(r,a,o,l,c){if(e.strokeStyle=c===0?t()<.55?"#849085":"#b5bf97":c===1?"#6e8264":"#3c4c44",e.lineWidth=c===2?4:c===1?3:1.8,e.beginPath(),e.moveTo(r,a),e.lineTo(r+o,a+l),e.stroke(),c)for(let h=1;h<=(c===2?14:11);h++){let u=t(),f=(t()-.13)*.56*(1-u*.64);i(r+o*u,a+l*u,o*f*(t()+.3),-Math.abs(o)*f*(.32+t()*1.33),c-1)}}for(let r=0;r<128;r++){let a=1-r/128;i(128,10+a*407,(r%2?1:-1)*(6+a*(42+t()*53)),(t()*.9-.23)*80*a+6,2)}let s=new bn(n);return s.colorSpace=en,new Gt({map:s,alphaTest:.39,side:ln,roughness:1})}function Wd(n,e,t){let i=document.createElement("canvas");i.width=i.height=128;let s=i.getContext("2d"),r=Qt(35);for(let c=0;c<200;c++){let h=r()*76+26,u=r()*72+28,f=r()*18+5,d=s.createRadialGradient(h,u,0,h,u,f);d.addColorStop(0,"rgba(255,255,255,"+.08*(1-Math.min(1,qe(h-64,u-64)/52))+")"),d.addColorStop(1,"rgba(255,255,255,0)"),s.fillStyle=d,s.fillRect(h-f,u-f,f*2,f*2)}let a=new bn(i),o=[];function l(c,h){let u=new yi(new vi({map:a,depthWrite:!1,transparent:!0,color:c,opacity:h}));return n.add(u),u}for(let c=0;c<46;c++){let h=l(e?9469812:12243673,.43);h.position.set(r()*1140-570,12+r()*47,-750+r()*840),h.scale.set(230+r()*290,44+r()*68,1)}for(let c=0;c<(t?16:43);c++)o.push(l(15333375,.56));return(c,h)=>{o.forEach((u,f)=>{let d=f*2.4,x=(h*.58+f*.227)%1,v=4+9*x;if(c.kind===1){let g=c.heading,p=qe(c.vx,c.vz),M=(f%2?1:-1)*(2.1+3.5*x),T=2+x*p*1.8;u.position.set(c.x-le(g)*T+Ee(g)*M,.74+c.sea*.41*le(h*2.2),c.z+Ee(g)*T+le(g)*M),u.scale.set(3+x*7,2+x*2,1),u.material.opacity=.77*(1-x)*Math.min(1,p/6);return}u.position.set(c.x+le(d)*v,c.sea+Math.sin(x*3.14)*1.8,c.z+Ee(d)*v),u.scale.set(4+x*6,1+4*x,1),u.material.opacity=.45*Math.sin(x*Math.PI)})}}function Xd(n,e,t){let i=(S,C)=>Zt(e,S,C),s=Qt(193+e.l*9+e.seed),r=e.l===5,a=e.l===11,o=e.rocks.filter(S=>S.lot),l=gt(n),c=t?220:380,h=new tn(1100,1140,c,c).rotateX(-Je/2).translate(0,0,-295),u=h.attributes.position,f=[],d=new Ze(9745003),x=new Ze(10590844),v=new Ze(4342326);for(let S=0;S<u.count;S++){let C=u.getX(S),F=u.getZ(S),D=i(C,F),O=Math.abs(C-Yi(e,F)),V=le(C*.091+F*.048)*Ee(F*.17)+.46*le(F*.24+C*.31)+.28*Ee(F*.59-C*.69);u.setY(S,D);let z=new Ze().copy(r?x:d).lerp(r?v:x,Fe(.44*V+.44,0,1));z.lerp(v,Fe((D-14)*.017,0,.78)).multiplyScalar(1.03+.28*V+.18*s()),f.push(z.r,z.g,z.b)}h.setAttribute("color",new xt(f,3)),h.computeVertexNormals();let g=new Gt({map:un("c1_1024",87),normalMap:un("n1_512",87),vertexColors:!0,roughness:.92});g.userData.patina=!0,g.customProgramCacheKey=()=>r?"crushed-stone":"grassland",g.onBeforeCompile=S=>{S.uniforms.detailGround={value:un(r?"c7_1024":"c2_1024")},S.vertexShader=`varying vec3 landscapePos;
`+S.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
landscapePos=position;`),S.fragmentShader=`varying vec3 landscapePos; uniform sampler2D detailGround;
`+S.fragmentShader.replace("#include <map_fragment>",`
 #include <map_fragment>
 vec2 p=landscapePos.xz;
 vec3 turfDetail=texture2D(detailGround,mat2(.93,.37,-.37,.93)*p*.088).rgb;
 float dry=texture2D(detailGround,p*.006).r;
 float run=sin(p.x*.10+p.y*.18)*.12+sin(p.y*.23-p.x*.08)*.24;
 float mask=smoothstep(-.17,.35,run+.38-dry*1.7+turfDetail.g*.28);
 vec3 stain=${r?"vec3(.58,.58,.61)":"vec3(.48,.74,.46)"};
 diffuseColor.rgb=mix(diffuseColor.rgb,turfDetail*stain,.19+.69*mask);
 `)},Ht(n,h,g).castShadow=!1;let p=new Gt({map:un("c7_1024"),color:5067606,roughness:.86,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),M=new Gt({map:p.map,color:9996647,roughness:.9}),T=new Gt({color:14999235,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-8});function y(S,C,F,D,O,V,z=null,L=!1){let $=O-D,W=Math.ceil($/1.5),j=Math.ceil(C/2),G=new tn(C,$,j,W),he=G.attributes.position,Z=G.attributes.uv;for(let ee=0;ee<he.count;ee++){let ie=he.getX(ee)+F,de=D+$/2-he.getY(ee),se=z===null?Yi(e,de)+ie:de,me=z===null?de:z-ie;he.setXYZ(ee,se,i(se,me)+V,me),Z.setXY(ee,ie*.14,de*.14)}let ce=[];for(let ee=0;ee<W;ee++)if(!(L&&ee%7>2))for(let ie=0;ie<j;ie++){let de=ee*(j+1)+ie;ce.push(de,de+j+1,de+1,de+1,de+j+1,de+j+2)}G.setIndex(ce),G.computeVertexNormals(),Ht(n,G,S).castShadow=!1}for(let S=-1;S<9;S++){let C=4-S*86;y(M,11,0,-208,208,.09,C),y(p,8,0,-206,206,.15,C),y(T,.19,0,-206,206,.21,C,!0)}for(let S of r?[-99,-54,0,54,99]:[0]){y(M,15,S,-776,151,.22),y(p,11.8,S,-776,151,.28);for(let C of[-1,1])y(T,.17,S+C*5.28,-776,151,.334);y(T,.23,S,-776,151,.34,null,!0)}for(let S of[-1,1]){let C;for(let F=-6;F<39;F++){let D=-18*F-9,O=Yi(e,D)+S*6.6,V=i(O,D);if(Y(l,Oe,O,V+.6,D,.18,1.35,.18),Y(l,He,O,V+1.09,D,.19,.32,.19),Y(l,_t,O,V+1.1,D+.104,.16,.13,.03),!(F%2||S>0)){O-=3,V=i(O,D),Y(l,5588020,O,V+4.7,D,.27,10.4,.27),Y(l,we,O,V+9.1,D,3.3,.2,.22);for(let z of[-1.38,0,1.38])if(Y(l,qt,O+z,V+9.37,D,.22,.55,.21),C)for(let L=0;L<6;L++){let $=function(W){return[C.x+(O-C.x)*W+z,C.y+(V-C.y)*W+9.55-1.34*le(Je*W),C.z+(D-C.z)*W]};ve(l,He,$(L/6),$((L+1)/6),.039,.039,4)}C={x:O,y:V,z:D}}}}let w=new Gt({map:un("c5_1024",2),color:13616551});for(let S of o){let{x:C,z:F}=S,D=i(C,F),O=gt(l,C,D,F),V=S.lot===2,z=V?16:11,L=V?13:9,$=V?7:4+s()*2,W=[7357496,3755349,4215121,8337445][Math.floor(4*s())];Y(O,5591113,0,-1.54,0,z+1,4,L+1),Y(O,w,0,$*.5,0,z,$,L);for(let j of[-1,1]){Y(O,W,j*z*.26,$+.89,0,z*.58,.29,L+1.6,0,0,-j*Math.atan(3.9/z));for(let G=-1;G<=1;G++)Y(O,qt,j*z*.503,$*.49,L*.29*G,.18,1.56,1.45),Y(O,Oe,j*z*.513,$*.49,L*.29*G,.19,.09,1.55);Y(O,we,j*z*.51,$,0,.21,.29,L+1.7),Y(O,Oe,j*z*.49,$*.5,L*.505,.2,$,.21),Y(O,qt,j*z*.34,$*.58,L*.503,1.9,1.64,.21)}if(Y(O,we,0,$+1.84,0,.41,.35,L+1.65),Y(O,V?we:W,0,$*.34,L*.505,V?6:1.89,$*.68,.18),Y(O,W,0,$*.74,L*.5+.6,V?7:3.7,.23,2,.15),V){for(let j=1;j<9;j++)Y(O,9148051,0,j*.51,L*.51,6,.06,.08);for(let j of[-1,1])for(let G=-7;G<=7;G+=2)Y(O,we,G,$+.98,j*L*.51,.06,1.75-Math.abs(G)*.22,.09);for(let j of[0,1]){let G=C+10+j*.82;ve(l,j?_t:we,[G,D+.3,F-9],[G,D+2,F-9],.3),ve(l,j?_t:we,[G,D+2,F-9],[G,D+2,F+9],.32),ve(l,j?_t:we,[G,D+2,F+9],[G,D-.7,F+9],.3)}}else{Y(O,6310717,2,$+1.41,-1,1,3.2,.93);for(let j=-3;j<=3;j++)Y(O,6836539,j*2,.24,-6,.17,2.9,.17);for(let j of[.56,1.34])Y(O,7626311,0,j,-6,12,.16,.15)}}if(r||a){for(let S of e.sites)if(S.type==="tank"){let C=gt(l,S.x,S.y,S.z);Y(C,8420209,0,-.17,0,22,.95,24);for(let F of[-1,1]){for(let D=0;D<6;D++)Y(C,D%2?He:_t,F*9.6,.42,8-D*3.5,.41,.44,3.51),Y(C,we,F*8.6,2,-10+D*3,.38,4,.35);for(let D of[0,1,2])ve(C,[we,13014332,at][D],[F*(8.6+D*.52),4,-10],[F*(8.6+D*.52),4,6],.235);ve(C,we,[F*9,0,-9],[F*9,12,-9],.13),Y(C,He,F*9,12,-9,2.14,1.3,.4),Y(C,16769957,F*9,12,-8.78,2,1.2,.12)}}}Yt(l);let E=[],m=[],A=[],_=[];for(let S=0;S<(t?6300:14200);S++){let C=s()*880-440,F=140-s()*890,D=Math.abs(C-Yi(e,F)),O=i(C,F);if(D<8||r&&D<148&&Math.abs(D%54-27)>15||Math.abs(C)<211&&Math.abs((F+856)%86-4)<6||o.some(W=>Math.abs(C-W.x)<W.r+3&&Math.abs(F-W.z)<W.r+2))continue;let V=r&&D<139,z=D>90;if(V&&e.sites.some(W=>qe(C-W.x,F-W.z)<18))continue;let L=.5+s()*.86,$=Ee(C*.083)*le(F*.083)+Ee(F*.13-C*.111)*.72;if(V||$<-.67){s()<.58&&A.push([C,O-.18,F,.4+L,.3+L*.35]);continue}if(s()<(z?.58:.44)&&D>11){let W=Math.min(19,(6+5*L+$*4)*(z?1:.82));E.push([C,O-.55,F,W*(.22+s()*.17),W])}else m.push([C,O-.38,F,L*2.2,L*2.6]);if(!t&&D<226&&S%3===0&&$>-.2)for(let W=0;W<6;W++){let j=C+le(W*8)*W*.82,G=F+Ee(W*8)*W*.82;Math.abs(j-Yi(e,G))>7.5&&_.push([j,i(j,G)-.22,G,1.3+L,1+.57*Ee(W*6.9)])}}for(let S of e.rocks)S.lot||A.push([S.x,i(S.x,S.z)-3,S.z,S.r,S.r*.72]);function P(S,C,F,D){let O=new Bt,V=new Fn(C,F,S.length),z=new Ze;S.forEach(([L,$,W,j,G],he)=>{O.position.set(L,$+(D?G/2:0),W),O.scale.set(j,G,j),O.rotation.y=s()*Je,O.updateMatrix(),V.setMatrixAt(he,O.matrix),V.setColorAt(he,z.setHSL(D?.195+s()*.142:.09,D?.15+s()*.37:.13,.28+s()*.37))}),V.receiveShadow=!0,V.castShadow=D&&S===E,n.add(V)}let U=sc();function B(S){let C=new tn(S,1),F=C.clone().rotateY(Je/2),D=new Rt;for(let O of["normal","position","uv"]){let V=C.attributes[O];D.setAttribute(O,new xt([...V.array,...F.attributes[O].array],V.itemSize))}return D.setIndex([...C.index.array,...Array.from(F.index.array,O=>O+4)]),D}if(P(E,B(1.9),U,!0),P(m,B(2.1),U,!0),_.length){let S=document.createElement("canvas");S.width=192,S.height=96;let C=S.getContext("2d");for(let D=0;D<490;D++){let O=10+s()*172,V=1-Math.abs(O-96)/93,z=84-s()*V*73,L=O+(s()-.5)*24;C.fillStyle=["#b4b87b","#c0c087","#9c9e70","#737853"][D%4],C.beginPath(),C.moveTo(L-2,96),C.quadraticCurveTo(L-2,z+6,O,z),C.lineTo(L+2,96),C.fill()}let F=new bn(S);F.colorSpace=en,P(_,B(1.63),new la({map:F,side:ln,alphaTest:.33}),!0)}P(A,new Oi(1,0),new Gt({map:p.map}),!1)}function Zh(n,e,t=16777215,i=0){return new Gt({map:un("c"+n+"_1024",e),normalMap:i?un("n"+n+"_512",e):null,color:t,roughness:.87})}function qd(n,e,t){let i=Qt(84+e.l*15+e.seed),s=e.kind===2,r=Zh(7,1,6777189,1),a=Zh(3,6,9799545,1),o=Zh(1,96,9799032,1),l=new Oi(1,1),c=l.attributes.position;for(let y=0;y<c.count;y++){let w=c.getX(y),E=c.getY(y),m=c.getZ(y),A=1+.17*le(w*6+m*3)*Ee(E*9);c.setXYZ(y,(w+E*.3)*A,E*A,m*A)}l.computeVertexNormals();let h=[],u=[];function f(y,w,E,m,A=m*.63,_=12,P=!0){h.push([y,w,E,m,A,m]);for(let U=0;U<_;U++){let B=i()*Je*2,S=.3+i()*.82,C=A*(1.3-S*.76),F=y+le(B)*S*m,D=E+Ee(B)*S*m;h.push([F,w,D,m*(.12+i()*.34),C,m*(.14+i()*.28)]),P&&m>28&&S<.9&&u.push([F,w+C*.68,D,3+i()*4,7+i()*9])}}for(let y=0;y<4;y++){let w=new tn(1,1,580,22),E=w.attributes.position;for(let A=0;A<E.count;A++){let _=E.getX(A)*2*Je,P=472+y*206+95*le(_*6+e.l)+260*Math.abs(Ee(_)),U=E.getY(A)+.5,B=_+e.l*.83+y*3,S=(.61+.27*le(B*7)+.19*Ee(B*18)+.08*le(B*53)+.039*Ee(B*140)+.021*le(B*232))*(73+y*62)*U,C=P+U*140+le(_*33+U*3)*24+le(_*69+U*23)*8;E.setXYZ(A,C*le(_),S-22,C*Ee(_)-302)}w.computeVertexNormals();let m=Ht(n,w,new Gt({color:[3361603,3556166,3425875,5988972][y],map:un("c2_1024",24),side:2}));m.castShadow=!1}for(let y of[-1,1])for(let w=0;w<16;w++){let E=y*(418+i()*126),m=170-w*67;f(E,-8,m,60+i()*65,55+i()*99,19)}if(s)Xd(n,e,t);else if(e.l===10)for(let y of e.rocks)f(y.x,-.7,y.z,y.r,y.r*.59,22);function d(y,w,E,m=!1){let A=new Fn(w,E,y.length),_=new Bt;return y.forEach(([P,U,B,S,C,F],D)=>{_.position.set(P,m?U+C*.44:U,B),_.scale.set(S,C,F||S),_.rotation.y=m?i()*.72:i()*Je*2,_.updateMatrix(),A.setMatrixAt(D,_.matrix),m&&A.setColorAt(D,new Ze().setHSL(.22+i()*.13,.18+i()*.23,.29+i()*.29))}),A.castShadow=A.receiveShadow=!0,n.add(A),A}if(e.l===6)for(let y of e.sites)for(let w=0;w<97;w++){let E=13+i()*22;u.push([y.x+le(w*7)*E,3,y.z+Ee(w*7)*E,3+i()*3,6+i()*11])}d(h,l,r);let x=d(u,new tn(1.8,1),sc(),!0),v=gt(n,0,0,0);if(!s){for(let y of[-1,1])for(let w=-2;w<=2;w++)ve(v,we,[y*9,-6,w*5],[y*9,3.2,w*5],.51),Y(v,_t,y*9,3.35,w*5,.85,.3,.86);if(e.kind){for(let y of[-1,1]){Y(v,we,y*10.3,2.89,0,3.64,.96,23),Y(v,a,y*10.3,3.39,0,3.7,.2,23);for(let w=-2;w<=2;w++)ve(v,we,[y*11.91,-7,w*5],[y*11.91,4.64,w*5],.16),Y(v,Oe,y*11.91,4.61,w*5,.33,.35,.34),Vt(v,He,y*8.38,2.28,w*5,.4,1.45,.51);ve(v,Oe,[y*11.91,4.38,-10],[y*11.91,4.38,10],.08)}Nt(v,_t,0,2.25,0,13,.095).rotation.x=Je/2}else{Y(v,we,0,2,0,21,1.34,23),Y(v,a,0,2.75,0,21,.3,23),Nt(v,Oe,0,2.95,0,8,.165).rotation.x=Je/2;for(let y of[-2,2])Y(v,Oe,y,2.96,0,1,.04,7);Y(v,Oe,0,2.96,0,4,.05,1.25)}}Yt(v);let g=gt(n,-41,0,-74);ve(g,Oe,[0,5,0],[0,34,0],4.2,2.48,36);for(let y=0;y<3;y++)ve(g,at,[0,9+y*9,0],[0,13+y*9,0],4.02-y*.53,3.78-y*.53,36);ve(g,He,[0,33.4,0],[0,34,0],3.92),ve(g,qt,[0,34,0],[0,38,0],2.36),ve(g,at,[0,38,0],[0,40,0],2.91,.24);for(let y=0;y<16;y++)ve(g,we,[3.65*le(y*.393),34,3.65*Ee(y*.393)],[3.65*le(y*.393),35.25,3.65*Ee(y*.393)],.06);Nt(g,we,0,35.25,0,3.65,.08).rotation.x=Je/2,Yt(g),Gi(g,16762485,0,36,2.5,14),e.l!==0&&n.remove(g);let p=new Set,M=-1;function T(y){if(!(y.l!==6||M===Math.floor(y.t*3))){M=Math.floor(y.t*3);for(let w=u.length-y.sites.length*97;w<u.length;w++){if(p.has(w))continue;let[E,,m]=u[w];y.fires.some(A=>A.b<.992&&Math.abs(A.x-E)<8&&Math.abs(A.z-m)<8)&&(x.setColorAt(w,new Ze(4075562)),x.instanceColor.needsUpdate=!0,p.add(w))}}}return{stone:r,plank:a,scorch:T}}function Pa(n,e,t,i,s=0){let r=gt(n,e,t,i),a=[at,1664912,3499090,15189299][s%4];Vt(r,s%2?Oe:_t,0,1.58,0,.2,.24,.21),Vt(r,He,0,1.56,.09,.178,.144,.155),Y(r,a,0,1.06,0,.53,.67,.35),Y(r,16741150,0,1.15,.03,.56,.45,.39),Y(r,He,0,1.03,.03,.57,.079,.4);for(let o of[-1,1])ve(r,He,[o*.15,.79,0],[o*.18,.06,0],.127),ve(r,a,[o*.24,1.26,0],[o*.42,1.38,.02],.099),ve(r,a,[o*.42,1.38,.02],[o*.53,o<0&&s%2?.99:1.71,.03],.084),Y(r,Oe,o*.169,1.17,.23,.081,.5,.02);return Yt(r)}function Yd(n,e,t){let i=gt(n,e.x,e.y,e.z);Y(i,t,0,-.25,0,8,.5,7.4);for(let r of[-1,1])for(let a of[-1,1])ve(i,we,[r*3.73,e.drifting?-1.7:-11,a*3.47],[r*3.73,1,a*3.47],.14),Y(i,_t,r*3.73,1,a*3.47,.32,.21,.32),ve(i,Oe,[r*3.73,.87,a*3.47],[r*3.73,.87,a*1.1],.06),Nt(i,at,r*3.98,.32,a*2.3,.465,.099).rotation.y=Je/2;Yt(i);let s=Pa(i,0,0,0,e.i);return{p:i,human:s}}function Ia(n){let e=gt(n),t=gt(e),i=[[-5.9,.06,1.52],[-5,1.01,1.39],[-3.18,1.67,1.12],[-1,1.84,.91],[3.96,1.8,.84],[4.5,1.62,.84]];for(let r of[-1,1]){let a;for(let[o,l,c]of i){let h=[l*r,c,o],u=[(l-.18)*r,-.43,o],f=[0,-.93,o],d=[0,c,o];a&&(Is(t,at,a.a,h,u,a.b),Is(t,He,a.b,u,f,a.c),Is(t,we,a.a,a.e,d,h),ve(t,He,a.a,h,.26),ve(t,Oe,a.rail,[l*r,c+.7,o],.034)),ve(t,we,h,[l*r,c+.7,o],.042),a={a:h,b:u,c:f,e:d,rail:[l*r,c+.7,o]}}Y(t,Oe,r*1.14,1.74,-.73,.17,1.75,4.35),Y(t,He,r*1.24,2.35,-.69,.054,1.12,3.72);for(let o=-1;o<=1;o++)Y(t,qt,r*1.28,2.35,o*1.21-.7,.05,1.03,1.11);ve(t,Oe,[1.41*r,1.1,4.22],[1.41*r,2.1,4.22],.036),Nt(t,at,1.35*r,1.82,1.35,.41,.115).rotation.y=Je/2,Y(t,He,r*.64,.37,4.78,.96,1.52,.84,-.13),Y(t,at,r*.64,.69,5.17,.85,.18,.04,-.13);for(let o=0;o<4;o+=1.3)Vt(t,He,r*1.99,.54,o,.154,.53,.19)}Y(t,Oe,0,1.62,-.66,2.27,1.35,4.5),Y(t,qt,0,2.35,-2.76,2.34,1.25,.17,-.29),Y(t,Oe,0,2.35,-2.82,.09,1.29,.19,-.29),Y(t,at,0,3.02,-.6,2.89,.19,4.52),Y(t,qt,0,2.42,1.45,2.19,.91,.14),Ai(t,"SAR  07",0,1.42,1.62,1.85,.51),Y(t,at,0,.22,4.44,3.4,1.17,.18),ve(t,Oe,[0,3,.38],[0,5,.48],.091),ve(t,we,[0,3.1,.98],[0,4.59,.46],.061),Y(t,Oe,0,4.4,.4,2.1,.16,.33);for(let r of[-1,1])ve(t,He,[r*.86,3.03,1.37],[r*.86,5.35,1.67],.022);Yt(t);let s=Gi(e,3585535,0,4.99,.5,2.4);return{h:e,beacon:s}}function Zd(n){let e=gt(n);Vt(e,He,0,.19,0,2.83,.51,2.83);for(let t=0;t<2;t++)Nt(e,t?at:_t,0,.47+t*.49,0,2.58,.33).rotation.x=Je/2;for(let t=0;t<8;t++){let i=t*Je*.25;Y(e,Oe,2.57*le(i),.98,2.57*Ee(i),.29,.7,.72,0,i)}return ve(e,_t,[0,.24,-1],[0,3.86,-1],.06),Y(e,at,.55,3.5,-1,1.13,.61,.04),Yt(e)}function La(n){let e=gt(n),t=gt(e);Y(t,He,0,.87,0,2.54,.84,8.23),Y(t,at,0,2.04,-2.84,2.64,2.54,2.34),Y(t,Oe,0,3.32,-2.79,2.69,.15,2.49),Y(t,qt,0,2.61,-4.01,2.46,1.03,.08,-.09),Y(t,He,0,1.61,-4.03,1.42,.72,.115);for(let r=0;r<5;r++)Y(t,we,0,1.33+r*.14,-4.11,1.37,.035,.047);Y(t,Oe,0,.84,-4.18,2.81,.35,.31),Y(t,at,0,2.02,1.37,2.61,2.31,5.66),Y(t,we,0,3.2,1.37,2.54,.1,5.57);for(let r of[-1,1]){Y(t,qt,1.34*r,2.58,-2.88,.067,.94,1.82),Y(t,Oe,1.34*r,1.89,-2.84,.06,.23,2.25),Y(t,He,1.59*r,2.62,-3.72,.23,.6,.16),ve(t,He,[1.28*r,2.61,-3.52],[1.59*r,2.61,-3.72],.04),Y(t,Oe,.99*r,1.5,-4.02,.52,.32,.09);for(let a=0;a<3;a++){Y(t,we,r*1.34,2.27,-.46+a*1.84,.11,1.61,1.68);for(let o=0;o<10;o++)Y(t,10264994,r*1.41,1.58+o*.15,-.46+a*1.84,.04,.107,1.63);Y(t,Oe,r*1.42,1.89,-.46+a*1.84,.06,.23,1.68)}for(let a of[-2.5,1.39,3.02])ve(t,He,[r*1.03,.68,a],[r*1.49,.68,a],.68,.68,32),ve(t,we,[r*1.47,.68,a],[r*1.51,.68,a],.402),ve(t,at,[r*1.49,.68,a],[r*1.53,.68,a],.203);Y(t,Oe,r*.92,3.36,1.41,.078,.14,5.59),Y(t,_t,r*.94,1.12,4.23,.56,.25,.15);for(let a=0;a<5;a++)Y(t,a%2?Oe:_t,r*(.2+a*.23),2.04,4.24,.185,1.17,.05,0,0,r*.42)}for(let r=0;r<14;r++)Y(t,Oe,0,3.37,-.74+r*.36,1.85,.094,.075);Y(t,He,0,3.48,-3.12,2.47,.22,.39),Ai(t,"R 07",0,2.88,4.25,1.45,.5,"white"),Yt(t);let i=gt(e,0,3.46,-1.96);ve(i,at,[0,0,0],[0,.53,0],.32),ve(i,at,[0,.53,.31],[0,.81,-1.16],.172),ve(i,He,[0,.8,-1.15],[0,.9,-1.52],.2,.14);let s=Gi(e,4688895,1,3.64,-3.13,2.6);return Gi(e,16723984,-1,3.64,-3.13,1.8),{h:e,cannon:i,beacon:s}}function Jd(n){let e=gt(n),t=gt(e);for(let s of[-1,1]){let r;for(let[a,o,l]of[[-20,.15,4.2],[-17,3.6,3.8],[-12,5,3.5],[-7,5.5,3.1],[5,5.5,3.1],[8,4.6,3.1]]){let c=[o*s,l,a],h=[o*s*.89,.45,a],u=[o*s*.68,-2,a],f=[0,l,a];r&&(Is(t,Oe,r.a,c,h,r.b),Is(t,at,r.b,h,u,r.c),Is(t,we,r.a,r.e,f,c),ve(t,He,r.a,c,.19)),r={a:c,b:h,c:u,e:f}}for(let a=0;a<24;a++){let o=a-16,l=Math.min(5.45,4+(o+16)*.35);ve(t,Oe,[s*l,3.2,o],[s*l,4.25,o],.046),ve(t,Oe,[s*l,4.25,o],[s*Math.min(5.45,l+.35),4.25,o+1],.051),a%3===0&&(Nt(t,He,s*(l+.26),2,o,.59,.18).rotation.y=Je/2)}Y(t,at,s*4.4,4.05,-8,.86,1.62,4);for(let a=0;a<3;a++)Y(t,qt,s*3.8,6.8,-11+a*1.37,.12,1.18,1.1)}Y(t,Oe,0,4.8,-9.5,7,3.2,6),Y(t,Oe,0,6.83,-9.5,7.52,1.65,4.9),Y(t,at,0,7.8,-9.5,8.4,.35,5.62);for(let s=-2;s<=2;s++)for(let r of[-1,1])Y(t,qt,s*1.38,6.83,-9.5+r*2.46,1.18,1.1,.08);ve(t,we,[0,7.9,-10],[0,11.7,-10],.17),ve(t,Oe,[-2,10,-10],[2,10,-10],.12),Vt(t,Oe,-2,8.51,-10,1,1,1),Y(t,2582623,0,3.17,0,10.6,.17,11.5),Nt(t,Oe,0,3.29,0,4.6,.115).rotation.x=Je/2;for(let s of[-1,1])Y(t,Oe,s*1.47,3.29,0,.65,.06,5);Y(t,Oe,0,3.29,0,3,.06,.7),Y(t,we,0,1.05,7.94,9.1,4.1,.16),Yt(t);let i=Nt(e,new Kt({color:8126434}),0,3.45,0,11,.14);return i.rotation.x=Je/2,e}function Kd(n,e,t,i,s,r,a,o,l,c,h=!1){let u=gt(n,e,t,i);u.rotation.y=c,Y(u,o,0,r/2,0,s,r,a),Y(u,l,0,r,0,s+.65,.33,a+.63),h||Y(u,l,s*.3,r+.84,-a*.19,s*.23,1.35,a*.38);for(let f=0;f<Math.min(5,r/3);f++)for(let d=-1;d<=1;d++)Y(u,qt,d*s*.28,1.4+f*3,a*.501,s*.2,1.34,.09),Y(u,we,s*.501,1.4+f*3,d*a*.25,.09,1.35,a*.17);for(let f of[-1,1]){Y(u,l,s*f*.5,r+.31,0,.23,.67,a+.52),Y(u,we,s*f*.484,r*.5,a*.512,.152,r,.152);for(let d=0;d<3;d++)Y(u,2702659,s*f*.51,r-.79,d*1.62-a*.28,.33,.44,1.36)}for(let f=0;f<2;f++)Y(u,f?8945266:10982780,-s*.31,r+.65,-a*.22+f*1.67,2.12,1,1.38),Y(u,we,-s*.31,r+.88,-a*.13+f*1.67,1.92,.29,.07);if(!h&&r>9)for(let f=0;f<3;f++){let d=2.85+3*f;Y(u,l,0,d,a*.53,s*.94,.23,1.72),Y(u,we,0,d+.9,a*.53+.86,s*.94,.095,.08);for(let x=-3;x<=3;x++)Y(u,we,x*s*.145,d+.43,a*.53+.86,.077,1,.076)}return h&&(u.rotation.z=.19*le(e)),u}function s1(n,e){let t=Qt(e.l*480+16),i=gt(n),s=e.l,r=e.kind,a=new Gt({map:un("c5_1024",2),color:14076843});if(r!==2&&[3,4,10,11].includes(s))for(let{i:o,x:l,z:c,h,w:u,lane:f,paint:d,yaw:x,reach:v,tilt:g}of qa(e)){let p=Math.sign(l),M=[we,8404272,4744547,5592402][o%4];Kd(i,l,-4,c,u,h+2,f,d>.63?8945002:a,M,x,s===3);let T=s===3?.55:1.15;Y(i,5527898,l+p*7,T-5,c,(v+7)*2,10,26),Y(i,8748914,l+p*7,T,c,(v+7)*2,.21,26);for(let w=-2;w<=2;w++)Y(i,4081737,l-p*v,T-1.4,c+w*5,.92,4.5,.77),Y(i,w%2===0?_t:He,l-p*v,T+.18,c+w*5,.98,.25,4.98);let y=gt(i,l-p*(v-1.5),T,c-8);if(Y(y,we,0,3,0,.18,6,.18),Y(y,we,-p,6,0,2.2,.15,.15),Y(y,16764812,-p*1.9,5.9,0,.89,.28,.54),s===3&&(y.rotation.z=g),o%3!==1)for(let w=0;w<2;w++){let E=gt(i,l-p*(v-3.6),T+1.31,c+w*7-4);Y(E,w?9658698:4679027,0,0,0,2.54,2.57,6.2);for(let m=-4;m<=4;m++)Y(E,we,-1.27*p,0,m*.66,.09,2.5,.078)}}if(s===5)for(let o of[-1,1])for(let l=0;l<13;l++){let c=o*(193+10*le(l)),h=21-l*34;ve(i,we,[c,.1,h],[c,24,h],3.7,2.35);for(let u=0;u<4;u++)ve(i,u%2?Oe:at,[c,24+u*4,h],[c,28+u*4,h],2.35-u*.23,2.12-u*.23);for(let u=0;u<3;u++)ve(i,u===0?_t:we,[c-8+u,6,h-20],[c-8+u,6,h+21],.39);Y(i,we,c-7,3,h-13,3.45,6,.42)}if(s===1||s===7||s===8)for(let o=0;o<12;o++){let l=(o%2?1:-1)*(295+t()*115),c=-o*62;ve(i,Oe,[l,-7,c],[l,69,c],2.7,1.2),Vt(i,we,l,69,c,2,2,4);for(let h=0;h<3;h++){let u=o+h*2.094;ve(i,Oe,[l,69,c+4],[l+le(u)*34,69+Ee(u)*34,c+4],1.26,.1)}}if(s===4||s===10||s===11&&r===1)for(let o of[-198,-417]){Y(i,we,0,17,o,747,1.9,12);for(let l of[-1,1]){Y(i,at,0,19,o+5*l,747,.38,.45);for(let c=-361;c<=361;c+=11)Y(i,Oe,c,18,o+5*l,.22,2,.24)}for(let l of[-1,1])for(let c of[155,315]){Y(i,we,c*l,8,o,6,18,10);for(let h of[-1,1])ve(i,we,[c*l,7,o],[c*l+32*h,17,o],1)}}if(s===6)for(let o of e.sites)for(let l=0;l<24;l++)Ht(i,new Oi(1,1),a,o.x+le(l)*35,1,o.z+Ee(l)*35).scale.set(4+t()*5,2+t()*3,5+t()*4);Yt(i)}var rc=[],$d=[];function r1(){if(!rc.length)for(let n of[!0,!1]){let e=n?16:8,t=n?rc:$d,i=new Image;for(let r=0;r<e;r++){let a=new pn;a.colorSpace=en,t.push(new vi({map:a,depthWrite:!1,blending:n?ls:os,transparent:!0,opacity:n?.89:.72,fog:!n}))}i.onload=()=>{for(let r=0;r<e;r++){let a=document.createElement("canvas");a.width=n?128:192,a.height=n?208:192;let o=a.getContext("2d"),l=n?r:r+32;o.drawImage(i,l%8*a.width,Math.floor(l/8)*a.height,a.width,a.height,0,0,a.width,a.height);let c=o.getImageData(0,0,a.width,a.height),h=c.data;for(let f=0;f<h.length;f+=4){let d=Math.min(1,(h[f]+h[f+1]+h[f+2])/(n?130:220));n?(h[f]=255,h[f+1]=d**2*183,h[f+2]=d**6*77,h[f+3]=255*d):(h[f]=h[f+1]=h[f+2]=18+64*(h[f]/255),h[f+3]=255*d)}for(let f=0;f<h.length;f+=4){let d=(f/4%a.width+.5)/a.width,x=(Math.floor(f/4/a.width)+.5)/a.height,v=Fe(Math.min(d,x,1-d,1-x)*(n?5:4.8),0,1);h[f+3]*=v*v*(3-2*v)}o.putImageData(c,0,0);let u=t[r].map;u.image=a,u.needsUpdate=!0}};let s=(n?"fire":"puff_a")+".webp";i.src=window.SAR_LOCAL?.[s]??"a/"+s}}function jd(n,e,t,i){let{l:s,kind:r}=e,a=r===1,o=r===2,l=!r,c=Qt(s+123);s1(n,e);let h=e.sites.map(S=>{if(S.type==="lift"&&s!==3){let D=Yd(n,S,t);if(S.drifting){Y(D.p,at,0,-1.1,0,8,1.73,7.4);for(let O of[-1,1])Vt(D.p,He,O*3,-2.5,0,1.52,2.2,4.6)}if(S.crane){let O=gt(D.p,4,0,-2);ve(O,we,[0,0,0],[0,7.5,0],.24);let V=gt(O,0,7,0);Y(V,_t,-2.4,0,0,6.3,.27,.34),ve(V,we,[0,.47,0],[-5.2,0,0],.05),ve(V,He,[-5.2,0,0],[-5.2,-3.5,0],.05),Y(V,_t,-5.2,-3.5,0,.53,.65,.53),D.arm=V}return D}let C=gt(n,S.x,S.y,S.z),F;if(S.type==="raft"&&(Zd(C),F=Pa(C,0,.75,0,S.i)),S.type==="tow"){let D=Ia(C);D.h.scale.setScalar(1.21),D.h.rotation.y=1.35,Y(D.h,we,0,1.4,3.2,2.78,.65,1.66);for(let O of[-1,1])ve(D.h,we,[O*1.6,1,4],[O*1.6,4.1,3.3],.071),ve(D.h,we,[O*1.6,4.1,3.3],[O*1.6,3,1.46],.055);ve(D.h,we,[-1.6,4.1,3.3],[1.6,4.1,3.3],.081)}if(S.type==="roof"||s===3){Kd(C,0,-11,0,12,11,11,12695463,7095352,0),Y(C,we,-3,.7,-3,2.4,1.4,2.5);for(let D of[-1,1]){Y(C,5067087,D*5.9,-7,0,.65,14,11.2),Y(C,we,D*5.8,.46,0,.11,.12,11.2);for(let O=-2;O<=2;O++)Y(C,we,D*5.8,.19,2.6*O,.1,.72,.11)}if(s===3){for(let D=-1;D<=1;D++){let O=gt(C,7.7+D*2,-5,D*3);Y(O,7760729,0,0,0,6,1.7,4,.35,.1,.55);for(let V=-1;V<=1;V++)ve(O,we,[0,0,V],[2+D,2.4+D,V+.6],.063)}Y(C,Oe,3.5,.84,4.33,.14,1.78,.17),Y(C,at,4,1.48,4.33,.91,.52,.09)}if(s===3)for(let D=0;D<8;D++)Y(C,6841175,(D%2?1:-1)*(c()*4+6),-6+c()*3,D*2-7,4,4,5,c(),c(),c());Yt(C),F=Pa(C,0,0,0,S.i)}if(S.type==="gate"){for(let D of[-1,1])Y(C,we,D*11,2,-6,4,13,7),Y(C,_t,D*11,9,-6,4.4,1.2,7.1);Y(C,Oe,0,9,-6,25,1,4);for(let D of[-1,1]){for(let O=0;O<10;O++)Y(C,O%2?He:_t,D*11,4,-2.47,3.51,.93,.09,0,0,D*.83);Y(C,we,D*10,10.41,-6,4,1.82,3.99),Y(C,qt,D*10,10.62,-3.94,3.63,.84,.11)}Y(C,we,0,10.5,-4,25,.12,.12);for(let D=-8;D<=8;D++)Y(C,we,D*1.4,10,-4,.088,1,.088);Ai(C,"GATE  "+(S.i+1),0,7,-5.4,7,1.63,"white");for(let D=-4;D<=4;D++)Y(C,4347747,D*2,2,-6,1.88,11,.55);ve(C,at,[0,3,-4],[0,13,-4],.23),Yt(C)}if(S.type==="tank"){ve(C,6642770,[0,0,0],[0,.24,0],8.42,8.42,48),Nt(C,we,0,10.99,0,6.35,.059).rotation.x=Je/2;for(let D=0;D<25;D++)ve(C,we,[le(D*.2513)*6.35,10,Ee(D*.2513)*6.35],[le(D*.2513)*6.35,11,Ee(D*.2513)*6.35],.044);for(let D of[-1,1]){ve(C,we,[D*5.3,1.33,0],[D*7.4,1.33,0],.25),ve(C,we,[D*7.4,1.33,0],[D*7.4,1.33,-10],.25),ve(C,we,[D*7.4,0,-10],[D*7.4,1.33,-10],.25);for(let O of[-2,-6,-9])Y(C,_t,D*7.4,.68,O,.78,1.24,.17)}ve(C,Oe,[0,0,0],[0,10,0],6.45,6.45,48),ve(C,we,[0,10,0],[0,11,0],6.46,1);for(let D of[1,7,9])Nt(C,at,0,D,0,6.5,.18).rotation.x=Je/2;for(let D of[-1,1])Y(C,we,D*.58,5,6.65,.09,10,.13);for(let D=0;D<20;D++)Y(C,we,0,D*.5,6.65,1.24,.068,.11);Ai(C,"T 0"+(S.i+1),-2.6,4.8,6.15,3,1.6,"#213242",-.41),Yt(C)}return{p:C,human:F}}),u=e.relief?Jd(n):null,f=h.some(S=>S.human)?h.map((S,C)=>Pa(n,0,0,0,C)):[],d=e.breaks?.map(S=>{let C=gt(n,S.x,Zt(e,S.x,S.z)+.45,S.z);ve(C,Oe,[0,0,0],[0,2.2,0],.12),Y(C,43707,0,2.3,0,.76,.81,.76);let F=Nt(C,new Kt({color:5434879}),0,.45,0,3.2,.136);return F.rotation.x=Je/2,{q:C,hoop:F}});for(let S of e.inlets||[]){let C=Nt(n,new Kt({color:7469823}),S.x,1.38,S.z,16,.21);C.rotation.x=Je/2;for(let F=0;F<6;F++)Vt(n,_t,S.x+15*le(F*Je/3),.4,S.z+15*Ee(F*Je/3),.61,1,.61)}let x=new ur(new Rt().setFromPoints(Array.from({length:24},()=>bt())),new ts({color:16765304}));n.add(x),x.frustumCulled=!1;let v=s===7?ve(n,new Kt({color:16759357}),[0,0,0],[0,1,0],.083):null,g=e.eye?Nt(n,new Kt({color:10809055,transparent:!0,opacity:.61}),0,3,0,114,.65):null;g&&(g.rotation.x=Je/2);let p=s===9?La(n).h:null,M=e.fires.length||s===5;(M||!e.l)&&r1();let T=[],y=[],w=[];if(M){for(let S=0;S<(i?55:125);S++){let C=new yi(rc[0]);n.add(C),y.push(C)}for(let S of e.sites){let C=new pa(16734995,540,40,1.6);n.add(C),w.push(C);let F=[];for(let D=0;D<(i?10:25);D++){let O=new yi($d[D%8]);n.add(O),F.push(O)}T.push(F)}}let E=o?Gd(n,e):null,m=o&&e.fires.length?Vd(n,e):null,A=s===6?Hd(n):null,_=null;if(M){let S=new Rt;S.setAttribute("position",new rn(new Float32Array(330*3),3)),_=new Ui(S,new Mi({size:.147,color:16751670,transparent:!0,opacity:.75,depthWrite:!1,blending:ls})),_.frustumCulled=!1,n.add(_)}let P=null,U=null,B=null;return(S,C,F,D,O,V)=>{if(u){let L=S.relief;u.position.set(L.x,.28*gn(S,L.x,L.z,C),L.z),u.rotation.y=-Math.atan2(L.vx,-L.vz)}if(f.forEach((L,$)=>{let W=S.aboard?.indexOf($)??-1,j=S.handover,G=j?.ids.indexOf($)??-1;if(L.visible=!1,W!==-1&&a)L.visible=!0,L.position.copy(V.localToWorld(bt((W-.5)*1.67,.94,2.25))),L.rotation.y=-S.heading+Math.PI;else if(G!==-1&&C-j.t<5.4){let he=j.post?S.support:S.base,Z=C-j.t;if(!he)return;if(L.visible=!0,j.moving&&u){L.position.copy(u.localToWorld(bt(1.4*G-.7,3.34,-Math.min(5,Z*1.35)))),L.rotation.y=u.rotation.y+Math.PI;return}l&&!j.post?L.position.set(3+G*1.6,2.94+.08*le(C*9),-Z*1.6):j.post?L.position.set(he.x+(B?.u??9)-.5+G,.92+gn(S,he.x+(B?.u??9),he.z+(B?.v??0),C),he.z+(B?.v??0)+2.36):L.position.set(10.2,3.51,G*1.6-Z),L.rotation.y=Math.PI}}),d?.forEach(({q:L,hoop:$},W)=>{let j=S.breaks[W];$.scale.setScalar(1-j.wet),L.visible=j.wet<1}),S.support){P||(P=(o?La(n):Ia(n)).h,U=Nt(n,new Kt({color:8454094}),0,1.9,0,15,.14),U.rotation.x=Je/2);let L=S.support;if(!B){let j=o?S.rocks:[...S.rocks,...S.sites.filter(he=>he.type==="lift"&&!he.drifting||he.type==="bomb").map(he=>({...he,r:he.type==="bomb"?43:14+he.i*2}))],G=-1/0;for(let he of[9,12,16,21,25])for(let Z=0;Z<16;Z++){let ce=Ee(Z*Je/8)*he,ee=le(Z*Je/8)*he,ie=Math.min(5,...j.map(de=>qe(L.targetX+ce-de.x,L.targetZ+ee-de.z)-de.r))-he*.17;ie>G&&(G=ie,B={u:ce,v:ee})}}let $=L.x+B.u,W=L.z+B.v;P.position.set($,o?Zt(S,$,W)+.29:gn(S,$,W,C)-.06,W),P.rotation.y=L.ready?0:-Math.atan2(L.targetX-L.x,L.z-L.targetZ),U.visible=L.ready,U.position.set(L.x,o?Zt(S,L.x,L.z)+.75:2,L.z)}if(p&&p.position.set(S.convoy.x,Zt(S,S.convoy.x,S.convoy.z)+.29,S.convoy.z),g&&g.position.set(S.eye.x,4,S.eye.z),v&&(v.visible=S.tow!==null),x.visible=S.tow!==null,x.visible){let L=S.sites[S.tow],$=x.geometry.attributes.position,W=bt(S.x,1.6+gn(S,S.x,S.z,C),S.z),j=bt(L.x,2+gn(S,L.x,L.z,C),L.z);v&&(v.position.lerpVectors(W,j,.5),v.scale.y=W.distanceTo(j),v.quaternion.setFromUnitVectors(bt(0,1,0),j.clone().sub(W).normalize()));for(let G=0;G<24;G++){let he=G/23;$.setXYZ(G,S.x+(L.x-S.x)*he,W.y+(j.y-W.y)*he,S.z+(L.z-S.z)*he)}$.needsUpdate=!0}h.forEach(({p:L,human:$,arm:W},j)=>{let G=S.sites[j];L.position.set(G.x,G.y,G.z),W&&(W.rotation.y=1.45-1.3*le((S.t-S.t0)*.86+j)),a&&["raft","tow"].includes(G.type)&&(L.position.y=gn(S,G.x,G.z,C),L.rotation.z=.14*le(C*1.76+j),L.rotation.x=.125*Ee(C*1.5+j),G.type==="tow"&&G.done&&(L.visible=!1)),G.type==="gate"&&G.done&&(L.position.y=-14),$&&($.visible=!G.done&&!G.hidden,$.position.set(0,G.type==="raft"?.75:0,0),S.hook===j&&($.position.copy(L.worldToLocal(F.clone())).y-=1.45))});let z=Zn(S,S.x,S.z);if(M){let L=S.fires.filter(W=>W.h>.15);s===5&&(L=S.sites.filter(W=>!W.done).map(W=>({...W,h:W.heat/100,id:W.i}))),L.sort((W,j)=>Ae(S,W)-Ae(S,j));let $=_.geometry.attributes.position;for(let W=0;W<$.count;W++){let j=L[W%L.length];if(!j){$.setXYZ(W,0,-40,0);continue}let G=(C*.38+.0017*W*W)%1;$.setXYZ(W,j.x+3*le(W*37+G)+z.x*G,j.h*2+G*11+S.sites[j.id].y+(s===5?10:0),j.z+3*Ee(W*29+G)+z.z*G)}$.needsUpdate=!0,y.forEach((W,j)=>{let G=L[j%L.length];if(W.visible=!!G&&j<(s===5?L.length*7:L.length*3),!W.visible)return;let he=S.sites[G.id],Z=s===5?he.y+10:o?Zt(S,G.x,G.z):6,ce=.5+.5*le(75*j+C*4.3),ee=j%3===0?.55:1;W.position.set(G.x+2.4*le(j*7)+z.x*.14,Z+G.h*(3.2+1.83*ce)*ee,G.z+2.45*Ee(j*4)+z.z*.14),W.scale.set(8+2*ce,(13*G.h+3+4*ce)*ee,1),W.material=rc[(j+Math.floor(C*17))%16]}),S.sites.forEach((W,j)=>{let G=W.y+(s===5?10:0),he=W.done?S.t-(W.completedAt??-100):0,Z=W.done?0:s===5?W.heat/100:Math.min(1,L.filter(de=>de.id===j).length/9),ce=Fe(1-he/14,0,1),ee=w[j];ee.position.set(W.x,G+5,W.z),ee.intensity=Z*(610+260*le(C*11+j));let ie=L.filter(de=>de.id===j).sort((de,se)=>de.x-se.x||de.z-se.z);T[j].forEach((de,se)=>{let me=(C*.135+se*.3819+j*.21)%1;de.visible=ce>0;let Ye=ie[se%ie.length]||W;de.position.set(Ye.x+le(se*53)*(3+me*7)+z.x*me*4.6,G+6+me*49+he*1.6,Ye.z+Ee(se*8)*(3+me*7)+z.z*me*4.6),de.scale.setScalar((s===6?Fe((Ae(S,W)-9)/40,.32,1):1)*(15+me*42)*Math.sqrt(.5*ce+.5*Z)*Math.min(1,(1-me)*6))})})}E?.(S,C,D,O),m?.(S),A?.(S)}}function Qd(n,e,t,i,s){let r=t?120:i?190:380,a=new tn(2,2,r,r).rotateX(-Math.PI/2),o=a.attributes.position;for(let u=0;u<o.count;u++){let f=d=>d*(116+1580*d**4);o.setXYZ(u,f(o.getX(u)),0,f(o.getZ(u)))}let l={startT:{value:e.t0},front:{value:0},boat:{value:e.kind===1?1:0},clock:{value:0},amp:{value:1},wash:{value:new Lt},dark:{value:s?1:0},noiseTex:{value:un("n7_512")},shore:{value:Array.from({length:14},()=>bt(0,0,-500))}},c=t?new Gt({color:1663602,roughness:.26,metalness:.38,normalMap:l.noiseTex.value}):new Pn({uniforms:l,vertexShader:`
 varying vec3 wp;
 uniform float clock,amp,front,startT;
 void main(){
 wp=(modelMatrix*vec4(position,1.)).xyz;
 float x=wp.x,z=wp.z,t=clock;
 wp.y=amp*(1.15*sin(.086*x+.122*z-1.67*t)+.61*sin(.184*x-.069*z-1.35*t)+.32*sin(.22*x+.31*z-2.04*t)+.17*sin(.55*z-.14*x-2.9*t));
 if(front!=0.){float q=mod(t-startT-9.-(z+front*.47*x)/13.+12.,24.)-12.;wp.y+=2.23*exp(-q*q*14.);}
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
 }`,fragmentShader:`
 varying vec3 wp;
 uniform vec4 wash;
 uniform float clock,amp,dark,boat;
 uniform vec3 shore[14];
 uniform sampler2D noiseTex;
 void main(){
 vec3 V=normalize(cameraPosition-wp);
 float t=clock,d=distance(cameraPosition,wp);
 vec2 uv=wp.xz;
 vec2 m=texture2D(noiseTex,uv*.036+t*vec2(-.018,.021)).rg-.5;
 vec2 b=texture2D(noiseTex,uv*.149+m*.14-t*vec2(.042,.02)).rg-.5;
 vec2 fine=texture2D(noiseTex,uv*.59+t*.038).rg-.5;
 vec3 N=normalize(cross(dFdx(wp),dFdy(wp)));
 vec2 ripple=(m*.64+b*.43+fine*.29)*clamp(1.4-d*.003,.25,1.);
 N=normalize(N+vec3(ripple.x,0.,ripple.y));
 vec3 R=reflect(-V,N);
 float fr=.028+.88*pow(1.-max(0.,dot(V,N)),4.);
 vec3 L=normalize(vec3(.41,.215,-1.));
 vec3 fog=mix(vec3(.28,.37,.42),vec3(.78,.52,.33),dark);
 float gleam=max(0.,dot(R,L));
 vec3 sky=mix(fog,vec3(.105,.19,.31),smoothstep(.0,.85,R.y));
 vec3 sun=vec3(1.,.72,.39);
 sky+=sun*(pow(gleam,14.)*.72+pow(gleam,230.)*2.);
 float edge=600.;
 for(int i=0;i<14;i++)edge=min(edge,length(uv-shore[i].xy)-shore[i].z);
 edge+=1.2*sin(uv.x*.73+uv.y*.24)+1.4*cos(uv.y*.54);
 float shallows=1.-smoothstep(0.,27.,edge);
 vec3 sea=mix(vec3(.004,.034,.057),vec3(.013,.133,.152),clamp(.28+wp.y*.105+shallows*.6+N.z*.42,0.,1.));
 vec3 color=mix(sea,sky,fr)+sun*(pow(gleam,660.)*12.+pow(gleam,74.)*.115);
 float h=length(uv-wash.xy),r=length(uv-wash.xy+4.*wash.zw);
 float f=m.x+b.y*.78+fine.x*.63;
 float sp=length(wash.zw);
 vec2 back=-wash.zw/(sp+.01);
 vec2 rel=uv-wash.xy;
 float ab=dot(back,rel);
 float wing=abs(dot(vec2(back.y,-back.x),rel));
 float foam=smoothstep(1.46,2.17,wp.y/max(amp,.1)+f*2.48-N.z*.84)*.68;
 float patchNoise=texture2D(noiseTex,uv*.057+vec2(t*.013,-t*.02)).x-.5;
 foam+=(1.-smoothstep(.2,4.5,edge+f*8.+sin(t*2.1+edge)+patchNoise*13.))*(.21+f*2.1+patchNoise*2.2+wp.y*.12);
 float rotor=sin(h*3.5-t*9.)*.16+.14;
 float washRadius=h+f*11.+patchNoise*10.;
 foam+=(1.-boat)*smoothstep(3.,6.,washRadius)*(1.-smoothstep(7.,14.,washRadius))*(.08+rotor*.36+f*1.4+patchNoise*1.7);
 foam+=boat*(1.-smoothstep(1.8,5.8,h+f*4.))*(.13+f+sp*.024);
 
 foam+=boat*smoothstep(2.,10.,sp)*smoothstep(-2.,6.,ab)*(1.-smoothstep(12.,44.,ab))*(1.-smoothstep(.4,3.,abs(wing-ab*.23+f*3.)))*.76;
 color+=vec3(.04,.13,.15)*(1.-smoothstep(3.,12.,h));
 color*=.36+.64*smoothstep(1.3,6.5,h+f*1.4);
 color=mix(color,vec3(.54,.66,.72)*(.8+f*.53),clamp(foam,0.,1.));
 color=mix(color,fog,1.-exp(-d*d*.0000036));
 gl_FragColor=vec4(color,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}),h=Ht(n,a,c);return h.frustumCulled=h.receiveShadow=h.castShadow=!1,(u,f)=>{h.position.set(u.x,0,u.z),l.clock.value=f,l.front.value=u.l===1?u.phase?-1:1:0,l.amp.value=u.sea,l.wash.value.set(u.x,u.z,u.vx,u.vz);let d=0;for(let x of[...u.rocks,...u.sites,u.base].slice(0,14))l.shore.value[d++].set(x.x,x.z,x.r||(x.type?x.type==="raft"?2:x.type==="bomb"?43:x.type==="lift"&&!x.drifting?13+x.i*2:7:-14));if(t){for(let x=0;x<o.count;x++)o.setY(x,gn(u,h.position.x+o.getX(x),h.position.z+o.getZ(x),f));o.needsUpdate=!0,a.computeVertexNormals()}}}async function ep(n,e=!1){let t,i=!1,s=new URLSearchParams(location.search);t=new tc({canvas:n,antialias:/*ps+*/!!self.__ps||/*ps-*/!e,powerPreference:"high-performance",preserveDrawingBuffer:s.has("qa")}),t.toneMapping=xa,t.toneMappingExposure=1.08,t.shadowMap.enabled=!e,t.shadowMap.type=Ms;let r=new Sn(47,1,.27,3200),a,o,l,c,h=bt(),u=bt(),f=!0,d=0;function x(p,M,T){let y=bt(p*2/innerWidth-1,1-M*2/innerHeight,.3).unproject(r).sub(r.position).normalize(),w=bt(T.x,0,T.z);for(let E=0;E<5;E++)w.copy(r.position.clone().addScaledVector(y,(Zt(T,w.x,w.z)-r.position.y)/Math.min(-.01,y.y)));return{aim:Math.atan2(w.x-T.x,T.z-w.z),range:qe(w.x-T.x,w.z-T.z)}}function v(){r.aspect=innerWidth/innerHeight,r.updateProjectionMatrix(),t.setSize(innerWidth*(e/*ps+*/&&!self.__ps/*ps-*/?.72:crisp.ratio(1/*ps+*/,...(self.__ps?[0,0,0.72]:[])/*ps-*/)),innerHeight*(e/*ps+*/&&!self.__ps/*ps-*/?.72:crisp.ratio(1/*ps+*/,...(self.__ps?[0,0,0.72]:[])/*ps-*/)),!1)}v(),crisp.on(v),window.addEventListener("resize",v);function g(p){if(a){let Z=new Set,ce=new Set(Ca.values());a.traverse(ee=>{ee.geometry&&!ee.isSprite&&Z.add(ee.geometry),ee.material&&!ce.has(ee.material)&&(Z.add(ee.material),ee.material.map?.isCanvasTexture&&Z.add(ee.material.map)),ee.shadow&&Z.add(ee.shadow),ee.isInstancedMesh&&Z.add(ee)}),Z.forEach(ee=>ee.dispose())}a=new Zr,l=p,c=p.phase,f=!0;let M=p.kind===2,T=[2,5,6,8,9].includes(p.l)||p.phase===2,y=un(T?"sky_kloppenheim_06_4k":"sky_scythian_tombs_4k");if(y.mapping=ws,a.background=a.environment=y,a.backgroundRotation.y=2.51,a.environmentRotation.y=2.51,a.backgroundIntensity=1.55,!i){let Z=Ht(a,new Bi(2400,48,24),new Pn({side:xn,depthWrite:!1,uniforms:{skyMap:{value:y},fogTint:{value:new Ze(T?14985853:9017762)},warm:{value:T?1:0}},vertexShader:"varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec3 v;uniform sampler2D skyMap;uniform vec3 fogTint;uniform float warm;
 void main(){
 vec3 p=normalize(v);
 vec3 cloud=texture2D(skyMap,vec2(.54+atan(p.x,-p.z)*.15915,.51+asin(p.y)*.31831)).rgb;
 float sun=max(0.,dot(p,normalize(vec3(.45,.175,-1.))));
 vec3 col=mix(fogTint,cloud*1.46,smoothstep(.04,.32,p.y));
 col+=vec3(1.,.71,.4)*(pow(sun,39.)*.37+pow(sun,480.)*.84+pow(sun,8400.)*3.5);
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));Z.castShadow=!1,Z.renderOrder=-100,a.background=null}a.fog=new Yr(T?14985853:9017762,M?.0035:.00185),t.toneMappingExposure=p.card===4?.46:1.08;let w=new ga(T?16759925:16768945,T?3.9:3.3);p.card===4&&(w.color.set(9154263),w.intensity=.52),w.castShadow=!e,w.shadow.mapSize.set(2048,2048),Object.assign(w.shadow.camera,{left:-55,right:55,bottom:-55,top:55,near:.5,far:260}),w.shadow.normalBias=.06,w.shadow.bias=-18e-5,a.add(w,w.target,new ua(13888255,7177095,1.1));let E=M?null:Bd(a,p,e),m=Wd(a,M,e),{plank:A,scorch:_}=qd(a,p,e),P=M?null:Qd(a,p,i,e,T),{h:U,rotor:B,tail:S,beacon:C,cannon:F}=[Od,Ia,La][p.kind](a);zd(U,p.kind);let D=jd(a,p,A,e),O=ve(a,He,[0,0,0],[0,1,0],.045),V=Nt(a,_t,0,0,0,.46,.086),z=p.l===6?gt(a):null;if(z){ve(z,at,[0,-1.48,0],[0,0,0],.84,1.23,24);for(let Z of[-1,1])for(let ce of[-1,1])ve(z,He,[Z*.8,0,ce*.8],[0,1.64,0],.039);for(let Z=0;Z<3;Z++)Nt(z,Z===1?Oe:He,0,-.65*Z,0,1.21-.17*Z,.065).rotation.x=Math.PI/2}let L=new Kt({color:16761676,transparent:!0,opacity:.87,depthWrite:!1}),$=Nt(a,L,0,0,0,2.45,.113);$.rotation.x=Math.PI/2;let W=new Float32Array((e?350:1350)*6),j=new Rt,G=Qt(212);for(let Z=0;Z<W.length;Z+=6)W[Z]=G()*114-57,W[Z+1]=G()*62,W[Z+2]=G()*98-69;j.setAttribute("position",new rn(W,3));let he=new ea(j,new ts({color:12904181,opacity:.24,transparent:!0,depthWrite:!1}));he.frustumCulled=!1,a.add(he),i||kd(a),o=(Z,ce,ee,ie,de)=>{let{x:se,z:me,vx:Ye,vz:je,t:Wt,heading:ht,kind:ft}=Z,At=qe(Ye,je),an=Z.sites.filter(q=>!q.done).sort((q,pe)=>Ae(Z,q)-Ae(Z,pe))[0],wt=ee==="title",ue=ee==="map",re=an?Ae(Z,an):100;Z.relief&&Z.load&&(re=Math.min(re,Ae(Z,Z.relief)));let ge=Zi(Z,se,me)+.25*le(ie*2.1),N=ms(Z);if(_(Z),P?.(Z,ie),!M&&!wt&&m(Z,ie),w.position.set(se+55,70,me-87),w.target.position.set(se,0,me),U.position.set(se,ge,me),U.rotation.order="YXZ",U.rotation.set(-At*.012,-ht,Fe(-.015*(Ye*Ee(ht)+je*le(ht))+.045*le(ie*2.5),-.3,.3)),!ft)B.rotation.y=ie*21,S.rotation.x=-ie*32;else if(ft===1){let q=(ne,ae)=>gn(Z,se+Ee(ht)*ne-le(ht)*ae,me+le(ht)*ne+Ee(ht)*ae,ie),pe=q(0,-4),ye=q(0,4);U.position.y=.56*q(0,0)+.22*(pe+ye)-.09,U.rotation.x=Fe((pe-ye)/8,-.41,.41)+At*.003,U.rotation.z=Fe((q(1.6,0)-q(-1.6,0))/3.2,-.33,.33)}else{ge=Zt(Z,se,me),U.position.y=ge+.29;let q=(pe,ye)=>(Zt(Z,se+pe,me+ye)-Zt(Z,se-pe,me-ye))/4;U.rotation.set(q(2*le(ht),-2*Ee(ht)),-ht,q(2*Ee(ht),2*le(ht))),F.rotation.y=ht-Z.aim}C.visible=ie%1.1<.21;let ze=U.localToWorld(bt(1.89,1,.24)),ot=an&&re<10?an.y:Ns(N.x,N.z,ie)*Z.sea;ft===2&&(ot=Zt(Z,N.x,N.z)+.34);let Qe=ze.clone().lerp(bt(N.x,ot+1.49,N.z),Z.rope);if(z&&Z.charge&&(Qe.y=11.2),z&&(z.visible=Z.rope>.04,z.position.copy(Qe),z.position.y-=1.64),O.visible=V.visible=!ft&&Z.rope>.03,V.position.copy(Qe),O.position.lerpVectors(ze,Qe,.5),O.scale.y=ze.distanceTo(Qe),O.quaternion.setFromUnitVectors(bt(0,1,0),ze.clone().sub(Qe).normalize()),$.position.set(N.x,ot+.34,N.z),$.visible=!wt&&(!ft&&re<36||ft===2),L.color.set(Z.contact?7471054:16759867),Z.l===6&&Z.charge){let q=Zn(Z,se,me);$.visible=!0,$.position.set(se+Ye*1.04+q.x*.61,6,me+je*1.04+q.z*.61),$.scale.setScalar(3)}D(Z,ie,Qe,N,ft===2?F.localToWorld(bt(0,.9,-1.52)):null,U);let be=Zn(Z,se,me);he.visible=!M,he.position.set(se,0,me);for(let q=0;q<W.length;q+=6)W[q+1]-=ce*38,W[q+1]<-2&&(W[q+1]+=66),W[q+3]=W[q]-.17-be.x*.03,W[q+4]=W[q+1]+1.14,W[q+5]=W[q+2]-.18;j.attributes.position.needsUpdate=!0;let lt=1-Fe((re-9)/31,0,1);wt&&(U.rotation.y=.85+.16*le(ie*.23),U.rotation.x=-.09,U.position.set(0,18+le(ie)*.35,-23),se=0,me=-23);let Ve=r.aspect<1,Ke=Ve?1.48:1,I=wt?bt(se-3,17.2,me+24*Ke):ue?bt(se,300,me+56):bt(se+6+lt*11,24+lt*7,me+(22-lt*9)*Ke),b=wt?bt(se-(Ve?0:6.5),17,me):ue?bt(se,0,me-33):bt(se+1.4,15-lt*6,me-12+lt*11);if(!ue&&ft===1&&(I.set(se+5,10+7*lt,me+(18+4*lt)*Ke),b.set(se,1.3,me-8+5*lt)),!ue&&ft===2&&Ru(Z,ge,r.aspect,I,b),!ue&&!wt&&ft!==2&&Z.vz>2){let q=Fe((Z.vz-2)/(ft===1?10:16),0,1)*(1-lt*.76*Fe((13-At)/9,0,1));I.y+=q*(ft===1?23:54),I.z+=q*(ft===1?6:46),b.z+=q*(ft===1?17:39),b.y-=q*3}if(!ue&&!wt&&ft!==2){ft||(I.y+=ge-17,b.y+=ge-17);let q=Fe(Ye/11,-1,1)*(1-lt*.8);if(I.x+=q*4,b.x+=q*11,I.y+=Math.abs(q)*6,ft===1){let pe=0;for(let ye of Z.rocks)for(let ne of[.36,.72,1]){let ae=qe(se+(I.x-se)*ne-ye.x,me+(I.z-me)*ne-ye.z);pe=Math.max(pe,Fe((ye.r+10-ae)/10,0,1))}I.y+=pe*23,I.z-=pe*10,b.z+=pe*3}}if(Ve&&!ue&&ft!==2)if(wt)I.set(se-3,17.5,me+43),b.set(se+.9,9,me);else{let q=Fe(.64/r.aspect,1,1.59);I.sub(b).multiplyScalar(q).add(b),ft||(b.y-=1.3,b.x-=1.2)}if(!de&&!wt&&(I.x+=le(ie*5)*.075+(Z.hit?.23*le(ie*68):0)),ft===1&&!ue&&Z.sites[0].type==="gate"){let q=Math.min(...[-198,-417].map(ye=>Math.min(Math.abs(I.z-ye),Math.abs(me-ye),(I.z-ye)*(me-ye)<0?0:100))),pe=Fe((q-9)/22,0,1);I.y=Math.min(I.y,9+pe*38),I.z=me+(I.z-me)*(.79+pe*.21),b.y=Math.min(b.y,1.5+pe*3)}let J=!wt&&!ue&&Z.first&&!Z.phase&&(Z.hook!==null||Z.sites.some(q=>q.done&&Z.t-q.completedAt<.7));if(d=f?0:d+((J?1:0)-d)*(1-Math.exp(-ce*4)),J){let q=Z.hook!==null?Z.sites[Z.hook]:Z.sites.filter(ye=>ye.done).sort((ye,ne)=>ne.completedAt-ye.completedAt)[0],pe=Fe(1.05/r.aspect,1,1.75);b.set(q.x-1,12.6,q.z),I.set(q.x+8*pe,9.5,q.z+25*pe),q.i&&(b.set(q.x-.6,14.6,q.z-1),I.set(q.x+7*pe,11.4,q.z+13.5*pe)),r.aspect<1&&!q.i&&I.set(q.x+17.5*pe,9.5,q.z+18.5*pe)}let _e=f?1:1-Math.exp(-ce*(Z.first&&!Z.phase?Z.t<1.6?1.5:3.4:5.9));if(f&&Z.first&&!Z.phase&&!Z.t&&!wt&&!ue&&(I.set(se+9,13.5,me+19),b.set(se-3,16,me-9)),h.lerp(I,_e),u.lerp(b,_e),r.position.copy(h),r.lookAt(u),f=!1,!wt&&!ue){r.updateMatrixWorld();let q=U.position.clone();q.y+=ft===2?1.9:ft===1?1.4:0;let pe=r.worldToLocal(q),ye=Math.max(1,-pe.z*Math.tan(r.fov*Math.PI/360)),ne=1+d*3,ae=ye*r.aspect*(Ve?.19:.38)*ne,Re=ye*-.47*ne,Be=ye*.28*ne;r.translateX(pe.x-Fe(pe.x,-ae,ae)),r.translateY(pe.y-Fe(pe.y,Re,Be))}E?.(Z,ie,r),t.render(a,r)}}return{r:t,cam:r,gpu:i,aim:x,async warm(p){(p!==l||p.phase!==c)&&g(p),t.debug.checkShaderErrors=s.has("qa"),await t.compileAsync(a,r)},draw(p,M,T,y,w){(p!==l||p.phase!==c)&&g(p),o(p,M,T,y,w)},project(p,M,T){let y=bt(p,M,T).project(r);return[(y.x+1)*innerWidth*.5,(1-y.y)*innerHeight*.5,y.z]},cut(){f=!0},craft:()=>[l.x,Zi(l,l.x,l.z)-.4,l.z]}}var Jh=n=>!!n.first&&!n.phase,ac=n=>!!n.first&&n.phase<2,a1=n=>n.kind===0&&n.l!==3&&n.sites[0]?.type==="lift";function np(n){let e=n.sites.filter(t=>!t.done).sort((t,i)=>Ae(t,n)-Ae(i,n));return n.hook!==null?n.sites[n.hook]:n.load&&(n.load>=n.limit||!e.length)?Xa(n):e[0]||n.base}function ip(n,e,t=1/60){if(n.kind!==0||n.transfer)return e;let i={...e},s=qe(e.x||0,e.z||0),r=a1(n),a=r||n.load?np(n):null,o=ac(n),l=a&&a.type==="lift",c=l?ms(n):n,h=a?Ae(c,a):1/0;r&&(n.hook!==null||e.go&&!n.sites.some(x=>!x.done&&Ae(x,n)<22))&&(i.go=!1);let u=!1;if(o&&a){let x=l?a.i:-1;(n.grab?.id!==x||h>18)&&(n.grab=h<8&&(!n.phase||qe(n.vx,n.vz)<11)?{id:x,free:!1,idle:s<.15,pull:0}:null);let v=n.grab;v&&(s<.15?(v.idle=!0,v.pull=0):v.idle&&(v.pull+=t),v.pull>.9&&n.hook===null&&(v.free=!0),u=!v.free)}let f=23*(1-.09*n.load)*.29,d=(.88+(n.perk===1?2.6:1.7))/(1+.2*n.load);if(s<.15||u){i.brake=!0;let x=0,v=0;if(a&&h<(o?26:17)){let M=Xt(1.25,6/(h+.01));x=(a.x-c.x)*M+(a.vx||0),v=(a.z-c.z)*M+(a.vz||0)}let g=Zn(n,n.x,n.z),p=Xt(.49*.31,d*f*.64/(qe(g.x,g.z)||1));i.x=(x-g.x*p/d)/f,i.z=(v-g.z*p/d)/f}else a&&h<34&&(n.vx*(a.x-c.x)+n.vz*(a.z-c.z))/(h+.01)>Ot(5.5,(h-3)*1.05)&&(i.brake=!0);return i}function Kh(n){let e=np(n),t=e.type==="lift"&&n.hook===null&&Ae(n,e)>22&&n.sites.find(r=>!r.done&&r.urgent);t&&(e=t);let i=e.type==="lift",s=Ae(n,e);return n.hook!==null?{to:e,person:i,step:"reel"}:i&&s<9?{to:e,person:i,step:"hold"}:!i&&s<13?{to:e,person:i,step:"land"}:{to:e,person:i,step:"fly"}}var tp="#ff6b45";function sp(n,e,t,i,{touch:s,pad:r,go:a,keys:o},l){let c=n.canvas.width,h=n.canvas.height,u=c<740||h<480,f=u?1:Fe(c/1440,.8,1.5),d=c/f,x=h/f,v="#f6f9f3",g=i.color?"#68f6ff":"#ffc153",p="#04191fd9",M="#72ffdd";n.clearRect(0,0,c,h),n.save(),n.scale(f,f),n.lineJoin=n.lineCap="round";let T=(ce,ee,ie,de,se=v,me="center",Ye=700)=>{n.font=Ye+" "+de+'px Arial,"PingFang SC","Noto Sans CJK SC",sans-serif',n.fillStyle=se,n.textAlign=me,n.textBaseline="middle",n.fillText(ce,ee,ie)},y=(ce,ee,ie,de,se)=>{n.beginPath(),n.roundRect(ce,ee,ie,de,se)},{to:w,person:E,step:m}=Kh(e),A=ce=>ce/f,_=!E,P=(ce,ee,ie)=>{let de=t.project(ce,ee,ie);return[A(de[0]),A(de[1]),de[2]]},U=(ce,ee,ie,de,se)=>{n.globalAlpha=se?1:.5,n.fillStyle=de,n.beginPath(),n.arc(ce,ee-ie*.6,ie*.27,0,2*Je),n.fill(),n.beginPath(),n.roundRect(ce-ie*.44,ee-ie*.24,ie*.88,ie*.9,[ie*.4,ie*.4,ie*.12,ie*.12]),n.fill(),n.globalAlpha=1};n.shadowColor="#02191c",n.shadowBlur=6;let B=u?24:46,S=u?30:50;e.sites.forEach((ce,ee)=>U(B+ee*(u?26:36),S,u?19:27,ce.done?M:v,ce.done));let C=e.sites.filter(ce=>ce.done).sort((ce,ee)=>ee.completedAt-ce.completedAt)[0],F=C?e.t-C.completedAt:99,D=t.craft?.()||[e.x,17,e.z],[O,V]=P(...D),[z,L,$]=P(w.x,(w.y||3)+(E?3.1:.4),w.z),W=m==="reel"||F<1.1;if(!W){let ce=$>1||z<34||z>d-34||L<70||L>x-130,ee=_?M:w.urgent?tp:g,ie=4*le(l*5);if(ce&&m==="fly"){let de=Math.atan2(w.x-e.x,e.z-w.z),se=Xt((d*.5-60)/(Ji(le(de))+.001),(x*.5-115)/(Ji(Ee(de))+.001));z=d/2+le(de)*se,L=x/2-Ee(de)*se,n.save(),n.translate(z,L),n.rotate(de),n.fillStyle=ee,n.beginPath(),n.moveTo(0,-19-ie),n.lineTo(14,12-ie),n.lineTo(0,4-ie),n.lineTo(-14,12-ie),n.closePath(),n.fill(),n.restore()}else if(!ce&&m!=="hold"){let de=L-20+ie;n.fillStyle=ee,n.beginPath(),n.moveTo(z-15,de-21),n.lineTo(z+15,de-21),n.lineTo(z,de),n.closePath(),n.fill(),_&&T(w===e.relief?"M":"H",z,de-36,20,ee,"center",900)}if(w.urgent&&m==="fly"){let de=Math.max(0,Math.ceil(w.until-e.t+e.t0)),se=u?21:29,me=Fe(z,se+8,d-se-8),Ye=Fe(L-(ce?0:64+se)-(ce?se+34:0),se+(u?52:84),x-160),je=Fe(de/57,0,1);n.fillStyle="#04191fd9",n.beginPath(),n.arc(me,Ye,se,0,2*Je),n.fill(),n.lineWidth=5,n.strokeStyle=tp,n.beginPath(),n.arc(me,Ye,se,-Je/2,-Je/2+2*Je*je),n.stroke(),T(de,me,Ye+1,u?18:25,v,"center",900)}if(m==="fly"){let de=qe(z-O,L-V),se=Xt(.46,46/(de+1)),me=1-Xt(.3,40/(de+1));de>90&&(n.setLineDash([3,15]),n.lineDashOffset=-l*42,n.lineWidth=5,n.strokeStyle=ee,n.globalAlpha=.85,n.beginPath(),n.moveTo(O+(z-O)*se,V+(L-V)*se),n.lineTo(O+(z-O)*me,V+(L-V)*me),n.stroke(),n.setLineDash([]),n.globalAlpha=1)}if(m==="hold"||m==="land"){ce&&(z=O,L=V+20);let de=_?Fe(e.hold/1.25,0,1):Fe(e.rope*.38+w.prog*.62,0,1),se=u?25:33,me=L-(u?24:32);n.lineWidth=u?6:8,n.strokeStyle="#04191fb0",n.beginPath(),n.arc(z,me,se,0,2*Je),n.stroke(),n.strokeStyle=e.contact||_?M:g,n.beginPath(),n.arc(z,me,se,-Je/2,-Je/2+2*Je*de),n.stroke()}}if(F<1.9){let ce=Fe(F/.16,0,1),ee=Fe((1.9-F)*2.5,0,1),ie=x*(d<x?.6:.62);n.globalAlpha=ee,n.save(),n.translate(d/2,ie),n.scale(1.5-.5*ce,1.5-.5*ce),T(fe(Jh(e)&&e.done>1?"2 \u4EBA\u90FD\u6551\u8D77\u6765\u4E86|Both aboard":"\u6551\u8D77 1 \u4EBA|One saved"),0,0,u?36:60,M,"center",900),n.restore(),n.globalAlpha=1}let j="";W||(m==="hold"?j=s?"\u6309\u4F4F\u53D1\u4EAE\u7684\u6309\u94AE\uFF0C\u653E\u4E0B\u540A\u7D22|Hold the lit button to lower the winch":r?"\u6309\u4F4F A\uFF0C\u653E\u4E0B\u540A\u7D22|Hold A to lower the winch":"\u6309\u4F4F\uFF0C\u653E\u4E0B\u540A\u7D22|Hold to lower the winch":_&&w===e.relief?j=m==="land"?"\u8DDF\u7740\u8239\uFF0C\u4ED6\u4EEC\u5C31\u80FD\u4E0B\u53BB|Stay with the ship while they step off":"\u9001\u4ED6\u4EEC\u4E0A\u90A3\u8258\u8239|Set them down on that ship":_?j=m==="land"?"\u505C\u7A33\uFF0C\u4ED6\u4EEC\u5C31\u80FD\u4E0B\u53BB\u4E86|Hold still while they step off":"\u9001\u4ED6\u4EEC\u56DE\u505C\u673A\u576A|Take them back to the pad":e.phase?j=w.urgent?"\u65F6\u95F4\u4E0D\u591A\uFF0C\u5148\u6551\u4ED6|Time is short. Get this one first":e.sites.filter(ce=>!ce.done).length>1?"\u8FD8\u6709 2 \u4E2A\u4EBA|Two more to find":"\u8FD8\u6709\u6700\u540E 1 \u4E2A\u4EBA|One last person":j=C?"\u90A3\u8FB9\u8FD8\u6709\u4E00\u4E2A\u4EBA|One more over there":"\u6709\u4EBA\u88AB\u56F0\uFF0C\u98DE\u5230\u4ED6\u5934\u9876|Someone is stranded. Fly over them");let G=(u?16:21)*i.type,he=x-(u?d>x?26:128:46);if(j){n.shadowBlur=0;let ce=fe(j);n.font="700 "+G+'px Arial,"PingFang SC","Noto Sans CJK SC",sans-serif';let ee=n.measureText(ce).width+G*1.7;n.fillStyle=p,y(d/2-ee/2,he-G*.95,ee,G*1.9,6),n.fill(),T(ce,d/2,he+1,G,v)}if(j&&!s&&!r){let ce=(ie,de,se,me,Ye,je)=>{let Wt=je&&(m==="hold"?a||l%1.5>.5:l%.9>.45),ht=Wt?3:0;n.fillStyle="#02131ad0",y(ie,de+5,se,me,7),n.fill(),n.fillStyle=je?g:"#15303bdd",y(ie,de+ht,se,me,7),n.fill(),n.lineWidth=1.4,n.strokeStyle=je?"#ffe3ae":"#a9c5cd88",n.stroke(),T(Ye,ie+se/2,de+me/2+ht+1,me*.45,je?"#10222b":"#dcebee","center",800)},ee=he-G-14;if(m==="hold")ce(d/2-120,ee-48,240,42,o[5],!0);else if(m==="fly"){let ie=u?40:47,de=w.x-e.x,se=w.z-e.z,me=qe(de,se)||1,Ye=[se/me<-.38,se/me>.38,de/me<-.38,de/me>.38];ce(d/2-ie/2,ee-2*ie-12,ie,ie-4,o[0],Ye[0]),ce(d/2-ie*1.5-6,ee-ie-4,ie,ie-4,o[2],Ye[2]),ce(d/2-ie/2,ee-ie-4,ie,ie-4,o[1],Ye[1]),ce(d/2+ie/2+6,ee-ie-4,ie,ie-4,o[3],Ye[3])}}e.hit&&(n.fillStyle="rgba(220,55,16,"+e.hit*.28+")",n.fillRect(0,0,d,x));let Z=Fe((3.1-e.t)*1.4,0,1);if(Z&&!C){n.globalAlpha=Z,n.shadowBlur=16,n.save();let ce=d<x;n.translate(ce?d/2:u?26:52,x*(ce?.2:.27)),n.transform(1,0,-.1,1,0,0),T(fe("\u98CE\u66B4\u6551\u63F4|SOUNDINGS"),0,0,u?44:74,v,ce?"center":"left",900),n.restore(),n.globalAlpha=1}n.restore()}var o1=[[0,7,12,14,15,14,7,3],[0,5,7,10,12,10,3,7],[0,3,6,7,3,0,10,6],[0,12,2,3,0,7,10,2],[0,5,8,12,7,10,5,3],[0,1,7,8,13,7,6,1],[0,7,15,14,12,10,7,10],[0,3,5,7,10,12,5,7],[0,7,8,15,19,17,12,8],[0,2,3,5,7,12,14,15],[0,10,8,7,5,3,2,3],[0,7,12,19,15,14,12,7]];function $h(n,e=n.destination){let t=n.createGain();t.gain.value=.38,t.connect(e);function i(v,g,p,M,T="sine"){let y=n.createOscillator(),w=n.createGain();y.type=T,y.frequency.value=g,w.gain.setValueAtTime(1e-4,v),w.gain.exponentialRampToValueAtTime(M,v+.022),w.gain.exponentialRampToValueAtTime(1e-4,v+p),y.connect(w).connect(t),y.start(v),y.stop(v+p+.02)}let s=n.createBuffer(1,n.sampleRate*3,n.sampleRate),r=s.getChannelData(0);for(let v=0;v<r.length;v++)r[v]=Math.random()*2-1;function a(v,g){let p=n.createBufferSource(),M=n.createBiquadFilter(),T=n.createGain();return p.buffer=s,p.loop=!0,M.type="lowpass",M.frequency.value=v,T.gain.value=g,p.connect(M).connect(T).connect(t),p.start(),[M.frequency,T.gain]}let[o,l]=a(420,.21),[c,h]=a(2300,0),u=[1,2,5].map((v,g)=>{let p=n.createOscillator(),M=n.createGain();return p.type=g?"triangle":"sine",p.frequency.value=v*45,M.gain.value=.049/(g+1),p.connect(M).connect(t),p.start(),p.frequency}),f=0,d=0;function x(v,g){let p=o1[g],M=[.46,.38,.29,.6,.37,.255,.43,.41,.31,.28,.54,.32][g],T=[55,49,58.27,41.2,55,46.25,65.4,49,55,61.73,46.25,55][g];for(;f<v+.14;){let y=d%8,w=T*2**([0,-5,3,-2][(d>>3)%4]/12);if(!y)for(let E of[1,1.5,2])i(f,w*E,M*11,.12/E,"triangle");i(f,w*4*2**(p[y]/12),M*5,.067,"sine"),d%4===0&&i(f,47,.32,.19),g%3===2&&d%2&&i(f,108,.083,.04,"triangle"),d++,f+=M}}return{music:x,update(v,g){let p=n.currentTime,M=Math.hypot(v.vx,v.vz);t.gain.setTargetAtTime(g*.65,p,.05),x(p,v.l),o.setTargetAtTime(310+M*35,p,.18),l.setTargetAtTime(.16+M*.006,p,.13),h.setTargetAtTime(v.active?.18:.001,p,.06),c.setTargetAtTime([710,530,2150][v.kind],p,.05),u.forEach((T,y)=>T.setTargetAtTime(([42,29,34][v.kind]+M*.94)*[1,2,5][y],p,.12))},cue(v){let g=n.currentTime;if(["hit","slip","break","fail"].includes(v))i(g,76,.56,.32,"sawtooth"),i(g+.1,54,.6,.2);else for(let[p,M]of(v==="win"?[0,3,7,12,15,19]:v==="ok"?[0,7,12]:[0,5]).entries())i(g+p*.09,392*2**(M/12),.49,.093)}}}var Ei=n=>document.querySelector(n),oi=Ei("#menu"),Sr=Ei("#touch"),br=Ei("#hud").getContext("2d"),Qh=new URLSearchParams(location.search),hc=matchMedia("(pointer:coarse)").matches||innerWidth<730,Ln,lp=!0;try{Ln=JSON.parse(localStorage.getItem("soundings.1"))}catch{}var l1=!Ln,nu=["KeyW","KeyS","KeyA","KeyD","ShiftLeft","Space","Tab","Escape"],c1=["\u524D\u8FDB|Up","\u540E\u9000|Down","\u5DE6\u79FB|Left","\u53F3\u79FB|Right","\u7A33\u5B9A|Brake","\u4F5C\u4E1A|Action","\u6001\u52BF\u56FE|Chart","\u6682\u505C|Pause"],jh=()=>({best:{},state:null,badges:{},hours:0,stars:0,calls:0});Ln??={slot:0,profiles:[jh(),jh(),jh()],set:{low:hc,vol:.55,type:1,en:!!window.startEnglish,keys:nu.slice(),color:!1,quiet:!1,assist:!0,steady:!0}};var ct=Ln.set;ct.keys.forEach((n,e)=>{(n==="KeyF"||n.startsWith("Arrow"))&&(ct.keys[e]=nu.find(t=>!ct.keys.includes(t)))});var ut=Ln.profiles[Ln.slot],xe=Us(),It="title",zn=0,Hi=0,Wi=0,rp="title",mn={},wr=null,Xi=[0,0],ri=null,ap=[],mc="",uc=0,eu=0,fc=0,lc=0,Ba=0,ai,ka,Da,Ua=-1,cc=-1,dc=!1,cp=!1,hp=[];var Wn=0,za=null;Sc(ct.en);function Ls(){try{localStorage.setItem("soundings.1",JSON.stringify(Ln))}catch{lp=!1}}function gc(){Qh.get("mute")!=="1"&&(Da||(Da=new AudioContext,ka=$h(Da)),Da.state==="suspended"&&Da.resume())}function up(){br.canvas.width=innerWidth,br.canvas.height=innerHeight}up();addEventListener("resize",up);var fp=()=>kn.filter((n,e)=>ut.best[e+"-0"]).length,Fa=()=>[...kn.map((n,e)=>[fe("\u5B88\u671B \xB7 |Watch \xB7 ")+fe(n),!!ut.best[e+"-0"]]),[fe("\u5B8C\u597D\u5F52\u961F|Unscathed"),ut.badges.clean],[fe("\u4E89\u5206\u593A\u79D2|Ahead of time"),ut.badges.fast],[fe("\u5168\u5458\u5230\u9F50|All hands"),fp()===12],[fe("\u767E\u6B21\u56DE\u5E94|A hundred calls"),ut.calls>=100],[fe("\u7B2C\u4E00\u901A\u7535\u62A5|First call"),ut.calls>=1],[fe("\u4E00\u5C0F\u65F6\u503C\u5B88|One hour"),ut.hours>=3600],[fe("\u591C\u73ED|Night shift"),ut.badges.c4],[fe("\u7A7F\u8FC7\u98D1\u7EBF|Into the squall"),ut.badges.c1],[fe("\u62A2\u9669\u5148\u950B|Fast response"),ut.badges.c2],[fe("\u8F7B\u88C5\u8FDC\u884C|Light duty"),ut.badges.c3],[fe("\u719F\u8BB0\u822A\u7EBF|Chartless"),ut.badges.c5],[fe("\u6D6A\u5C16|High seas"),ut.badges.c6],[fe("\u7EED\u822A|Long range"),ut.badges.c7],[fe("\u5168\u5929\u5019|All weather"),ut.badges.c8],[fe("\u4ECA\u65E5\u51FA\u52E4|Daily dispatch"),ut.badges.day],[fe("\u65E0\u635F\u62D6\u6551|Clean tow"),ut.badges.tow],[fe("\u4E5D\u661F\u673A\u7EC4|Nine stars"),ut.stars>=9],[fe("\u4E8C\u5341\u56DB\u661F|Twenty-four stars"),ut.stars>=24],[fe("\u516D\u9879\u4F18\u7B49|Six golds"),Object.values(ut.best).filter(n=>n.rank===3).length>=6]],Ut=(n,e,t="",i="",s=!1)=>'<button data-id="'+n+'" class="'+t+'" '+(s?"disabled":"")+">"+fe(e)+(i?"<span>"+i+"</span>":"")+"</button>",Vi=(n,e,t=!1)=>'<section class="sheet '+(t?"wide":"")+'"><div class="call">SAR &nbsp; / &nbsp; 0'+(1+Ln.slot)+" &nbsp; \xB7 &nbsp; "+ut.stars+" \u2605</div><h2>"+fe(n)+"</h2>"+e+"</section>",Na=()=>'<div class="line">'+Ut("back","\u8FD4\u56DE|Back")+"</div>",si=(n,e,t)=>Ut(n,e,"",t===!0?fe("\u5F00|On"):t===!1?fe("\u5173|Off"):t),tu=n=>n.replace(/^Key/,"").toUpperCase()||"\u2190";function dp(){mn={},wr=null,Xi=[0,0],Ei("#touch i")?.style.setProperty("transform","none")}function $t(n){if(It=n,gp(),Ua=-1,cc=-1,oi.className=n==="title"?"start":"",oi.scrollTop=0,Sr.className=(n==="play"||n==="map")&&hc?"on":"",Sr.querySelector(".chart").style.display=xe.card===5?"none":"",oi.innerHTML="",dp(),n==="play"||n==="map")return;br.clearRect(0,0,innerWidth,innerHeight);let e="",t=n==="win";if(n==="title"){(xe.t||xe.l||xe.seed)&&(xe=Us()),ai?.cut();let i=ut.state;e='<section><div class="call">'+fe("\u5C9B\u94FE\u6551\u63F4\u961F|ISLAND PATROL")+" &nbsp; / &nbsp; SAR 07</div><h1>"+fe("\u98CE\u66B4\u6551\u63F4|SOUNDINGS")+'</h1><div class="tag">'+fe("SOUNDINGS|STORM RESCUE")+'</div><div class="stack">'+Ut(i?"resume":"start",i?"\u7EE7\u7EED\u51FA\u52A8|Resume":"\u5F00\u59CB\u51FA\u52A8|Start","main",i?An(i.l+1):"01")+Ut("select","\u51FA\u52A8\u4E0E\u6311\u6218|Dispatch","",fp()+" / 12")+Ut("saves","\u503C\u73ED\u6863\u6848|Save slots","",An(Ln.slot+1))+Ut("badges","\u529F\u52CB\u7C3F|Awards","",Fa().filter(s=>s[1]).length+" / "+Fa().length)+'<div class="line">'+Ut("settings","\u8BBE\u7F6E|Options")+Ut("credits","\u540D\u5355|Credits")+Ut("lang","EN|\u4E2D\u6587")+'</div></div></section><div class="foot">'+(lp?"07 &nbsp; / &nbsp; 36\xB0 12\u2032 N &nbsp; \xB7 &nbsp; 142\xB0 06\u2032 E":fe("\u65E0\u6CD5\u4FDD\u5B58|Storage unavailable"))+"</div>"}if(n==="select"||n==="brief"){let i=ut.best[zn+"-"+(Wn||Hi)],s=Math.min(3,Math.floor(ut.stars/3));Wi>s&&(Wi=0);let r="<small>OP &nbsp; "+An(zn+1)+" / 12</small><h3>"+fe(kn[zn])+"</h3><p>"+fe(Za[zn])+'</p><div class="stack">'+si("card","\u4EFB\u52A1|Assignment",Wn?Wn===Math.floor(Date.now()/864e5)?fe("\u4ECA\u65E5|Daily"):fe("\u5F80\u671F |Past ")+Wn:fe(wc[Hi]))+si("perk","\u673A\u7EC4|Crew",fe(Eu[Wi]))+"</div><p><small>"+(!s||s<3?fe("\u6BCF 3 \u661F\u89E3\u9501\u673A\u7EC4\u914D\u7F6E|Crew unlock every 3 stars"):"\u2605 \u2605 \u2605")+(i?"\u3000"+Pr(i.time)+" "+"\u2605".repeat(i.rank):"")+"</small></p>"+Ut("fly","\u786E\u8BA4\u51FA\u52A8|Launch","main");ut.state&&(r+="<small>"+fe("\u65B0\u51FA\u52A8\u5C06\u66FF\u6362\u5F53\u524D\u65AD\u70B9|New sortie replaces current checkpoint")+"</small>"),e=Vi(n==="brief"?"\u51FA\u52E4\u7B80\u62A5|Briefing":"\u6D77\u5CB8\u8C03\u5EA6|Dispatch",n==="brief"?r+Na():'<div class="cols"><div><div class="split">'+kn.map((a,o)=>Ut("level"+o,An(o+1)+"\u3000"+fe(a),o===zn?"on":"",ut.best[o+"-0"]?"\u2605":"")).join("")+'</div><div class="line">'+Ut("day","\u4ECA\u65E5\u51FA\u52E4|Daily")+Ut("back","\u8FD4\u56DE|Back")+"</div></div><div>"+r+"</div></div>",n==="select")}if(n==="replace"&&(e=Vi("\u66FF\u6362\u672C\u6863\u65AD\u70B9\uFF1F|Replace checkpoint?","<p>"+fe("\u5C06\u4FDD\u7559\u6210\u7EE9\u4E0E\u529F\u52CB\u3002|Records and awards are kept.")+'</p><div class="line">'+Ut("launch","\u66FF\u6362\u5E76\u51FA\u52A8|Replace and launch","main")+Ut("select","\u53D6\u6D88|Cancel")+"</div>")),n==="saves"&&(e=Vi("\u503C\u73ED\u6863\u6848|Save slots",'<div class="stack">'+Ln.profiles.map((i,s)=>Ut("slot"+s,An(s+1)+"\u3000"+(i.state?fe(kn[i.state.l])+" "+Pr(i.state.t):fe("\u5F85\u547D|Standby")),s===Ln.slot?"on":"",i.stars+" \u2605")).join("")+"</div>"+Na())),n==="settings"&&(e=Vi("\u8BBE\u7F6E|Options",'<div class="split">'+si("quality","\u753B\u8D28|Detail",ct.low?fe("\u8282\u80FD|Low"):fe("\u9AD8|High"))+si("vol","\u97F3\u91CF|Volume",Math.round(ct.vol*100)+"%")+si("type","\u5B57\u5E55|Subtitles",Math.round(ct.type*100)+"%")+si("color","\u8272\u5F31\u6807\u8BC6|Contrast",ct.color)+si("quiet","\u51CF\u5C11\u6643\u52A8|Reduce motion",ct.quiet)+si("lang","\u8BED\u8A00|Language",fe("\u4E2D\u6587|English"))+si("assist","\u8FD4\u822A\u6307\u5F15|Return guide",ct.assist)+si("steady","\u76F4\u5347\u673A\u81EA\u52A8\u7A33|Auto-hover",!!ct.steady)+Ut("controls","\u952E\u4F4D|Controls")+"</div>"+Na())),n==="controls"&&(e=Vi("\u64CD\u4F5C|Controls",'<div class="split">'+c1.map((i,s)=>si("bind"+s,i,tu(ct.keys[s]))).join("")+"</div><p>"+fe("F \u6216\u624B\u67C4 X \u547C\u53EB\u524D\u8FDB\u7AD9\uFF0C\u6BCF\u6BB5\u4E00\u6B21\uFF0C\u79BB\u57FA\u5730 44 m \u5916\u53EF\u7528\u3002\u70B9\u51FB\u540E\u6309\u65B0\u952E\uFF0CF \u548C\u65B9\u5411\u952E\u4FDD\u7559\u3002\u9F20\u6807\u6216\u65B9\u5411\u952E\u7784\u51C6\u6C34\u70AE\u3002\u624B\u67C4\u5DE6\u6746\u9A7E\u9A76\u3001\u53F3\u6746\u7784\u51C6\uFF0CA \u4F5C\u4E1A\u3001B \u7A33\u5B9A\u3001Y \u6D77\u56FE\u3001\u83DC\u5355\u6682\u505C\u3002\u89E6\u5C4F\u53EF\u76F4\u63A5\u70B9\u5730\u9762\u55B7\u6C34\u3002|F / pad X calls a forward post beyond 44 m once per sector. Select a key then press a replacement. F and arrows are reserved. Mouse or arrows aim. Pad sticks steer and aim. A action, B brake, Y chart, Start pause. Tap terrain to spray.")+'</p><div class="line">'+Ut("defaults","\u6062\u590D\u9ED8\u8BA4|Reset keys")+Ut("settings","\u8FD4\u56DE|Back")+"</div>")),n==="badges"&&(e=Vi("\u529F\u52CB\u7C3F|Service record",'<div class="board">'+Fa().map(([i,s])=>'<div class="badge '+(s?"earned":"")+'">'+(s?"\u2605 ":"\u25C7 ")+i+"</div>").join("")+"</div>"+Na(),!0)),n==="credits"&&(e=Vi("\u5236\u4F5C\u540D\u5355|Credits","<h3>SOUNDINGS\u3000/\u3000SAR 07</h3><p>"+fe("\u539F\u521B\u8BBE\u8BA1\u3001\u7A0B\u5E8F\u3001\u7F8E\u672F\u3001\u58F0\u97F3\u3000\xB7\u3000\u98CE\u66B4\u6551\u63F4\u5236\u4F5C\u7EC4\uFF08Codex\uFF09|Design, code, art and audio \xB7 Soundings / Codex")+"</p><p>Three.js \xB7 MIT<br>Poly Haven \xB7 ambientCG \xB7 CC0<br>"+fe("\u516C\u5171\u89C6\u89C9\u5DE5\u5177\u7EC4\u3000/\u3000\u706B\u7130\u4E0E\u70DF\u96FE|Shared effects unit / smoke and flame")+"</p><p>"+fe("\u7FA4\u5C9B\u3001\u4EBA\u7269\u548C\u4E8B\u4EF6\u5747\u4E3A\u865A\u6784\u3002\u7528\u4E8E\u5A31\u4E50\uFF0C\u4E0D\u4F5C\u4E3A\u6551\u63F4\u6559\u5B66\u3002|Fictional events and locations. Entertainment only, not rescue training.")+"</p>"+Na())),n==="pause"&&(e=Vi("\u51FA\u52A8\u6682\u505C|Paused","<h3>"+An(xe.l+1)+"\u3000"+fe(kn[xe.l])+"</h3><p>"+fe(Za[xe.l])+'</p><div class="stack">'+Ut("play","\u8FD4\u56DE\u73B0\u573A|Resume","main")+Ut("settings","\u8BBE\u7F6E|Options")+Ut("retry","\u91CD\u65B0\u51FA\u52A8|Restart")+Ut("home","\u4FDD\u5B58\u5E76\u56DE\u5230\u6807\u9898|Save and exit")+"</div>")),t||n==="fail"){let i=xe.l===11&&!xe.seed,s=Ut("retry",t?"\u518D\u98DE\u4E00\u6B21|Fly it again":xe.first&&xe.phase?"\u4ECE\u8FD9\u4E00\u8D9F\u518D\u6765|Try this trip again":"\u518D\u6765\u4E00\u6B21|Try again",t?"":"main"),r="";if(t){let o=Math.ceil(xe.t-xe.deadline*.76),l=xe.hp<80;(l||o>0)&&(r=fe("\u518D\u62FF\u4E00\u9897\u661F\uFF1A|One more star: ")+(l?fe("\u673A\u51B5\u7559\u4F4F 80%\uFF08\u8FD9\u6B21 |keep integrity at 80% (this time ")+Math.ceil(xe.hp)+fe("%\uFF09|%)"):fe("\u518D\u5FEB |")+o+fe(" \u79D2| s faster")))}else{let o=xe.sites.filter(x=>!x.done).length,l=xe.load,c="\u4EBA|person|people",h="\u5904\u706B|fire|fires",[u,f,d]=({lift:c,raft:c,roof:c,fire:h,bomb:h,tank:"\u5EA7\u6CB9\u7F50|tank|tanks",gate:"\u9053\u95F8|gate|gates",tow:"\u6761\u8239|boat|boats"}[xe.sites[0]?.type]||c).split("|");r=Cr?(o<3?"Only ":"")+o+" "+(o>1?d:f)+" to go":(o<3?"\u53EA\u5DEE ":"\u8FD8\u5DEE ")+o+" "+u,o||(r=fe("\u4EBA\u90FD\u63A5\u5230\u4E86\uFF0C\u53EA\u5DEE\u9001\u56DE\u53BB|Everyone is aboard. Just bring them home")),l&&o&&(r+=fe("\uFF0C\u673A\u4E0A\u8FD8\u6709 |, with ")+l+fe(" \u4EBA| aboard"))}let a=(xe.l+1)%12;e=Vi(t?i?"\u98CE\u505C\u4E4B\u540E|After the storm":"\u4EFB\u52A1\u5B8C\u6210|All clear":Au[xe.fail],"<h3>"+fe(kn[xe.l])+"\u3000"+Pr(xe.t)+"\u3000"+(t?"\u2605".repeat(xe.rank)+"\u2606".repeat(3-xe.rank):"")+"</h3>"+(r?'<p class="goal">'+r+"</p>":"")+(t?"<p>"+(i?fe("\u6E05\u6668\uFF0C\u706F\u5854\u91CD\u65B0\u4EAE\u8D77\u3002\u6700\u540E\u4E00\u8258\u8239\u53D1\u6765\u77ED\u77ED\u4E24\u4E2A\u5B57\uFF0C\u5E73\u5B89\u3002\u4F60\u5408\u4E0A\u8BB0\u5F55\u7C3F\uFF0C\u542C\u89C1\u5C4B\u6A90\u7684\u6C34\u6EF4\u843D\u5728\u7A7A\u6876\u91CC\u3002|At dawn the light returns. One word comes over the radio, \u201CSafe.\u201D You close the log. Rain drips from the eaves into an empty pail.")+"<br>":"")+hp.join("\u3000")+"</p>":"")+(t&&!i?"<p><small>"+fe("\u4E0B\u4E00\u7AD9|NEXT")+"\u3000"+An(a+1)+" / 12</small><br>"+fe(Za[a])+"</p>":"")+'<div class="stack">'+(t&&!i?Ut("next",fe("\u51FA\u53D1\uFF1A|Go: ")+fe(kn[a]),"main"):"")+s+Ut("select","\u51FA\u52A8\u4E0E\u6311\u6218|Dispatch")+Ut("title","\u8FD4\u56DE\u6807\u9898|Title")+"</div>")}oi.innerHTML=e}function pc(n){xe=n,xe.transfer||(za=structuredClone(xe)),$t("play"),ai.cut(),mc="",eu=xe.t,lc=0,Ba=performance.now(),Ga()}function Ga(){!dc&&!xe.win&&!xe.fail&&(ut.state=structuredClone(xe),Ls())}function oc(){pc(Su(zn,Wn||Hi,Wi))}function Tr(n,e){if(gc(),ka?.cue("menu"),n.startsWith("level")){zn=+n.slice(5),Wn=0,$t("select");return}if(n.startsWith("slot")){Ln.slot=+n.slice(4),ut=Ln.profiles[Ln.slot],Ls(),$t("title");return}if(n.startsWith("bind")){Ua=+n.slice(4),e.lastChild.textContent="\u2026";return}switch(n){case"start":zn=kn.findIndex((t,i)=>!ut.best[i+"-0"]),zn<0&&(zn=0),Wi=Hi=Wn=0,$t("brief");return;case"next":zn=(xe.l+1)%12,Wn=0,Hi=xe.card,Wi=xe.perk||0,oc();return;case"day":Wn=Math.floor(Date.now()/864e5),zn=Wn%12,Hi=0,$t("select");return;case"retry":if(xe.first&&!xe.win&&za?.first){let t=structuredClone(za);t.hp=Math.max(75,t.hp),t.deadline=Math.max(t.deadline,t.t+300),pc(t);return}zn=xe.l,Hi=xe.card,Wn=xe.seed>8?xe.seed:0,Wi=xe.perk||0,oc();return;case"fly":ut.state?$t("replace"):oc();return;case"launch":oc();return;case"play":$t("play"),Ba=performance.now();return;case"resume":pc(structuredClone(ut.state));return;case"home":Ga(),$t("title");return;case"card":Wn=0,Hi=(Hi+1)%wc.length;break;case"perk":Wi=(Wi+1)%(Math.min(3,Math.floor(ut.stars/3))+1);break;case"defaults":ct.keys=nu.slice();break;case"quality":ct.low=!ct.low,Ls(),location.reload();return;case"vol":ct.vol=(Math.round(ct.vol*4)+1)%5/4;break;case"type":ct.type=ct.type>1.15?.85:ct.type+.15;break;case"lang":Sc(ct.en=!ct.en),pp();break;case"quiet":case"assist":case"steady":case"color":ct[n]=!ct[n];break;case"settings":It!=="controls"&&(rp=It),$t("settings");return;case"back":$t(It==="pause"?"play":It==="controls"?"settings":It==="settings"?rp:"title");return;default:$t(n);return}Ls(),$t(It)}oi.onclick=n=>{let e=n.target.closest("button");e&&Tr(e.dataset.id,e)};function h1(){let n=Fa();if(xe.win){let e=bu(xe),t=xe.l+"-"+xe.seed,i=ut.best[t];xe.rank=e,ut.best[t]={time:Math.min(xe.t,i?.time||1/0),rank:Math.max(e,i?.rank||0)},ut.stars=Object.values(ut.best).reduce((s,r)=>s+r.rank,0),ut.calls+=xe.done,xe.hp>=xe.initialHP&&(ut.badges.clean=!0),xe.t<xe.deadline*.6&&(ut.badges.fast=!0),xe.l===7&&!xe.broken&&xe.hp>=xe.initialHP&&(ut.badges.tow=!0),ut.badges[xe.seed>8?"day":"c"+xe.seed]=!0}hp=Fa().filter(([e,t],i)=>t&&!n[i][1]).map(([e])=>"\u2605 "+e),ut.state=null,Ls(),ka?.cue(xe.win?"win":"fail"),$t(xe.win?"win":"fail")}function xc(){It==="play"||It==="map"?(Ga(),$t("pause")):It==="pause"&&Tr("play")}function iu(){xe.transfer||(It==="play"&&xe.card!==5?$t("map"):It==="map"&&$t("play"))}function op(n){let e=[...oi.querySelectorAll("button:not(:disabled)")];e.length&&(cc=(cc+n+e.length)%e.length,e[cc].focus())}onkeydown=n=>{let e=n.code;if(Ua>=0){if(n.preventDefault(),e==="KeyF"||e.startsWith("Arrow")){$t("controls");return}let t=ct.keys.indexOf(e);t>=0&&(ct.keys[t]=ct.keys[Ua]),ct.keys[Ua]=e,Ls(),$t("controls");return}if(It!=="play"&&It!=="map"){if(n.repeat)return;e==="KeyR"&&["fail","win"].includes(It)&&Tr("retry"),(e==="Escape"||e===ct.keys[7])&&Tr("back"),e==="Enter"&&!oi.contains(document.activeElement)&&oi.querySelector("button")?.click();return}if((["Tab","Space",...ct.keys].includes(e)||e.startsWith("Arrow"))&&n.preventDefault(),!n.repeat){if(e===ct.keys[7]){xc();return}if(e===ct.keys[6]){iu();return}e.startsWith("Arrow")&&(wr=null),gc(),mn[e]=!0}};onkeyup=n=>mn[n.code]=!1;onblur=()=>{dp(),!cp&&(It==="play"||It==="map")&&xc()};onpagehide=()=>{(It==="play"||It==="map")&&Ga()};function pp(){Sr.innerHTML='<div class="stick"><i></i></div><div class="act">'+fe("\u4F5C\u4E1A|ACT")+'</div><div class="fine">'+fe("\u7A33|SLOW")+'</div><div class="radio">F</div><div class="chart">\u2316</div><div class="pause">\u2161</div>';for(let n of Sr.children){let e=t=>{let i=n.getBoundingClientRect();Xi=[Fe((t.clientX-i.left-47)/37,-1,1),Fe((t.clientY-i.top-47)/37,-1,1)],n.firstChild.style.transform="translate("+Xi[0]*27+"px,"+Xi[1]*27+"px)"};n.onpointerdown=t=>{n.setPointerCapture(t.pointerId),n.className==="radio"?mn.KeyF=!0:n.className==="pause"?xc():n.className==="chart"?iu():n.className==="stick"?e(t):mn[ct.keys[n.className==="act"?5:4]]=!0},n.onpointermove=t=>{n.className==="stick"&&n.hasPointerCapture(t.pointerId)&&e(t)},n.onlostpointercapture=()=>{n.className==="radio"?mn.KeyF=!1:n.className==="stick"?(Xi=[0,0],n.firstChild.style.transform="none"):["act","fine"].includes(n.className)&&(mn[ct.keys[n.className==="act"?5:4]]=!1)}}}pp();Ei("#view").onpointermove=n=>{xe.kind===2&&(wr=[n.clientX,n.clientY])};Ei("#view").onpointerdown=n=>{wr=[n.clientX,n.clientY],mn.Mouse=!0};addEventListener("pointerup",()=>{mn.Mouse=!1,It==="play"&&gc()});Ei("#skip").onclick=()=>{gc(),ut.state=null,Ls(),$t("title")};function u1(){if(ri=navigator.getGamepads?.()[0],!ri)return;let n=ri.buttons.map(t=>t.pressed),e=t=>n[t]&&!ap[t];It==="play"||It==="map"?(e(9)&&xc(),e(3)&&iu()):e(0)?(oi.contains(document.activeElement)?document.activeElement:oi.querySelector("button"))?.click():e(1)||e(9)?Tr("back"):e(12)||e(14)?op(-1):(e(13)||e(15))&&op(1),ap=n}function f1(){let n=i=>Math.abs(ri?.axes[i])>.17?ri.axes[i]:0,e=i=>+!!mn[ct.keys[i]],t={radio:mn.KeyF||ri?.buttons[2]?.pressed,x:e(3)-e(2)+Xi[0]+n(0),z:e(1)-e(0)+Xi[1]+n(1),brake:e(4)||ri?.buttons[1]?.pressed,go:e(5)||ri?.buttons[0]?.pressed||mn.Mouse,turn:~~mn.ArrowRight-~~mn.ArrowLeft,reach:~~mn.ArrowUp-~~mn.ArrowDown};return xe.kind===2&&(n(2)||n(3)?(t.aim=Math.atan2(n(2),-n(3)),t.range=qe(n(2),n(3))*40):wr&&Object.assign(t,ai.aim(...wr,xe))),t}var mp=n=>ct.steady||Jh(xe)?ip(xe,n):n;function gp(){let n=ac(xe)&&It==="play"&&!xe.transfer;if(document.body.classList.toggle("first",n),!n){Sr.classList.remove("lit");return}document.body.classList.toggle("trip2",!!xe.phase),Ei("#skip").textContent=fe("\u8DF3\u8FC7|Skip");let{step:e,to:t}=Kh(xe),i=Ei("#touch i"),s=qe(t.x-xe.x,t.z-xe.z)||1,r=Math.max(0,Math.sin(fc*3.2))*30;Sr.classList.toggle("lit",e==="hold"),!Xi[0]&&!Xi[1]&&(i.style.transform=e==="fly"?"translate("+(t.x-xe.x)/s*r+"px,"+(t.z-xe.z)/s*r+"px)":"none")}function Oa(n,e=It,t=xe.t){if(ai.draw(xe,n,e,t,ct.quiet),ac(xe)&&e==="play"&&!xe.transfer){sp(br,xe,ai,ct,{touch:hc,pad:!!ri,go:mn[ct.keys[5]]||mn.Mouse,keys:ct.keys.map(i=>i==="Space"?fe("\u7A7A\u683C|SPACE"):tu(i))},fc);return}if(["play","map","still"].includes(e)){let i=ct.keys.map(tu),s=ri?fe("\u5DE6\u6746 \u9A7E\u9A76     B \u7A33\u5B9A     A \u4F5C\u4E1A|L STEER     B BRAKE     A ACTION")+(xe.card===5?"":fe("     Y \u6D77\u56FE|     Y CHART")):i.slice(0,4).join(" ")+"  "+fe("\u9A7E\u9A76|MOVE")+"      "+i[4]+"  "+fe("\u7A33\u5B9A|BRAKE")+"      "+i[5]+"  "+fe("\u4F5C\u4E1A|ACT")+"      "+(xe.kind===2?fe("\u9F20\u6807 \u7784\u51C6|MOUSE AIM"):xe.card===5?"":i[6]+"  "+fe("\u6D77\u56FE|CHART"))+"      "+i[7]+"  "+fe("\u6682\u505C|PAUSE");Tu(br,xe,ai,ct,s,e,xe.t<uc?mc:"",ri?"Y":hc?"\u2316":i[6])}}function xp(){for(let n of xe.events){if(n==="next"&&(za=structuredClone(xe),za.events=[],xe.first)){uc=0;continue}ka?.cue(n),bc[n]&&(mc=fe(bc[n]),uc=xe.t+(n==="hook"?.8:1.75))}xe.events.length=0}function _p(n){if(requestAnimationFrame(_p),dc)return;let e=Fe((n-Ba)/1e3,0,.15);if(Ba=n,fc+=e,u1(),It==="play"){let t=f1();for(lc+=e;lc>=Rr;)Mc(xe,mp(t)),lc-=Rr,ut.hours+=Rr;if(xp(),xe.first&&gp(),xe.win||xe.fail){h1();return}xe.t-eu>5&&(Ga(),eu=xe.t),Oa(e)}else It==="map"?Oa(e):(It==="title"||!xe.t)&&Oa(e,"title",fc);ka?.update(xe,(It==="play"?1:.52)*ct.vol)}async function d1(){await new Promise(t=>{requestAnimationFrame(()=>setTimeout(t)),setTimeout(t,150)}),ai=await ep(Ei("#view"),ct.low);let n=Qh.get("intro"),e=n!=="0"&&(l1||n==="1");e&&(xe=Us(0,0,0,1),xe.initialHP=xe.hp),await Promise.race([Promise.all([ai.warm(xe),Yh()]),new Promise(t=>setTimeout(t,7e3))]),ai.draw(xe,0,e?"play":"title",0,ct.quiet),e?pc(xe):$t("title"),Qh.has("qa")&&(cp=!0,window.game={view:ai,create:Us,tick:Mc,paint:Oa,events:xp,screen:$t,act:Tr,settings:ct,audio:$h,get g(){return xe},get mode(){return It},show(t,i){dc=!0,mc="",uc=0,xe=t,$t(i),ai.cut(),Oa(0,i,xe.t||3),Ba=performance.now()},auto(t){dc=t},steer:mp,get hud(){return br.canvas}}),requestAnimationFrame(_p)}d1().catch(n=>{oi.textContent=n.message,console.error(n)});})();
/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */
