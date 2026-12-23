import * as T from './vendor/three.webgpu.js'
import {rng} from './sim.mjs'
import {scatter} from './reef.js'
const V=(...a)=>new T.Vector3(...a)
export const faunaInfo={
 chain:[['巨型管水母群体','Giant siphonophore'],['长链由许多分工不同的个员组成。这里以增强成像表现游泳钟和触手。','Specialized zooids form a colony. Imaging here highlights swimming bells and tentacles.']],
 whale:[['座头鲸','Humpback whale'],['长胸鳍和喉腹褶是辨认线索。鲸要上浮换气。','Long flippers and throat pleats are useful clues. Whales must surface to breathe.']],
 ray:[['蝠鲼','Manta ray'],['头前两片头鳍可帮助引导水流，将浮游生物送入口中。','Two cephalic fins help channel plankton into the mouth.']],
 jelly:[['发光水母','Luminous jelly'],['伞部收缩时水被向外排出，推动身体前行。这里只示意发光器官。','The bell expels water on each contraction. The light pattern is illustrative.']],
 squid:[['巨型鱿类','Giant squid'],['八条腕之外还有两条长触腕，末端膨大，用来捕捉猎物。','Two long feeding tentacles join eight arms. Expanded clubs help catch prey.']],
 angler:[['深海鮟鱇','Deep-sea anglerfish'],['多种深海鮟鱇的雌鱼带有发光诱饵，可吸引猎物。','Females of many deep-sea anglerfish species use luminous lures to attract prey.']],
 snail:[['海沟狮子鱼','Hadal snailfish'],['海沟中有狮子鱼的影像记录，鱼类在更深处受到生理限制。','Cameras have found snailfish deep in trenches. Physiology limits how deep fish can live.']]
}
export const challenges=[
 ['全档案','Full record','回收匣子且作业无失误','Recover the box with no task errors'],
 ['余量','Reserve','完成时氧气至少 35%','Finish with at least 35% oxygen'],
 ['横流','Crossflow','完成时艇体至少 95%','Finish with at least 95% hull'],
 ['静默','Silent run','全程不发主动声呐','Use no active sonar'],
 ['无援','Unsupported','不使用补给舱','Avoid all supply pods'],
 ['时窗','Time trial','驾驶用时 870 秒内','Finish in 870 seconds of pilot time']
]
const frontChallenge=['静默','Silent run','只在首标近处发一次声呐','Ping only once, near the first marker']
export const challenge=id=>id===15?frontChallenge:challenges[id%6]
export function medal(g,correct){
 return [g.points[2].done&&correct,g.air>=35,g.hull>=95,g.id===15?g.pings===1&&g.points[0].scanned:!g.pings,!g.points.slice(5,7).some(p=>p.done),g.time<=870][g.id%6]
}
// Whale fall. Vertebrae lie along the sediment, not a straight horizontal line.
export function fall(scene,g,maps){
 if(g.id!==12)return
 const R=rng(341+g.id),x0=-1,z0=258
 const mat=new T.MeshStandardMaterial({color:0xcaaf8c,map:maps.ooze,normalMap:maps.crags,normalScale:new T.Vector2(.31,.31),roughness:.88})
 let group=new T.Group();scene.add(group)
 function tube(pts,r){
  let curve=new T.CatmullRomCurve3(pts.map(p=>V(...p)))
  let geo=new T.TubeGeometry(curve,32,r,12,false)
  let v=geo.attributes.position,colors=[],scale=.81+R()*.21
  for(let i=0;i<v.count;i++){
   let t=(i/13|0)/32,p=curve.getPointAt(t)
   let a=V().fromBufferAttribute(v,i).sub(p)
   a.multiplyScalar(scale*(.93-.36*t+.27*Math.cos(8*t)+.065*Math.sin(t*19+i%13)))
   a.y*=.69;a.x*=1.27
   a.add(p);v.setXYZ(i,...a)
   let shade=.38+.38*R()+.4*Math.min(1,a.y-g.floor(a.x,a.z))
   colors.push(shade,shade,shade*.93)
  }
  geo.computeVertexNormals();geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  if(!group.userData.bone)group.userData.bone=Object.assign(mat.clone(),{vertexColors:true})
  group.add(new T.Mesh(geo,group.userData.bone))
 }
 const center=x=>z0+.84*Math.sin(x*.46)+.013*x*x
 let bones=[]
 for(let i=0;i<44;i++){
  let x=x0-4.9+i*.30+R()*.08,z=center(x),h=g.floor(x,z),s=.32*(1-.7*(i/44)**2);h-=.22*R()
  bones.push([x,h+s,z,s*.87,s,s,0,new T.Color().setScalar(.6+R()*.65)])
  bones.push([x,h+s*2,z,s*.41,s*1.21,s*.34,0,new T.Color(0xcfbf88),.36])
  if(i<12)for(let side of [-1,1]){
   let a=(1.05+1.24*Math.sin(.25*i)+.14*R())*side
   let rise=(.37+1.48*Math.sin(.24*i+.35))*(.69+.35*R()),fall=.41+.61*R()
   if(i===3&&side===-1)continue
   let end=g.floor(x+fall,z+a)-.25
   if(i===5||i===9||i===10&&side===1)end=h+rise*.64
   tube([[x,h+s,z],[x+.16,h+rise*.83,z+a*.24],[x+.44,h+rise,z+a*.73],[x+fall,h+rise*.71,z+a*.96],[x+fall,end,z+a]],.135-.004*i)
  }
 }
 for(let side of [-1,1]){
  let X=x0-4.9,Z=center(X),y=g.floor(X,Z)
  tube([[X,y+.26,Z],[X-1,y+.5,Z+side*1.22],[X-3,y+.28,Z+side*1.02],[X-4.62,g.floor(X-4.62,Z)+.13,Z]],.19)
  tube([[X,y+.76,Z],[X-1,y+1,Z+side*.71],[X-4.1,g.floor(X-4,Z)+.27,Z]],.25)
 }
 for(let side of [-1,1]){
  let x=x0-5.5,z=center(x)+side*.64,y=g.floor(x,z)
  bones.push([x,y+.31,z,.94,.44,.47,.47*side,new T.Color(0xa28b70)])
  bones.push([x+.94,y+.45,z+side*.68,.8,.21,.53,.74*side,new T.Color(0xa88357)])
  for(let i=0;i<4;i++){
   let d=x0-3+i*.32
   tube([[d,g.floor(d,z),z],[d+.6,g.floor(d,z)+.25,z+side*1.76],[d+2+i*.2,g.floor(d+2,z+side*2.8),z+side*2.8]],.083)
  }
 }
 scatter(group,new T.SphereGeometry(1,16,12),mat,bones)
 let worms=[]
 for(let j=0;j<430;j++){
  let x=x0-6+R()*14,z=center(x)+(R()-.5)*3.6
  worms.push([x,g.floor(x,z),z,.024,.05+R()*.25,.024,0,new T.Color(R()<.52?0xeb4147:0xc88453),R()-.5])
 }
 scatter(group,new T.SphereGeometry(1,7,5),new T.MeshStandardMaterial({roughness:.73}),worms)
}
