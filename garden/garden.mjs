// A cell holds one underlying terrain and one occupant. Paths are derived, never saved.
export const N=13,K=(x,z)=>x+z*N,X=i=>i%N,Z=i=>Math.floor(i/N),cells=Array.from({length:N*N},(_,i)=>i),dist=(a,b)=>Math.abs(X(a)-X(b))+Math.abs(Z(a)-Z(b)),dirs=[1,N,-1,-N],near=i=>dirs.map(d=>i+d).filter(j=>j>=0&&j<N*N&&dist(i,j)==1)
export const text=(s,en=false)=>s.split('|')[+en]??s.split('|')[0]
export const pens=['水|Water','亭|Hall','墙|Wall','石|Rock','树|Tree','径|Path','灯|Lamp','抹|Clear','放|Send']
export const sites=[
 ['烟波里|Ripple Quay','循金环引水，放鲤穿过桥下|Join rings by water and send koi under a bridge','让同一尾鲤穿两座分开的桥|Pass under two separate bridges','两亭自连成廊，水上变桥。用「放」试游。|Link halls across water. Use Send to test the route.',[K(1,6),K(11,6)]],
 ['枕泉岭|Spring Ridge','引高泉下山，依次穿过三环|Run water downhill through three rings','让泉水经过三处相邻石岸|Brush rocks at three points on the run','水笔开槽，只下不回。最短水路先走，可填平捷径。|Draw channels. The spring takes the shortest downhill route. Block shortcuts.',[K(3,1),K(10,11),K(9,5)]],
 ['琉璃渡|Ice Crossing','向东滑，借石右折至金环|Slide east and turn right at rocks to gold','一滑收齐两枚冰花再到金环|Collect both ice blooms in one run','遇石右转，遇树左转，出冰即停。在转弯处前一格放障碍。|Rocks turn right, trees left. Stop off ice. Place obstacles one step beyond corners.',[K(2,2),K(3,10),K(9,2),K(9,9)]],
 ['潮生屿|Tide Hollow','围住白环，放潮后留下内湖|Enclose the white ring before high tide','留出九格内湖，湖里有亭|Save a lagoon of at least nine cells with a hall','抹笔筑陆。放潮从四边漫入，白环留水，金环要通海。|Clear raises land. The tide floods inward from all edges. White needs sheltered water, gold needs open sea.',[K(6,6),K(10,6)]],
 ['瓦上天|Rain Loft','雨中用两亭接满金缸|Fill the cistern from two halls in rain','换风后仍有两亭接到雨|Keep two feeds after shifting the wind','亭沿风向直送到缸。墙向右折水，石截断。点风向转风。|Each hall feeds straight downwind. Walls turn runoff right, rocks block it. Tap wind to rotate.',[K(6,6)]],
 ['巷尽头|Borrowed View','白环立窗，金环植树，穿窗拍下|Frame the gold tree through a white-ring window','入夜，窗和树之间点灯再拍|Repeat at night with a lamp between','白环横墙，金环栽树。点取景站上巷口，用步行相机拍。|Wall on white, tree on gold. View takes you to the lane. Photograph on foot.',[K(6,7),K(6,3)]],
 ['听篁坞|Wind Score','让四列竹管唱出前三音|Match the first three notes','四音齐奏，再引风过花树|Play all four with a flowering tree','环列自下向上数连续石阶为音，空列一音。点试听听谱。|Stack a line of rocks north from each ring. Empty sounds one. Listen to hear the target.',[K(2,9),K(5,9),K(8,9),K(11,9)]],
 ['藕花深|Lotus Sound','撑舟采两朵莲，再靠金埠|Row to two lotus blooms then dock at gold','三莲齐集，穿桥回埠|All three and a bridge before docking','放舟后用方向键或桨划水。树石挡船，靠岸可重新开渠。|Send, then steer with arrows or paddles. Rocks and trees block boats. Land to reshape channels.',[K(2,9),K(10,3),K(3,4),K(7,8),K(9,6)]],
 ['玲珑岫|Hidden Passage','两亭间的廊穿过两洞|Thread a gallery through two caves','石洞间再插一个转角|Bend the gallery between the caves','叠石三次凿洞。廊绕过矮石与树，自动找近路。|Stack a rock three times. A gallery routes around trees and low stones.',[K(2,3),K(10,9)]],
 ['照归市|Lantern Fair','夜里串灯，从白环照到金环|Relay the light between rings at night','灯火拐三弯，不借多余的灯|Turn three corners using every lamp','灯沿直线传三格，墙与石遮光。两环也要挂灯，走最少跳。|Light reaches three cells straight. Walls and rocks block it. Light both rings. Fewest hops first.',[K(1,10),K(11,2)]],
 ['静砂庭|Sand Letters','两环立石，耙出三处波峰|Place rocks at rings. Overlap three crests','恰好五峰，峰上无水|Exactly five dry peaks','石阶决定波纹圈数，砂上两道波叠在一起就是峰。抹去多余的石。|Stack height sets ripple count. Two crests meeting make a peak. Clear unwanted rocks.',[K(3,6),K(9,6)]],
 ['归梦宅|Homecoming','移来旧园一景，借其中的亭接廊|Bring back a hall and link it to a new one','旧亭出发，穿洞过桥再抵新亭|From the old hall pass cave and bridge','点移景，取前十一园某座亭周围三格见方。旧亭须与新亭直接相连。|Graft a 3×3 patch around a hall from an earlier garden. Link old and new directly.',[K(3,6),K(10,6)]]
]
export function blank(id,seed=0){
 let a=cells.map(()=>({w:0,t:'',v:0})),g={id,seed,a,season:0,time:1,weather:0,done:[false,false],album:[],moves:0}
 let set=(x,z,t,v=0)=>{let c=a[K(x,z)];if(t=='w')c.w=1;else Object.assign(c,{t,v})}
 if(id===0){
 for(let i of cells)if(((X(i)-3)/2.85)**2+((Z(i)-6)/2.4)**2<1||((X(i)-10)/2.2)**2+((Z(i)-6)/2.9)**2<1)a[i].w=1
 for(let x=2;x<=9;x++)set(x,1,'b')
 for(let z=2;z<=4;z++)set(2,z,'b')
 set(4,3,'h');set(10,3,'r',2);set(1,9,'r',1);set(7,3,'t',1);set(3,9,'t',2);set(11,2,'t');set(9,10,'t',1);set(1,3,'t',2);set(5,10,'l')
 }
 if(id>0){
 let mark=sites[id][4],row=(x,z,l,t,v=0)=>{for(let j=x;j<x+l;j++)set(j,z,t,v)}
 let col=(x,z,l,t,v=0)=>{for(let j=z;j<z+l;j++)set(x,j,t,v)}
 g.season=[0,2,3,1,1,0,1,1,2,2,0,0][id];g.time=[1,0,1,1,1,0,1,0,1,2,1,0][id]
 for(let k=0;k<13;k++)if(!mark.includes(K(k,0)))set(k,0,k%3?'t':'r',(id+k)%3)
 if(id==1){col(3,1,3,'w');row(7,5,4,'w');col(10,9,3,'w');set(1,2,'h');set(8,8,'h');for(let z of [3,6,9])row(0,z,3,'r',1);set(11,4,'t',1)}
 if(id==2){g.weather=2;for(let i of cells)if(X(i)>0&&X(i)<12&&Z(i)>0&&Z(i)<12)a[i].w=1;set(5,5,'h');set(1,8,'t');set(6,8,'r',1);set(11,6,'t',1)}
 if(id==3){for(let i of cells)if(Math.hypot(X(i)-6,Z(i)-6)>4.8||Math.abs(X(i)-6)<3||Math.hypot(X(i)-6,Z(i)-6)<3.4)a[i]={t:'',v:0,w:1};set(10,6,'w');set(2,5,'t',2);set(9,8,'t',3);set(2,7,'h')}
 if(id==4){row(1,1,10,'b');row(1,11,10,'b');col(1,3,7,'b');set(6,6,'w');set(2,6,'h');set(10,9,'t',3);g.wind=0;g.feeds=[]}
 if(id==5){for(let x of [3,9])col(x,1,12,'b');row(4,2,5,'b');row(4,7,2,'b');row(7,7,2,'b');row(5,4,3,'w');set(1,5,'h');set(10,9,'t',1);set(7,10,'l')}
 if(id==6){for(let x of [1,4,7,10]){col(x,1,8,'t');set(x,10,'l')}g.score=seed?[1,2,3,4].map(j=>1+Math.floor(seed/j)%5):[3,5,2,4]}
 if(id==7){for(let i of cells)if(X(i)>0&&X(i)<12&&Z(i)>0&&Z(i)<12&&!(X(i)==5&&Z(i)<10||X(i)==8&&Z(i)>3))a[i].w=1
 set(5,4,'t',2);set(8,8,'h');set(0,6,'h');set(9,2,'t',1);set(11,8,'t',3)}
 if(id==8){for(let x of [4,8])col(x,1,11,'r',1);set(2,3,'h');set(10,9,'h');col(6,2,9,'w');set(1,5,'t');set(11,4,'t',1)}
 if(id==9){for(let x of [3,6,9]){col(x,x==6?6:1,6,'b');set(x,x==6?4:9,'h')}row(2,12,10,'l');set(1,10,'l');set(11,2,'l')}
 if(id==10){row(0,0,13,'t');row(0,1,13,'b');row(0,11,13,'b');set(1,5,'t');set(10,9,'h');set(11,2,'t',1)}
 if(id==11){col(7,2,9,'w');row(2,2,8,'b');row(2,10,9,'b');set(10,6,'h',2);set(11,8,'t',1);set(5,4,'r',1);set(5,8,'t',3)}
 }
 if(seed){for(let j=0;j<9;j++){let i=(seed*(j+13)+17*j*j)%169;if(!sites[id][4].includes(i)&&!a[i].t&&!a[i].w)set(X(i),Z(i),j%2?'r':'t',(seed+j)%3)}}
 return g
}
export function ink(g,i,p,v=0){
 let c=g.a[i];if(!c||p<0||p>=8)return false
 let old=JSON.stringify(c),t='whbrtpl-'[p]
 if(t=='-')Object.assign(c,{t:'',v:0,w:0})
 else if(t=='w')Object.assign(c,{t:['p','h','l'].includes(c.t)?c.t:'',w:1})
 else {if(t=='r'&&c.t=='r')v=(c.v+1)%4
 Object.assign(c,{t,v});if(['b','t'].includes(t))c.w=0}
 if(old===JSON.stringify(c))return false
 delete c.old;g.moves++;return true
}
export function route(start,end,cost){
 let q=[start],d={[start]:0},pre={}
 while(q.length){
 q.sort((a,b)=>d[b]-d[a]);let i=q.pop()
 if(i==end){let r=[i];while(i!=start)r.unshift(i=pre[i]);return r}
 for(let j of near(i)){let n=d[i]+cost(j,i)
 if(n<(d[j]??Infinity)){pre[j]=i;d[j]=n;if(!q.includes(j))q.push(j)}}
 }
 return []
}
export const height=(g,i)=>g.id==1?3-Math.floor(Math.min(11,Z(i))/3):0
export function layout(g){
 let {a}=g,of=t=>cells.filter(i=>a[i].t==t),halls=of('h'),links=cells.map(()=>[]),road=new Set(of('p')),chains=[]
 const connect=(i,j)=>{if(!links[i].includes(j)){links[i].push(j);links[j].push(i)}}
 // Each new hall joins its nearest reachable predecessor
 let taken=halls.slice(0,1)
 while(taken.length<halls.length){
 let pairs=halls.filter(i=>!taken.includes(i)).flatMap(i=>taken.map(j=>[i,j])).sort(([i,j],[k,l])=>dist(i,j)-dist(k,l)),size=taken.length
 for(let [i,j] of pairs){
 let path=route(i,j,(k,l)=>{let c=a[k];return c.t=='b'||c.t=='t'||c.t=='r'&&c.v<2?Infinity:road.has(k)?.82:c.w?1.08:1})
 if(!path.length)continue
 for(let k=1;k<path.length;k++){road.add(path[k-1]);road.add(path[k]);connect(path[k-1],path[k])}
 chains.push(path);taken.push(i);break
 }
 if(size==taken.length)taken.push(pairs[0][0])
 }
 for(let i of of('p'))for(let j of near(i))if(road.has(j)||a[j].t=='h')connect(i,j)
 let bridges=[...road].filter(i=>a[i].w&&a[i].t!='h'),walls=of('b'),windows=walls.filter(i=>{let s=near(i).filter(j=>walls.includes(j));return s.length!=2||s[0]+s[1]!=2*i||i%3==0||g.id==5&&i==K(6,7)})
 return {halls,chains,road,links,bridges,walls,windows,of}
}
export function send(g,L=layout(g)){
 let {id,a}=g,[s,e]=sites[id][4],path=[],one=false,two=false
 if(id===0){
 path=route(s,e,i=>a[i].w&&a[i].t!='r'?1:Infinity)
 if(!a[s].w||a[s].t=='r')path=[]
 let bridges=path.filter((i,k)=>L.bridges.includes(i)&&!L.bridges.includes(path[k-1])).length
 one=bridges>=1&&L.chains.some(c=>c.some(i=>path.includes(i)&&L.bridges.includes(i)))
 two=one&&bridges>=2
 }
  if(id==1){
 let mid=sites[id][4][2],flow=(u,v)=>route(u,v,(i,j)=>a[i].w&&height(g,i)<=height(g,j)?1:Infinity)
 path=flow(s,e);if(!a[s].w)path=[]
 one=path.includes(mid);two=one&&path.filter(i=>near(i).some(j=>a[j].t=='r')).length>=3
 }
 if(id==2){
 let i=s,d=0,seen=new Set()
 while(i!=e&&a[i].w&&!seen.has(i*4+d)){seen.add(i*4+d);path.push(i)
 let j=i+dirs[d],t=a[j]?.t
 if(t=='r'||t=='t'){d=(d+(t=='r'?1:3))%4;continue}
 if(!near(i).includes(j)||!a[j].w)break
 i=j
 }
 if(i==e&&a[e].w){path.push(e);one=true;two=sites[id][4].slice(2).every(j=>path.includes(j))}
 }
 if(id==3){
 let flood=starts=>{let S=new Set(starts.filter(i=>a[i].w));for(let i of S)for(let j of near(i))if(a[j].w)S.add(j);return S}
 let sea=flood(cells.filter(i=>near(i).length<4)),lake=flood([s])
 path=[...sea];one=lake.size>0&&!sea.has(s)&&sea.has(e);two=one&&lake.size>=9&&[...lake].some(i=>a[i].t=='h')
 }
 if(id==4){
 let feeds=0
 for(let i of L.halls){
 let d=g.wind,j=i,r=[i]
 while(near(j).includes(j+dirs[d])&&r.length<60){
 j+=dirs[d];r.push(j)
 if(j==s){feeds++;path.push(...r);break}
 if(a[j].t=='r')break
 if(a[j].t=='b')d=(d+1)%4
 }
 }
 one=feeds>=2&&g.weather==1&&!!a[s].w
 two=one&&g.feeds.some(d=>d!=g.wind)
 }
 if(id==5){
 let c=g.shot
 one=!!(L.windows.includes(s)&&a[e].t=='t'&&c?.walk&&Math.abs(c.x)<.64&&c.z>zpLane&&Math.cos(c.yaw)>.98&&Math.abs(c.pitch)<.23&&!cells.some(i=>X(i)==6&&Z(i)>3&&Z(i)!=7&&['r','b','h','t'].includes(a[i].t)))
 two=one&&g.time==2&&[4,5,6].some(z=>a[K(6,z)].t=='l')
 }
 if(id==6){
 let notes=melody(g);path=sites[id][4]
 one=notes.slice(0,3).every((n,i)=>n==g.score[i])
 two=one&&notes[3]==g.score[3]&&L.of('t').some(i=>a[i].v==1&&Z(i)==9)
 }
 if(id==7){
 let b=g.boat
 path=b?.trail||[]
 one=!!(b&&b.i==e&&b.lotus.length>=2)
 two=one&&b.lotus.length==3&&path.some(i=>L.bridges.includes(i))
 }
 if(id==8||id==11){
 path=L.chains.find(c=>c.includes(s)&&c.includes(e))||[]
 let caves=path.filter(i=>a[i].t=='r'&&a[i].v>=2)
 if(id==8){one=caves.length>=2;let u=path.indexOf(caves[0]),v=path.lastIndexOf(caves.at(-1))
 two=one&&v-u>dist(caves[0],caves.at(-1))||one&&path.some((i,k)=>k>u&&k<v&&2*i!=path[k-1]+path[k+1])}
 else{one=!!(path.length&&a[s].old&&!a[e].old);if(path[0]!=s)path.reverse()
 two=one&&caves.some(i=>path.slice(path.indexOf(i)+1).some(j=>L.bridges.includes(j)))}
 }
 if(id==9){
 let q=[[s]],seen=new Set([s])
 while(q.length&&a[s].t=='l'){
 let r=q.shift(),i=r.at(-1)
 if(i==e){path=r;break}
 for(let d of dirs)for(let k=1;k<=3;k++){let j=i+k*d
 if(!a[j]||dist(i,j)!=k||['r','b'].includes(a[j].t))break
 if(a[j].t=='l'&&!seen.has(j)){seen.add(j);q.push([...r,j])}}
 }
 one=!!path.length&&g.time==2
 two=one&&path.length==L.of('l').length&&path.filter((i,k)=>k>0&&k<path.length-1&&Math.sign(path[k+1]-i)*Math.min(2,Math.abs(path[k+1]-i))!=Math.sign(i-path[k-1])*Math.min(2,Math.abs(i-path[k-1]))).length>=3
 }
 if(id==10){
 let rocks=L.of('r');path=cells.filter(i=>rocks.filter(j=>Math.abs(Math.hypot(X(i)-X(j),Z(i)-Z(j))-(a[j].v+2))<.31).length>=2)
 one=a[s].t=='r'&&a[e].t=='r'&&path.length>=3
 two=one&&path.length==5&&path.every(i=>!a[i].w)
 }
 return {path,one,two}
}
const zpLane=4
export const melody=g=>sites[6][4].map(i=>{let n=1;while(g.a[i]?.t=='r'){n++;i-=13}return n})
export function graft(g,from){
 let i=from.a.findIndex(c=>c.t=='h')
 if(i<0)return false
 for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++){
 let j=i+x+13*z
 if(from.a[j]&&Math.abs(X(j)-X(i))<=1)g.a[K(3+x,6+z)]={...from.a[j],old:true}
 }
 return true
}
export function paddle(g,d){
 let b=g.boat
 if(!b)return false
 let j=b.i+dirs[d]
 if(!near(b.i).includes(j)||!g.a[j].w||['r','t'].includes(g.a[j].t))return false
 b.i=j;b.trail.push(j);if(sites[7][4].slice(2).includes(j)&&!b.lotus.includes(j))b.lotus.push(j)
 return true
}
