// A short fragment comes through before the full transcript is recovered.
import {nav,blend} from './sim.mjs'
import {dives} from './story.js'
export function radio(g,en,sound){
 let n=nav(g),p=g.points[g.target],msg=''
 const id=g.id*2+(p.index>1?1:0)
 if(g.drop&&blend(g.z)>.54&&!g.crossed){
  g.crossed=true
  sound.note(330,495,1.2,.15);sound.note(495,660,.9,.11,.3)
  msg=en?'Slope crossing   /   Confirm depth and air':'越过陡坡中线   /   核对水深、余氧'
 }else if(g.time>30&&n.d>46&&p.index<5&&p.index!==2&&!g.heard[id]&&g.front===null){
  g.heard[id]=true
  let pan=p.index>1?.7:-.7
  sound.note(820,500,1.1,.12,0,'noise',pan)
  sound.note(514,488,.24,.09,.4,'sine',pan)
  let line=dives[id].log[+en].replace('「','  ').replace('」','').split(/[。！？，.,?!]/)
  let short=line[0]
  if(short.length<(en?27:12)&&line[1])short+=(en?', ':'，')+line[1]
  msg=(en?'Relay   ·   ':'中继   ·   ')+short+'…'
 }
 return msg
}
