// A photograph needs three distinct, visible motifs, arranged from foreground to distance.
// Each page remembers the actual place and lens used. Later building never gets reverted.
import {height,cells} from './garden.mjs'
import {V,U,xp,zp} from './models.mjs'
import * as T from './lib/three.module.min.js'
export const themes=[
 ['隔水看亭|Across the pool','w','p','h'],
 ['层峦|High spring','w','r','t'],
 ['寒香|Winter blossoms','w','f','h'],
 ['远浦|Distant shore','p','w','t'],
 ['高台|The terrace','l','b','h'],
 ['隔窗|Borrowed view','b','l','f'],
 ['竹里|In the grove','r','t','l'],
 ['荷汀|Lotus bank','w','t','p'],
 ['洞天|Stone passage','c','w','h'],
 ['归灯|Following lights','l','l','h'],
 ['听雪|Silent court','r','r','b'],
 ['故人|Home at last','t','c','h']
]
export const motifs={w:'池|Water',p:'桥|Bridge',h:'亭|Hall',f:'花树|Bloom',r:'石|Rock',l:'灯|Lamp',t:'树|Tree',b:'窗|Window',c:'洞|Cave'}
const ray=new T.Raycaster(),origin=V(),point=V(),ndc=V(),dir=V()
export function compose(g,l,camera,grid){
 let theme=themes[g.id].slice(1),visible=[],objs=[...grid.entries()].filter(([i])=>g.a[i].t||l.road.has(i)||g.id===1).map(([,v])=>v.o)
 origin.copy(camera.position)
 let test=(i,t,y,x=0,z=0)=>{
  if(!theme.includes(t))return
  point.set(xp(i)+x,height(g,i)+y,zp(i)+z);ndc.copy(point).project(camera)
  if(ndc.z>1||ndc.z<0||Math.abs(ndc.x)>.96||Math.abs(ndc.y)>.94)return
  let d=origin.distanceTo(point)
  if(d<.85||d>32)return
  ray.set(origin,dir.subVectors(point,origin).normalize());ray.far=d-.16
  let hit=ray.intersectObjects(objs.filter(o=>{
   let dx=o.position.x-origin.x,dz=o.position.z-origin.z
   return Math.abs(dx*dir.z-dz*dir.x)<4.7&&dx*dx+dz*dz<(d+5)**2
  }),true)[0]
  if(hit&&hit.object.parent!==grid.get(i).o)return
  visible.push({i,t,d,x:ndc.x,y:ndc.y})
 }
 for(let i of cells){
  let {t,w,v}=g.a[i]
  if(t=='h')test(i,'h',3.13)
  if(t=='t'){test(i,'t',v==3?1:2.63);if(v==1)test(i,'f',3.5)}
  if(t=='r'){test(i,'r',[.68,1.17,2.42,2.57][v]);if(v>=2)test(i,'c',2.32)}
  if(t=='l')test(i,'l',1.78,-.09)
  if(w&&!t&&!l.road.has(i))test(i,'w',-.28)
 }
 for(let i of l.windows)test(i,'b',1.52)
 for(let i of l.bridges)test(i,'p',.43)
 visible.sort((a,b)=>a.d-b.d)
 let best=[]
 function match(arr){
  if(arr.length>best.length)best=arr
  if(best.length===3)return
  for(let v of visible){
   if(v.t!==theme[arr.length]||arr.some(o=>o.i===v.i||v.d<o.d+1||Math.hypot(o.x-v.x,o.y-v.y)<.105))continue
   match([...arr,v]);if(best.length===3)break
  }
 }
 match([])
 return best
}
export function thumb(canvas){
 let c=document.createElement('canvas');c.width=288;c.height=162
 let w=Math.min(canvas.width,canvas.height*16/9),h=w*9/16
 c.getContext('2d').drawImage(canvas,(canvas.width-w)/2,(canvas.height-h)/2,w,h,0,0,c.width,c.height)
 return c.toDataURL('image/jpeg',.77)
}
