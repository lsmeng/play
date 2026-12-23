// A glass bell / bowed hull score. Each line has a root, tempo,
// compass, melody in semitones (x = breath), and bass changes.
const charts=[
 [147,.72,'0 7 12 14 x 12 9 7','0 -5 -3 -5'],
 [110,1.12,'7 3 x 0 2 x 10 7 5 x','0 3 -5 -2'],
 [130,.64,'12 11 7 4 2 0 x 7 2 x','0 -3 -7 -5'],
 [123,.85,'3 7 15 14 10 7 2 x 0 2 3 x','0 -2 -4 -5'],
 [98,.93,'7 8 x 3 0 x 7 8 12 11 x','0 -5 1 -2'],
 [110,1.2,'0 x 5 2 7 x 2 5','0 -2 -3 -7'],
 [82,.63,'12 13 10 x 7 8 x 3 7 1 x','0 1 -2 0'],
 [123,.73,'0 3 5 10 x 12 7 5 x','0 3 5 -2'],
 [147,.56,'7 0 5 x 2 10 5 x 3 7 2 0','0 5 3 -2'],
 [87,.48,'0 7 x 1 7 0 x 10 8 x 1 0','0 -2 1 -4'],
 [93,.51,'0 x 6 7 x 6 2 x 12 x','0 1 3 1'],
 [130,.91,'0 2 5 7 10 12 x 15 14 10 x','0 -2 3 5'],
 [98,1.16,'7 3 x 0 2 x 10 7 5 3 2 0','0 3 5 -5'],
 [82,.62,'0 x x 3 x 1 0 x x 7','0 0 -4 -2'],
 [110,.8,'2 0 7 x 5 3 0 10 x 7','0 -5 3 1'],
 [98,.38,'0 3 7 8 7 3 10 7 3 0 3 1','0 1 3 -2'],
 [123,.69,'0 x 7 3 x 2 12 x 7 3 10 x','0 -2 3 -5'],
 [147,.86,'0 0 7 0 7 7 0 x 12 9 7 2','0 -5 -3 0']
].map(([r,d,m,b])=>[r,d,m.split(' ').map(Number),b.split(' ').map(Number)])
export function score(sound,g,now){
 if(sound.scene!==g.id){sound.scene=g.id;sound.beat=0;sound.at=now+.1}
 const [root,rate,tune,bass]=charts[g.id],d=rate*(g.front?.78:1)
 if(now+.33<sound.at)return
 const j=sound.beat++,i=j%tune.length,bar=Math.floor(j/tune.length),f=k=>root*2**(k/12)
 const delay=Math.max(0,sound.at-now)
 sound.at=now+delay+d
 if(i===0){
  const b=f(bass[bar%4])
  sound.note(b/2,b*.5,tune.length*d*1.4,.064,delay,'triangle')
  sound.note(b*1.5,b*1.498,tune.length*d,.037,delay,'sine',.5)
 }
 let m=tune[i]
 if(!Number.isFinite(m)||bar%5===4)return
 const hz=f(m+(bar%4===2?7:0)),pan=.64*Math.sin(j*.83)
 sound.note(hz,hz,4*d,.054,delay,'sine',pan)
 sound.note(hz*3.01,hz*3,d*1.27,.016,delay,'sine',pan)
 if(bar%4===3)sound.note(2*hz,2*hz,2.3*d,.018,delay+d*1.5,'sine',-pan)
}
