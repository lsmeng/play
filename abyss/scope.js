import {network,flow} from './pipes.mjs'
// Field consoles. All readings are training signals in relative units.
import {rng} from './sim.mjs'
const topics=[
 ['红藻林的破口','Breach in the algae'],['冰山背后的鲸歌','Song behind the ice'],['海崖多次反射','Multiple cliff returns'],
 ['迁移层起伏','Migrating boundary'],['进水舱室','Flooded holds'],['暗流中的水下滑翔机','Blind glider'],
 ['躲开发光诱饵','Avoid the lures'],['渗漏气泡串','Gas train'],['断缆绝缘','Insulate the cable'],
 ['避开沸腾的岩隙','Hot fissure'],['热流背风面','Plume shadow'],['温度剖面','Temperature profile'],
 ['骨床腐食带','Bone beds'],['旁路电源','Bypass'],['潮汐参考','Tide reference'],
 ['浊流通道','Turbidity path'],['余震定位','Aftershock'],['修补旧磁带','Splice the tape']
]
export const systems=['pilot','beam','beam','beam','patch','pilot','pilot','beam','patch','pilot','pilot','beam','pilot','patch','beam','pilot','beam','patch']
export function calibrate(g){
 const r=rng((g.id+7)*191+g.pings+g.mod*18)
 let lane=2,gap=[2],n=9+g.zone
 for(let i=1;i<n;i++){lane=Math.max(0,Math.min(4,lane+(r()<.5?-1:1)));gap.push(lane)}
 const rings=[0,1,2].map((_,i)=>({angle:(i*116+Math.floor(66*r())+20),dist:32+Math.round(57*r())}))
 const valves=network(r)
 return {type:systems[g.id],gap,step:0,lane:2,rings,bearing:0,valves}
}
const mark='#b9ffe0',white='#f5f7e9',rust='#ff9581'
export function scope(g,a,en,button,row){
 const s=(c,e)=>en?e:c
 const line=(x,y,X,Y,c,w=1)=>'<path d="M'+x+' '+y+'L'+X+' '+Y+'" stroke="'+c+'" stroke-width="'+w+'"/>'
 const text=(x,y,str,fill=white)=>'<text x="'+x+'" y="'+y+'" fill="'+fill+'" font-size="16" text-anchor="middle">'+str+'</text>'
 const circ=(x,y,r,c,fill='none')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="'+c+'" fill="'+fill+'"/>'
 let chart='',desc,btn
 const controls=(...items)=>row(items.map(([action,key,cls])=>button('op'+action,key,cls)).join(''))
 if(a.type==='pilot'){
  desc=s('向右驾驶探头。每次前进一格，可同时升降一层。沿海床与障碍间的空隙通过。','Fly the probe right. Move one step per press, climbing or diving one level to pass through open water.')
  const w=545/a.gap.length,y=k=>58+39*k
  for(let [i,v] of a.gap.entries()){
   let x=28+i*w,b=y(v)
   chart+='<path fill="#20636a" d="M'+x+' 16h'+(w-1)+'V'+(b-21)+'l-'+(w-1)+' -10Z M'+x+' 269h'+(w-1)+'V'+(b+24)+'l-'+(w-1)+' 9Z"/>'
   chart+=line(x,b+33,x+w,b+24,mark,2)
   if(i<=a.step)chart+=circ(x+w/2,b,i===a.step?11:3,mark,i===a.step?white:mark)
   if(i===a.step+1)chart+=text(x+w/2,b+5,'›')
  }
  btn=controls(['up','↗'],['go','→','primary'],['down','↘'])
 }else if(a.type==='beam'){
  desc=s('先近后远，转动扫描线，对准亮点后发射。偏差限 6°。','Scan nearest first. Turn the beam to each return and fire within 6°.')
  const at=(angle,r)=>[210+Math.sin(angle*Math.PI/180)*r,145-Math.cos(angle*Math.PI/180)*r]
  for(let j=0;j<360;j+=10){chart+=line(...at(j,110),...at(j,j%30?115:122),'#86c6bd');if(j%90===0)chart+=text(...at(j,133),j)}
  for(let r of [30,60,90,108])chart+=circ(210,145,r,'#276269')
  for(let [i,m] of a.rings.entries()){
   const point=at(m.angle,m.dist)
   chart+=circ(...point,8,i<a.step?'#1f7969':white,i<a.step?'#073943':mark)
  }
  chart+=line(210,145,...at(a.bearing,112),rust,3)+text(446,102,a.bearing+'°',rust)+text(446,153,s('目标半径  ','Radius  ')+a.rings[a.step].dist)+text(446,198,a.step+' / 3',mark)
  btn=controls(['left','−30°'],['fine','−5°'],['fire',s('发射','Ping'),'primary'],['more','+5°'],['right','+30°'])
 }else{
  const pipes=a.valves,wet=flow(pipes).live
  desc=s('旋转管节，从左上进水口接到右侧出口。全部管道都要通水。','Rotate pipes from the upper left inlet to the right outlet. Fill every pipe.')+'　'+wet.length+'/16'
  let html=''
  for(let [j,b] of pipes.rot.entries()){
   const path=pipes.type[j]===2?'M0 -36V36':'M0 -36V-15Q0 0 15 0H36'
   const lamp=wet.includes(j)?mark:'#85999c'
   html+=button('op'+j,'<svg viewBox="-35 -35 70 70"><circle r="31" fill="#0b1e25" stroke="#34464a"/><g transform="rotate('+90*b+')"><path d="'+path+'" stroke="#06181a" stroke-width="17" fill="none"/><path d="'+path+'" fill="none" stroke="'+lamp+'" stroke-width="12"/><path d="'+path+'" fill="none" stroke="white" opacity=".35" stroke-width="2"/></g></svg>',j===0?'inlet':j===pipes.out?'outlet':'')
  }
  btn='<div class="elbows">'+html+'</div>'
 }
 return [topics[g.id][+en],'<p>'+desc+'</p>'+(chart?'<svg class="scope" viewBox="0 0 600 290">'+chart+'</svg>':'')+btn]
}
export function input(a,k){
 if(a.type==='pilot'){
  const lane=a.lane+(k==='up'?-1:k==='down'?1:0)
  if(lane!==a.gap[a.step+1])return -1
  a.lane=lane
  return Number(++a.step===a.gap.length-1)
 }
 if(a.type==='beam'){
  if(k!=='fire'){a.bearing=(a.bearing+({left:-30,fine:-5,more:5,right:30}[k])+360)%360;return 0}
  if(Math.abs(a.bearing-a.rings[a.step].angle)>6)return -1
  return Number(++a.step===3)
 }
 a.valves.rot[k]=(a.valves.rot[k]+1)%4
 return Number(flow(a.valves).done)
}
