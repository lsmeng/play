// 挑新招时牌上的小动画。两个皮影人演一遍这招的真实效果,数字全部取自牌面。
import {card} from './rules.mjs'
const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)},pop=x=>ease(x*5)*(1-ease((x-.7)*4))
const H=[-.62,0,.62]
// 一句话说清:先说这张牌干什么,再说带的特性
export function gist(id,en){
 const c=card(id),{j,cost}=c,a=c.a+(j===1&&c.a?2:0),b=c.b+(j===2?3:0),w=c.w+(j===5?2:0),d=c.d+(j===7?1:0)
 const kind=w>0&&w*2>=a&&w>=b?2:b>a?1:0
 const word=d>=2?['抽牌','Draw']:[['猛打','Strike'],['硬挡','Guard'],['放血','Bleed']][kind]
 const say=en?[a&&`hit for ${a}`,b&&`block ${b}${b>=15&&!a?', enough to stop a full swing':''}`,w&&`make him bleed ${[w,w-1,w-2].filter(v=>v>0).join(', ')}${w>3?'…':''} each turn`,d&&`draw ${d}`]:[a&&`打 ${a}`,b&&`挡 ${b}${b>=15&&!a?'，扛得住一整刀':''}`,w&&`让他每合流血：${[w,w-1,w-2].filter(v=>v>0).join('、')}${w>3?'…':''}`,d&&`再抽 ${d} 张`]
 const more=[,j===1&&!c.a?['出手伤 +2','+2 hit']:0,,['跟上一张不同色，多打 5','+5 hit on a color switch'],['跟上一张不同色，多挡 5','+5 block on a color switch'],,['多攒一格势','+1 tide'],,['第一张就出它，多打 5','+5 hit if played first'],['用光步数时多打 7','+7 hit on your last step'],['身上有甲，多打 4','+4 hit if you have guard'],['他在流血时多打 5','+5 hit if he is bleeding']][j]
 let text=say.filter(Boolean).join(en?', ':'，')
 if(more)text+=(en?'. ':'。')+more[+en]
 text=en?text.replace(/(^|\. )([a-z])/g,(m,a,b)=>a+b.toUpperCase())+(text.endsWith('…')?'':'.'):text+(text.endsWith('…')?'':'。')
 return {word:word[+en],text,a,b,w,d,kind,from:c.from,to:c.to,cost}
}
// 一个小人:朝右为 1,朝左为 -1。reach 是出刀 0..1,lv 是刀尖高低 -1..1
function man(g,x,dir,body,cape,reach,lv,hurt=0){
 g.save();g.translate(x-dir*hurt*9,0);g.scale(dir,1);g.rotate(-hurt*.13)
 if(cape){g.fillStyle=cape;g.beginPath();g.moveTo(-3,-41);g.quadraticCurveTo(-22-reach*13,-30,-31-reach*17,-5+Math.sin(performance.now()/260)*2);g.quadraticCurveTo(-14,-9,-1,-14);g.fill()}
 g.fillStyle=body;const L=reach*9
 g.beginPath();g.moveTo(-6,-20);g.lineTo(-14-L*.7,0);g.lineTo(-6-L*.7,0);g.lineTo(1,-15);g.lineTo(9+L,0);g.lineTo(17+L,0);g.lineTo(8,-21);g.fill()
 g.beginPath();g.moveTo(-8,-43);g.lineTo(8,-43);g.lineTo(11,-17);g.lineTo(-10,-17);g.fill()
 g.beginPath();g.arc(2,-51,7.6,0,7);g.fill();g.beginPath();g.moveTo(-6,-54);g.quadraticCurveTo(3,-68,11,-54);g.fill()
 const ang=lv*(.72+.1*reach),ox=5+reach*13,oy=-33
 g.translate(ox,oy);g.rotate(ang);g.strokeStyle='#3a2415';g.lineWidth=2.6;g.beginPath();g.moveTo(-22,0);g.lineTo(37,0);g.stroke()
 g.fillStyle='#dfe9e2';g.strokeStyle='#2b2018';g.lineWidth=.8;g.beginPath();g.moveTo(34,2);g.quadraticCurveTo(43,-10,57,-9);g.quadraticCurveTo(53,2,36,4);g.fill();g.stroke();g.restore()
}
function bar(g,x,w,v,ghost,color){g.fillStyle='#2a1d14';g.fillRect(x,8,w,6);g.fillStyle='#f3d08a';g.fillRect(x,8,w*ghost,6);g.fillStyle=color;g.fillRect(x,8,w*v,6)}
function word(g,s,x,y,k,color,size=22){if(k<=0)return;g.save();g.translate(x,y-8*k);g.scale(.6+.4*k,.6+.4*k);g.globalAlpha=Math.min(1,k*1.5);g.font=`${size}px brush, Georgia`;g.textAlign='center';g.lineWidth=4;g.strokeStyle='#1c120c';g.strokeText(s,0,0);g.fillStyle=color;g.fillText(s,0,0);g.restore()}
export function play(cv,t,en){
 const m=gist(+cv.dataset.id,en),g=cv.getContext('2d'),q=Math.min(2,devicePixelRatio||1),r=cv.getBoundingClientRect(),W=200
 if(!r.width)return
 const pw=Math.round(r.width*q),ph=Math.round(r.height*q);if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph}
 const k=pw/W,Hh=ph/k;g.setTransform(k,0,0,k,0,0)
 const sky=g.createLinearGradient(0,0,0,Hh);const [p1,p2]=[['#f2b980','#c4683f'],['#b9cfd4','#5f8391'],['#c5d9b4','#5f8a6c']][m.kind];sky.addColorStop(0,p1);sky.addColorStop(1,p2);g.fillStyle=sky;g.fillRect(0,0,W,Hh)
 g.fillStyle='#fff0c9aa';g.beginPath();g.arc(100,Hh*.42,24,0,7);g.fill();g.fillStyle='#3b2a1c66';g.fillRect(0,Hh-11,W,11)
 const seq=[m.a&&'a',m.w&&'w',m.b&&'b',m.d&&'d'].filter(Boolean),D={a:1.7,w:2.7,b:1.9,d:1.5},all=seq.reduce((s,x)=>s+D[x],0)+.5
 let u=t%all,now='',done=0;for(const x of seq){if(u<D[x]){now=x;break}u-=D[x];done++}
 const max=52,hitBefore=seq.slice(0,done).includes('a')?m.a:0,bled=w=>w+Math.max(0,w-1)+Math.max(0,w-2),bleedBefore=seq.slice(0,done).includes('w')?bled(m.w):0
 let hp=1-(hitBefore+bleedBefore)/max,ghost=hp,mine=1,ghost2=1,reach=0,lv=m.from<0?0:H[m.from],flv=0,freach=0,hurt=0,kick=0
 const extra=[]
 if(now==='a'){
  reach=ease((u-.35)/.2)*(1-ease((u-1.05)/.45));lv+=(H[m.to]-lv)*ease((u-.38)/.22);hurt=ease((u-.55)/.07)*(1-ease((u-.75)/.5))
  const got=u>.55;ghost=hp-(got?m.a/max*ease((u-.8)/.4):0);if(got)hp-=m.a/max
  const s=pop((u-.55)/1.1);extra.push(()=>{if(u>.44&&u<.85){g.globalAlpha=1-ease((u-.6)/.25);g.strokeStyle='#fff6d6';g.lineWidth=3+m.a*.24;g.lineCap='round';g.beginPath();const y=Hh-44;const y0=y+(m.from<0?0:H[m.from])*30,y1=y+H[m.to]*30;g.moveTo(92,y0);g.quadraticCurveTo(134,(y0+y1)/2,146,y1);g.stroke();g.globalAlpha=1}word(g,'−'+m.a,150,Hh*.4,s,'#fff0c0',18+m.a*.62)})
 }else if(now==='b'){
  freach=ease((u-.35)/.2)*(1-ease((u-.72)/.3));kick=ease((u-.58)/.08)*(1-ease((u-.8)/.5));const up=ease((u-.12)/.25)*(1-ease((u-1.35)/.3))
  extra.push(()=>{const y=Hh-42;g.globalAlpha=up;g.strokeStyle='#eafcff';g.lineWidth=2.2+m.b*.22;g.beginPath();g.arc(56,y,31,-1.15,1.15);g.stroke();g.strokeStyle='#4fa3b8';g.lineWidth=1.4;g.beginPath();g.arc(56,y,36+m.b*.1,-1.05,1.05);g.stroke();g.globalAlpha=1
   if(u>.55&&u<1){g.strokeStyle='#ffe9a8';g.lineWidth=2;for(let i=0;i<8;i++){const a=i*.8,l=6+(u-.55)*46;g.beginPath();g.moveTo(90+Math.cos(a)*l*.5,y+Math.sin(a)*l*.5);g.lineTo(90+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}}
   word(g,(en?'Block ':'挡 ')+m.b,97,Hh*.36,pop((u-.55)/1.2),'#d8fbff',17+m.b*.45)});flv=0
 }else if(now==='w'){
  for(let i=0;i<3;i++){const n=Math.max(0,m.w-i),v=u-.35-i*.72;if(v>0&&n){hp-=n/max;const s=pop(v/.7);if(s>0)extra.push(()=>word(g,'−'+n,150,Hh*.4,s,'#ff9d86',25));hurt=Math.max(hurt,ease(v/.07)*(1-ease((v-.1)/.3))*.6)}}
  ghost=hp;extra.push(()=>{g.fillStyle='#b3231b';for(let i=0;i<7;i++){const f=(u*1.3+i*.37)%1;g.beginPath();g.ellipse(143+i*4.2%15,Hh-46+f*36,1.7,2.6,0,0,7);g.fill()}})
 }else if(now==='d')extra.push(()=>{for(let i=0;i<Math.min(3,m.d);i++){const s=ease((u-.2-i*.16)/.3)*(1-ease((u-1.2)/.25));g.save();g.translate(66+i*24,Hh-36-s*17);g.rotate((i-(m.d-1)/2)*.17);g.globalAlpha=s;g.fillStyle='#f3e6ca';g.strokeStyle='#4a2f1c';g.lineWidth=1.5;g.fillRect(-12,-18,24,35);g.strokeRect(-12,-18,24,35);g.fillStyle='#a6261c';g.fillRect(-8,-13,16,12);g.restore()}})
 if(bleedBefore||now==='w')extra.push(()=>{g.strokeStyle='#8f1812';g.lineWidth=2.4;for(let i=0;i<3;i++){g.beginPath();g.moveTo(143+i*5,Hh-44);g.lineTo(149+i*5,Hh-32);g.stroke()}})
 g.save();g.translate(0,Hh-6)
 man(g,52+reach*30-kick*5,1,'#23382c','#a6261c',reach,lv);man(g,151-freach*30+0,-1,'#5a3322',null,freach,flv,hurt);g.restore()
 bar(g,12,70,mine,ghost2,'#5fb492');bar(g,118,70,Math.max(0,hp),Math.max(0,ghost),'#cf4a30')
 for(const f of extra)f()
}
