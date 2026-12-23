// Route, keeper, local combat law, dispatch and outcome.
export const books=[
[['关山行','The broken seal'],[0,1,2],['吕布','Lu Bu'],['换色得势，六势出绝技','Switch colors to build six tide'],['一骑送来半枚兵符。三关之外，尚有百姓困在战火中。','A broken seal. Beyond three passes, the villages burn.'],['符背刻着渡河的水位。真正的军令还在对岸。','A tide mark on the seal points across the river.']],
[['白浪渡','Whitewater'],[0,3,1,0],['甘宁','Gan Ning'],['涨潮 · 双数合上下收势互换，四步，敌伤 +4','Even turns reverse high/low finishes, +1 step, foe hit +4'],['渡船被扣。看水轮转到高处，借浪冲开横江索。','The ferries are chained. Cut the ropes at high tide.'],['船上只有一封封空信。粮车已被引入北谷。','Empty letters. The grain has gone north.']],
[['雁门栈','The palisade'],[1,0,3,2],['张郃','Zhang He'],['拒马 · 敌每合有 4 甲，赤伤 +2','Pikes · 4 enemy guard each turn, red hits +2'],['车辙在栈道前消失。破开木寨，寻回军粮。','Tracks stop at a stockade. Recover the grain.'],['粮车空了。守军把粮分给了雪中的流民。','Empty carts. The guards fed the refugees.']],
[['铜鼓营','Drum corps'],[3,2,0,1],['太史慈','Taishi Ci'],['擂鼓 · 每三合敌多伤 8，首招得 2 势','Drums · foe +8 hit every third turn, first form +2 tide'],['鼓声一响，营门就要落锁。赶在第三声以前。','The camp shuts at the third beat. Move fast.'],['俘虏交出一张画有七座石塔的行军图。','A prisoner marks seven pagodas on a map.']],
[['七塔岭','Seven shrines'],[2,0,1,2],['于禁','Yu Jin'],['回响 · 玄牌叠 1 痕，敌起手 9 甲','Echo · steel adds 1 scar, foe opens with 9 guard'],['石塔下供着故人的佩刀。刀柄里藏着第二枚符。','A blade beneath the tower hides a second seal.'],['两枚符竟然合不上。有人在伪造军令。','The seals do not fit. The orders are forged.']],
[['赤壁舟','Red sails'],[0,1,2,3],['周瑜','Zhou Yu'],['连船 · 同色连出多伤 4，敌每合多伤 1','Chains · repeat color for +4 hit, foe +1 hit'],['假令要水师封江。连船将起火，先救掌舵人。','False orders lock the fleet. Save the pilot.'],['舵手认出用印之人，正是关中来使。','The pilot knows the forger from the west.']],
[['悬铃寺','Bells in fog'],[0,3,2,0],['徐盛','Xu Sheng'],['清音 · 每合首张碧牌抽 1，敌双数合得 6 甲','Chime · first jade draws 1, enemy gains 6 guard on even turns'],['追到山寺，林中铜铃齐响。有人提前报了信。','Temple bells ring before you arrive. A warning.'],['僧人救下的信使说，王印就埋在旧城。','A rescued courier points to the ruined city.']],
[['故都墟','Fallen capital'],[1,2,3,1],['曹仁','Cao Ren'],['背城 · 气血不足一半每招多伤 4，敌第三合起多伤 3','Siege · below half HP +4 hit, foe +3 from turn 3'],['废墟里有两行新足迹，一行去王陵，一行去校场。','Tracks fork at the ruins. Tomb or training yard?'],['王印已碎。铸印的铁匠被带往西北。','The royal seal is shattered. They took the smith west.']],
[['大漠烽','Signal fire'],[3,1,0,3],['马超','Ma Chao'],['流沙 · 首合两步，之后每合四步','Dunes · two steps on turn one, then four'],['铁匠点起狼烟求救。逆风处，先稳住阵脚。','The smith lights a beacon. Brace against the wind.'],['匠人认出假符出自北地的冷铁。','The smith recognizes iron from the north.']],
[['寒炉谷','Frozen forge'],[2,1,0,2],['夏侯惇','Xiahou Dun'],['铸锋 · 每张淬炼牌得 3 甲，敌起手多 24 血','Forge · tempered forms +3 guard, foe +24 HP'],['打开封冻的铸坊。炉灰里有一卷没有烧尽的名册。','Search the kiln for a ledger hidden in the ash.'],['名册上的人全是替身。送信人才是主使。','Every name is false. The courier gave the orders.']],
[['千灯市','Thousand lights'],[1,2,3,0],['陆逊','Lu Xun'],['灯阵 · 零步牌多得 2 势，敌重劈多伤 5','Lanterns · free forms +2 tide, crush +5 hit'],['夜市有千盏灯。找到那一盏没有影子的。','A thousand lights. Find the one with no shadow.'],['暗灯下是最后的密令，要焚尽十二城。','A secret order commands twelve cities to burn.']],
[['归雁台','The last order'],[2,3,0,1],['司马懿','Sima Yi'],['变阵 · 单数合赤伤 +4，双数合玄甲 +5，敌多伤 3','Shift · odd red +4 hit, even steel +5 guard, foe +3 hit'],['守军只认兵符。带着碎印冲上高台，截断最后一道烽烟。','Break the beacon chain before the armies march.'],['假令付之一炬。晨光越过十二城，古道上只余归家的车马。','False orders turn to ash. At dawn, twelve cities open their gates.']]
]
export const places=[['青篁渡','Bamboo Ford'],['剑门关','Sword Gate'],['雪落燕山','Snow at Yan'],['狼烟台','Beacon Keep']]
export const length=s=>s.edition===3?3:books[s.book||0][1].length
export const terrain=s=>!s?1:!s.book&&s.chapter>=2&&s.row>=4?3:books[s.book||0][1][Math.min(s.chapter,length(s)-1)]
export const final=s=>s.chapter===length(s)-1
export const keeper=s=>s.book&&final(s)?14+s.book:s.book?(s.chapter===0?(s.edition===3?[18,9,24,4,16,14,17,21,15,18,19][s.book-1]:[4,9,14][(s.book-1)%3]):15+(s.book-1+s.chapter*4)%11):Math.min(2,s.chapter)*5+4

// Each stamp replaces two common starting forms. No stat bonuses outside the deck.
export const seals=[
 ['山风','Gale',38,54],['逐浪','Surge',86,94],['破垒','Breach',37,63],
 ['催阵','Beat',74,78],['霜印','Rime',69,71],['赤潮','Flood',97,108],
 ['回音','Echo',82,68],['守城','Bastion',29,30],['烽传','Signal',75,110],
 ['冷钢','Steel',148,144],['照夜','Lantern',74,55],['雁阵','Flight',137,138]
]
export function setSeal(s,index=-1){
 if(s.trial||!seals[index])return
 s.seal=index
 ;[s.deck[0],s.deck[3]]=seals[index].slice(2)
}
