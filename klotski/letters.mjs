// One optional promise per night. Never changes the ordinary victory or hint.
// Derive from the actual moves, so a rewind or loaded save needs no second history.
export const posts=[2,9,14,19,24,29,34,39,44,49]
export const letters=[
 [['出关时丁兵守信格','Finish with Guard IV on mail'],['娘，点兵时我站在末一个。船烧起来，大伙都往前跑，将军偏回头叫了声丁。','Ma, I was last at muster. When the ships caught fire, everyone ran ahead. The general turned and called my name.']],
 [['船曾停靠信格','Land on mail before leaving'],['在西岸捞起一只鞋，是爹缝的。别担心，另一只和两只脚都在。','I fished a shoe out by the west bank. One that Pa stitched. I still have the other shoe and both feet.']],
 [['第二波不移到最左列','Wave 2 · No move to far left'],['最左边的弩位空了一阵。我去扶了个老头，他弓都拉不开，还要替我背包。','I left the bow on the far left to lend an old man my arm. He could hardly pull a string and still wanted to carry my pack.']],
 [['最后救信格的兵','Rescue the marked man last'],['石滩上又剩我一个。这回不怕了。隔着水，认得出折回来那盏灯。','Last again on the rocks. This time I knew the lantern coming back for me.']],
 [['先取信格的印','Take marked seal first'],['捡到一枚竹印。刻的那个家字，屋顶缺了一角，倒跟咱家一样。','I found a seal that reads “home”. Its roof is missing a corner, just like ours.']],
 [['18步内，不连转同一榫','18 moves · No repeat in a row'],['木桥晃得很，没人敢在一块板上多站一刻。我想起小时候你教我走田埂。','The planks shook. No one dared stand still. I thought of you teaching me to balance on the rice banks.']],
 [['先收信格的粮','Take marked sack first'],['南岸那袋豆子冻硬了。我揣了一把，打算回去种在墙根。','The beans on the south bank were frozen. I saved a handful to plant by our wall.']],
 [['不踩两处信格','Never step on either mark'],['有人在寨里睡着了。我们绕过那两盏灯，没叫醒他们。','Someone was asleep in camp. We walked around the two lamps without waking them.']],
 [['信车填右侧信坑','Marked cart to marked pit'],['车轮陷进右边的泥里。信没湿，爹缝的鞋里却能养鱼了。','The cart sank on the right. The letters stayed dry. I could keep fish in my shoes.']],
 [['关羽不踩信格','Keep Guan off the mark'],['绿袍人让开了路。我走过时，他低声说，带封信回家吧。','The man in green stepped aside. As I passed, he whispered, “Take a letter home.”']]
]
export const reply=['丁儿，十封信都到了。墙根的土，娘替你翻好了。屋顶那一角，等你回来一起补。','All ten letters arrived. I turned the soil by the wall. We’ll mend that corner of the roof together when you get home. — Ma']
export const marks=[[9],[16],[16],[12],[4],[],[18],[1,5],[15],[9]]
export function paper(game){
 const i=posts.indexOf(game.story)
 if(i<0)return null
 const {s,history:h,l}=game
 let lost=false,met=false,tiles=marks[i]
 if(i===0)met=game.p[9]===9
 if(i===5)lost=h.length>18||h.some((k,j)=>h[j-1]===k)
 if(i===7)lost=h.some(k=>tiles.includes(k))
 if(i===8){met=s.boxes[0]===15;tiles=met?[15]:[s.boxes[0],15]}
 if([1,2,3,4,6,9].includes(i)){
  let prev=l.start
  for(let k of h){
   const v=l.play(prev,k)
   if(i===1&&v.p===16)met=true
   if(i===2&&prev.wave===2&&k===16)lost=true
   if(i===3&&v.men.length&&!v.men.includes(12))lost=true
   if(i===4&&prev.keys.length===4&&v.keys.length===3){met=k===4;lost=!met}
   if(i===6&&prev.grain.length===5&&v.grain.length===4){met=k===18;lost=!met}
   if(i===9&&v.g===9)lost=true
   prev=v
  }
 }
 const ok=!lost&&(![0,1,8].includes(i)||met)
 const sent=ok&&game.result==='win'
 return {i,tiles,lost,met,sent}
}

// Oil is settled once, at the crossing. The stage-entry ledger stays immutable
// so rewinding, replaying and restoring cannot charge twice or farm deliveries.
export const grants=[4,4,4,6,5,2,7,6,8,16]
export function depart(id){
 return id>=0&&id<50&&id%5===0?{id,oil:8,lit:0}:null
}
export function settle(entry,g,letter=paper(g)){
 if(!entry||entry.id!==g.story)return null
 const extra=Math.max(0,g.count-g.n)
 const gift=letter?.sent?grants[letter.i]:0
 const oil=entry.oil-extra+gift
 return {oil,extra,gift,lit:entry.lit,canLight:g.result==='win'&&g.story<50&&oil>=2}
}
export function cross(entry,g,light=false){
 const bill=settle(entry,g)
 if(!bill||g.result!=='win'||g.story>=50||bill.oil<0||light&&!bill.canLight)return null
 const id=g.story%5===4?50+Math.floor(g.story/5):g.story+1
 return {id,oil:bill.oil-(light?2:0),lit:entry.lit+Number(light)}
}
