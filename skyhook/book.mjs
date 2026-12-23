import {state,clamp,mix} from './sim.mjs'
import {route,districts,letters,names} from './route.mjs'
export const fresh=()=>({open:0,dye:0,clears:{},badges:[],total:0,stars:0,best:0,peak:0,runs:0,dashes:0,trial:0,duel:0,contracts:0,daily:0,clean:0})
export const day=()=>{let d=new Date;return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
export const dailyID=date=>(date*43+11)%60
export const stages=(id,en)=>[districts[Math.floor(id/6)][+en],en?names[Math.floor(id/6)].split(',')[id%6]:letters[Math.floor(id/6)].split(' ')[id%6]]
export function badges(T){
 return [
 ...districts.map((a,i)=>[T(a[0]+'来信','Letter from '+a[1]),T('送完本区六封信','Complete the six routes'),b=>b.open>i*6+5]),
 ...[['runs',1,'初投','First post'],['runs',10,'十程','Ten flights'],['runs',30,'云游','Wanderer'],['best',4,'四连','Fourfold'],['best',12,'扬帆','Full sail'],['best',30,'无隙','Unbroken'],['peak',40,'风驰','Racing wind'],['stars',1,'侧身','Aside'],['stars',12,'追萤','Firefly'],['stars',50,'万灯','Festival'],['dashes',1,'穿云','Cloud break'],['dashes',30,'破空','Contrail'],['clean',1,'不坠','Fearless'],['clean',12,'轻燕','Swallow'],['trial',1,'逆流','Upstream'],['trial',10,'行家','Veteran'],['duel',1,'超越','Overtake'],['contracts',1,'点金','Alchemist'],['contracts',10,'满载','Full house'],['daily',1,'日签','Day mark'],['daily',7,'七曜','Seven stars'],['total',100000,'百里','Long road']].map(([k,v,a,e])=>[T(a,e),T({runs:'完投',best:'最高连段',peak:'极速 m/s',stars:'侧灯',dashes:'穿云',clean:'零失足完投',trial:'试炼通过',duel:'胜影',contracts:'计分达标',daily:'日签完投',total:'总里程 m'}[k],{runs:'Finishes',best:'Chain',peak:'Speed m/s',stars:'Side lights',dashes:'Bursts',clean:'Clean runs',trial:'Trials won',duel:'Ghost wins',contracts:'Contracts won',daily:'Daily finishes',total:'Metres'}[k])+' ≥ '+v,b=>b[k]>=v])
 ]
}
export const savePoint=p=>{
 let {route:r,events,anchor,...data}=p
 return {id:r.id,mode:r.mode,seed:r.seed,data:JSON.parse(JSON.stringify(data)),anchor:anchor?.i}
}
export function restore(v){
 let r=route(v.id,v.mode,v.seed),p=Object.assign(state(r),v.data)
 // Migrate older mid-seal saves before a fall can strand the courier.
 if(r.nodes[p.cp]?.quota&&p.cp%6)p.cp-=p.cp%6
 if(v.anchor!=null)p.anchor=r.nodes[v.anchor]
 return p
}
export const contract=r=>({goal:Math.round(r.nodes.length*([440,270,310,350,350,74,280,340,91,120][r.z])),min:[1,2,3,4,4,5][r.j]})
export function verdict(p,record){
 let r=p.route,c=contract(r)
 if(r.mode==='race')return !!record&&p.t<record.time
 if(r.mode==='score')return p.score>=c.goal&&p.stars>=c.min
 return p.win
}
export function settle(b,p,T){
 const r=p.route,key=r.id,previous=b.clears[key],pass=verdict(p,previous)
 if(!p.win||p.settled)return
 p.settled=true
 b.runs++;b.total+=Math.floor(r.end);b.stars+=p.stars;b.best=Math.max(b.best,p.best);b.peak=Math.max(b.peak,p.peak)
 b.dashes+=p.dashes
 if(!p.falls)b.clean++
 if(pass){
  if(r.mode==='story'&&key===b.open)b.open++
  if(r.mode==='race')b.duel++
  if(r.mode==='score')b.contracts++
  if(r.mode==='daily')b.daily++
  if(r.mode==='trial')b.trial++
 }
 let update=false
 if(r.mode!=='daily'){
  let id=r.hard?'t'+key:key,rec=b.clears[id]||{}
  update=r.mode!=='score'&&(!rec.time||p.t<rec.time)
  b.clears[id]={time:update?p.t:rec.time,score:Math.max(p.score,rec.score||0),gold:rec.gold||r.mode==='score'&&pass,duel:rec.duel||r.mode==='race'&&pass}
 }
 let earned=[]
 badges(T).forEach(([a,e,fn],i)=>{if(fn(b)&&!b.badges.includes(i)){b.badges.push(i);earned.push(a)}})
 return {pass,update,earned}
}
// Delta-free 10 Hz packed positions, bounded storage per course.
export function pack(path){
 const b=new Uint8Array(path.length*5),d=new DataView(b.buffer)
 for(let i=0;i<path.length;i++){
  let [x,y,s]=path[i];d.setInt8(i*5,clamp(Math.round(x*2),-128,127));d.setInt16(i*5+1,Math.round(y*16));d.setUint16(i*5+3,Math.round(s*6))
 }
 let str='';for(let i=0;i<b.length;i+=4000)str+=String.fromCharCode(...b.slice(i,i+4000))
 return btoa(str)
}
export function unpack(str){
 let b=Uint8Array.from(atob(str),c=>c.charCodeAt(0)),d=new DataView(b.buffer),a=[]
 for(let i=0;i<b.length;i+=5)a.push([d.getInt8(i)/2,d.getInt16(i+1)/16,d.getUint16(i+3)/6])
 return a
}
export function at(trace,t){
 let i=Math.floor(t*10),a=trace?.[i],b=trace?.[i+1]
 if(!a||!b)return
 let [x,y,s]=a.map((v,j)=>mix(v,b[j],t*10-i));return {x,y,s,t,u:(b[0]-a[0])*10,v:(b[2]-a[2])*10,w:(b[1]-a[1])*10}
}

export const fabrics=(T)=>T('丹砂 铜青 霜白 靛花 碧水 赭石 雷墨 玄夜 桃霞 紫檀 朝金','Cinnabar Teal Frost Indigo Jade Ochre Thunder Ink Blossom Plum Dawn').split(' ')
export const canWear=(b,i)=>Number.isInteger(i)&&i>=0&&i<=10&&i*6<=b.open
