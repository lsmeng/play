export const districts=[
 ['栖霞坊','Rosy Steps','过灯见金时放手。摆向侧灯，抢下一段顺风。','Let go on gold. Steer into side lights for a tailwind.','天索断了。把这盏灯送去云顶。','The sky cord snapped. Carry this light to the summit.']
,['吹雪隘','Snowpass','逆风压速，俯冲穿风。白线标出风口。','Dive in headwinds. White streaks mark the gust.','第一盏灯只照亮了雪，路在风里。','One light in the snow. Follow the wind.']
 ,['灯海','Lantern tide','追上升降灯阵，每六盏过一次限时门。','Chase the rising lights. Beat each six-lamp clock.','夜船要开了，别让最后一盏灯沉下去。','Catch the last boat before its lights sink.']
 ,['百轮渠','Mill race','钩上转轮的灯。上升时金弧松手有额外推力。','Release on gold from a rising wheel for extra speed.','水停了三年。让这些轮子再转起来。','Turn the wheels of the silent canal.']
 ,['折桥渡','Broken span','见断板，过灯松索后按住俯冲踩板起跳。','Release, then hold dive to kick off a broken span.','桥上刻着师父的名字。断口还新。','A fresh break. Your teacher’s name on the planks.']
 ,['伏雷台','Storm court','电灯前有警示，距灯八米内务必断索。','At electric lights, detach before the last 8 m.','不是雷劈断了天索。有人怕云城坠落，割断了它。','Someone cut the cord to save the city.']
 ,['宵禁巷','Curfew','沿白灯箭头横摆过关，红灯一侧有巡夜人。','Follow the white arrow. Avoid the red patrol.','收起红灯。巡夜人守着断索的秘密。','Hide your light. The watch guards the secret.']
 ,['纸鸢港','Kite haven','纸鸢处放索，按住展衣搭乘，飞越长谷。','Release and hold glide at the kite to cross the gulf.','旧日飞鸢从云下带回千封求救信。','Kites bring a thousand pleas from below.']
 ,['悬寺','Hanging temple','塔尖前松索并俯冲，低于悬门再拉。','Release and dive under the inverted spires.','寺倒过来，才看清云下还有另一座城。','A city under ours, reflected in the temple.']
 ,['天枢','Axis of dawn','每六灯集齐指定金弧数过印。失足重集。','Hit the gold quota in each six-light seal. Falls reset it.','两座城共用一根索。把火种送到每个结。','Two cities share one cord. Relight the knots.']
]
export const letters=[
 '开门风 檐铃 虹巷 朱廊 双飞 燕回楼',
 '白幡 窄谷 横雪 回流 裂空 暴风眼','初更 点灯 抢渡 追萤 百盏 末班船','枯水 启闸 急流 双轮 逆转 龙骨渠',
 '探桥 碎板 连踏 绝壁 跳石 千尺断','引雷 熄火 短路 疾闪 雷池 风暴心','灯谜 遮目 西窗 听夜 夹巷 无声关',
 '试翼 落潮 远洋 编队 侧旋 鲲背','低檐 潜影 倒松 针眼 深井 颠倒塔','余火 双结 归潮 三印 定星 万家明',
]
export const names=['First gust,Chimes,Rainbow alley,Red gallery,Twins,Swallow house',
'White flag,Narrows,Snowfall,Eddy,Torn sky,The eye','Dusk,Kindle,The crossing,Fireflies,A hundred lights,Last boat','Drought,Sluice,Rapids,Twins,Reversal,Dragon spine',
'Test step,Splinters,Rebound,Cliffs,Stone hop,Long drop','Conductor,Lights out,Short circuit,Flash,Thunder pool,Storm heart','Riddle,Blindfold,West window,Listening,Alley,Silent watch',
'First wing,Low tide,Voyage,Formation,Side spin,Sky whale','Low eaves,Submerge,Inverted pine,Needle,Deep well,Inversion','Embers,Double knot,Return,Three seals,Polaris,Daybreak']
export const random=s=>()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)
const patterns=[
 [0,0,0,1,1,0,0,-1,-1,0,0,0],
 [0,1,2,2,1,0,-1,-2,-2,-1,0,0],
 [0,-1,0,1,2,1,2,1,0,-1,-1,0],
 [0,0,-2,-2,-1,-1,1,1,2,2,0,0],
 [0,-1,-2,-1,-2,-1,0,1,2,1,2,1],
 [0,0,1,2,2,0,-2,-2,-1,0,1,0],
 [0,1,0,1,0,-1,-2,-1,0,-1,0,0],
 [0,1,2,3,3,2,1,0,-1,-2,-1,0]
]
// A phrase pairs the next span with its change in elevation. Heights balance over a complete phrase.
const contours=[
 [[34,2],[32,3],[40,4],[58,-5],[52,-4],[43,0]],
 [[62,-7],[38,-3],[32,1],[31,3],[39,4],[53,2]],
 [[39,3],[46,4],[45,1],[69,-8],[35,-1],[33,1]],
 [[31,-2],[51,-4],[65,-6],[36,4],[32,4],[37,4]],
 [[55,-5],[30,0],[46,3],[31,3],[54,2],[62,-3]]
]
export function route(id,mode='story',seed=0){
 let z=Math.floor(id/6),j=id%6,hard=mode==='trial',rnd=random(7109+id*229+seed*709+(hard?404:0))
 let nodes=[],s=19,h=0,count=(z===0?[24,36,42,48,54,60][j]:z===1?36+6*j:z===2?48+6*j:72+j*6)+(hard?18:0)
 for(let i=0;i<count;i++){
  let leg=Math.floor(i/12),m=i%12,l=(leg*3+j+z*2+(hard?1:0)+seed)%8
  let scale=id===0?4:(5+z*.14+(hard?1:0)),x=patterns[l][m]*scale*(leg%2?-1:1)
  if(i&&id>0)h+=Math.sin((leg+1)*2.3+z)*1.55+Math.sin(i*.7)*1.4
  const n={i,s,h,x,y:h+15+Math.sin(i*1.2)*(id?2:0),roof:i%(hard?6:3)==0,side:m%3===1&&i>2?(rnd()<.5?-1:1):0,
    gate:i%6===5&&id>0,width:hard?7.9:id<4?11:8.5}
  if(z===0&&j>=2&&m===8){n.leap=true;n.y+=3}
  if(z===0&&j===5&&m>=9)n.gate=true
  let q=i%6,phase=leg%4,dense=hard||j===5||i>count-13
  let beat=(i+leg+j)%3
  n.stage=z
  if(z===1){
   if((q===2||q===4||dense&&q===1)&&i>1)n.wind=(phase%2?1:-1)*(j+leg%3+2)
   if(j>=2&&q===3)n.gate=true
  }
  // A sheltered edge changes with the pass. Other gusts merely slow the courier.
  if(z===1&&j>0&&n.wind&&q===(phase%2===0?2:4)&&(dense||leg%2===1||j>2))n.snow=Math.sign(n.wind)
  if(z===2){n.lift=(phase+1)*1.3+1;n.race=q===5}
  if(z===3&&beat!==2){n.wheel=(leg%2?1:-1)*(j*.12+.85);n.side=0}
  if(z===4&&i<count-1&&(q===(phase%2?1:3)||dense&&q===4)){n.span=true;n.side=0;n.gate=false}
  if(z===5&&(beat===1||dense&&q===4)){n.zap=true;n.side=0}
  if(z===6&&(q%3===1||dense&&q===2)){n.watch=rnd()<.5?-1:1;n.side=0;n.x*=.55;n.gate=false}
  if(z===7&&i<count-1&&(q===(leg%2?1:3)||dense&&q===4)){n.kite=true;n.side=0}
  if(z===8&&(beat===2||dense&&q===3)){n.ceiling=hard?2:4-j*.35;n.side=0;n.gate=false}
  if(z===9){
   n.quota=hard&&j<4?4:j<2?2:3;n.seal=q===5
   if(j>0&&q===2)n.zap=true
   if(j>=2&&q===4)n.wheel=1.3
   if(j>=3&&q===0)n.lift=4
   if(j>=4&&q===1)n.ceiling=3
   if(j===5&&q===3)n.kite=true
  }
  if(z>1&&j===3&&q===3&&z!==4&&z!==7&&!n.watch)n.wind=5
  if(z>2&&j===4&&q===0)n.lift=3
  if(mode==='trial'&&q===5&&!n.watch)n.gate=true
  if((n.quota||z===2)&&q!==0)n.roof=false
  if(n.gate||n.span||n.kite||n.zap||n.ceiling||n.wheel)n.side=0
  if(i&&nodes[i-1].kite)n.roof=true
  if(mode==='score'&&q===0&&i>0&&!(n.gate||n.watch||n.span||n.kite||n.zap||n.ceiling||n.wheel))n.side=(i/6)%2?1:-1
  if(z===1&&q===5&&nodes[i-1].side)nodes[i-1].side=Math.sign(n.x-nodes[i-1].x)||nodes[i-1].side
  if(n.watch)n.white=n.x+n.watch*5
  // A red cord obstructs the straight line. Bank a burst or arc toward the open half.
  if(id>=2&&n.gate&&q===5&&!n.seal&&!n.race&&!n.watch&&!n.zap&&!n.ceiling&&!n.span&&!n.kite&&!n.wheel&&(j===2||j===5||hard||leg%3===2)){
   n.lock=(leg+j+Math.floor(i/6))%2?1:-1
  }
  // First practise carrying speed. Later gates require a side light, a rising mill or a burst.
  if((z===0||z===3)&&j>=3&&m===5&&leg%2===0){
   n.gale=j===3?27:leg===0&&j===4?31:36
   n.lock=0
   if(nodes[i-1].side&&n.gale>35)nodes[i-1].side=Math.sign(n.x-nodes[i-1].x)||nodes[i-1].side
  }
  let gap=n.kite?126+phase*9:n.span?79:n.leap?65:id===0?42:38+Math.round(rnd()*11)+(m===5?6:0)
  if(id||i>=6){
   const phrase=contours[(z*2+j+leg*3+Math.floor(m/6)+seed+(hard?2:0))%5]
   let [span,grade]=phrase[q]
   if(!n.kite&&!n.span&&!n.leap){
    // The terraces favour floating arcs, the pass short double pulls.
    // Lantern boats alternate a long crossing with two close lamps.
    gap=z===0?(id<2?span:Math.min(70,span+9)):
        z===1?(q===4?39:[31,29,38,30,34,49][(q+leg)%6]):
        z===2?[66,34,65,33,61,67][(q+phase)%6]:Math.round((span+gap)*.5)
    n.grade=grade*(z<=2?1:.6)
   }
  }
  if(z===0&&j>=3&&m===0&&leg%3===1||z===1&&m===(j<3?6:0)&&(j>=2||leg%2===0)){
   // Hang the wind course between a safe roof and the next lamp.
   const count=z===0?1+(j===5):j<2?1:j===2?2:j===5?4:3
   // First teach a dive and recovery on one side. Then weave across the ravine.
   n.chute=z===1&&j>=3
   n.drift=Array.from({length:count},(_,a)=>{
    const sign=(leg+seed+j+(j===3?0:a))%2?1:-1
    const low=n.chute&&(j===3?a===1:(a+leg)%2===1)
    return {s:s+53+54*a,x:x+sign*(j<2?6:8),sign,low,y:h+4-3*a-(low?9:0)}
   })
   gap=54*count+57
   n.grade=-3*count
  }
  nodes.push(n)
  s+=gap;h+=n.grade||0
 }
 if(z===2){
  for(let a=0;a<nodes.length;a+=6){
   let group=nodes.slice(a,a+6),distance=group[5].s+11-(a?nodes[a-1].s+11:0)
   let sprint=j>=1&&(a===6||j===5||a>0&&(a/6+j)%Math.max(2,5-j)===1)
   let limit=Math.ceil(10*(distance/(28+j*.8+(hard?.45:0))+(sprint?-.65:1.05)))/10
   for(let n of group){
    n.clock=limit;n.sprint=sprint
    if(n.side&&sprint)n.side=Math.sign(nodes[n.i-1].x-n.x)||n.side
   }
  }
 }
 return {id,z,j,mode,seed,hard,nodes,end:nodes.at(-1).s+22}
}
