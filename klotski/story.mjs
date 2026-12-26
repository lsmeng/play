import book from './book.mjs'
export const chapters=[]
export const pair=(zh,en)=>[zh,en]
export function chapter(title,opening,ending,relic,parts,en,room){
 chapters.push({title,opening,ending,relic,parts:parts.split(' ').map((t,i)=>pair(t,en.split('|')[i])),room})
}
chapter(pair('赤壁火船','Red Cliffs'),pair('东南风起，火船撞入连环水寨。曹操踩着断桅上岸，回身一看，亲兵还困在船上。','Fire skips from deck to deck. Cao Cao reaches the shallows, then turns. His guard is still aboard.'),pair('最后一人跳上小舟，身后的铁索终于烧断。水中还有人在喊。','The chain snaps as the last guard jumps. Someone is calling from the water.'),pair('焦黑的铁环','Charred chain'),'解缆 让道 飞渡 换防 断索','Untie|Clear a path|Across|Relay|Last chain',1)
export function opening(id){
 const r=[0,0,2,1,0][id],j=[0,3,10,17,22][id],{p,best}=book[j]
 return {p,r,id:j,n:best[r],limit:id===4,story:id}
}
// Two guards bar the gate. Slide each aside, then Cao Cao walks out.
export const prologue=()=>({p:[9,1,0,3,8,11,17,18,5,6],r:0,id:-1,n:3,story:-2})
chapter(pair('乌林渡','Flood tide'),pair('江面全是断木。艄公指了指水纹，船到中流，得把下游那一格也算上。','The ferryman points to the ripples. Allow a square for the current, he warns.'),pair('湿透的兵攥着铜环上了岸。芦苇荡后，追骑的马铃近了。','The guards climb ashore, still clutching their rings. Bells sound behind the reeds.'),pair('渡船铜环','Ferry ring'),'试水 横流 逆涌 双湾 回澜','Cast off|Crosscurrent|Backwash|Two bends|Whirlpool',0)
chapter(pair('芦荡追骑','Reed bank'),pair('一张硬弩，四条窄堤。黄忠的箭已射穿船篷，留守的弩手还得替伤兵争几息。','Four paths and a single crossbow. The wounded need time. Hold the bank as the riders emerge.'),pair('弩弦绷断的那一刻，末一艘船也离开了岸。乱石间只容一人落脚。','As the string snaps, the last boat pushes off. Only one man can stand on each rock.'),pair('断弓弦','Bowstring'),'立弩 侧翼 重甲 双骑 背水','Take aim|Flank|Armour|Outriders|Last stand',1)
chapter(pair('乱石滩','Stepping stones'),pair('马陷在滩泥里。传令兵得踩着石墩越过同伴，逐一把他们拉上岸。','Horses sink into the silt. Leap over each man in turn to pull him out of the mud.'),pair('最后一人登上高岸，抬眼看见巡营的灯笼。曹操下令熄火。','The last guard climbs out. Lanterns sweep the road ahead. Douse the torches.'),pair('泥中马镫','Stirrup'),'援手 折路 迂回 悬石 孤军','Lifeline|Turn|Detour|Ledge|Alone',0)
chapter(pair('夷陵夜哨','Lantern watch'),pair('三更。山口两盏风灯左右交错。灯光刚刚扫过的地方，才是最安全的路。','Two lanterns cross the pass. Step into their wake, never into the next pool of light.'),pair('一队人屏息钻出竹林。前方栈桥只剩几截榫木。','The column slips out of the grove. Only a handful of joints remain on the bridge ahead.'),pair('青竹哨','Whistle'),'潜行 更鼓 暗哨 夹道 三更','Hush|Drums|Lookout|Pinch|Midnight',2)
chapter(pair('断桥','Broken span'),pair('栈桥的木榫还能转。曹操扶着一匹瘸马，看工匠试着把桥板接回对岸。','The joints still turn. Cao Cao steadies a lame horse as the sappers set to work.'),pair('马蹄踏过最后一块板，桥随即塌进深沟。北风冻住了涧水。','The last hoof clears the span before it falls. Ahead, the stream has frozen over.'),pair('桥头木榫','Wooden tenon'),'合榫 曲折 缺板 盘桓 天堑','First joint|Elbow|Gap|Bends|Chasm',0)
chapter(pair('冰涧','Black ice'),pair('空腹的马闻到了豆料。曹操解下缰绳，打算借两边的山石拐个弯。','The horse scents scattered grain. Cao Cao loosens the reins. Only the rocks can stop a slide.'),pair('捡回来的豆子只够喂半匹马。众人徒步摸到空寨，哨塔上的火还亮着。','The grain hardly feeds one horse. They reach an empty camp on foot. Watch fires still burn.'),pair('半袋豆料','Feed bag'),'试冰 借壁 取粮 暗礁 薄冰','First slide|Bank shot|Forage|Reef|Thin ice',2)
chapter(pair('疑兵寨','Empty camp'),pair('独留明火，追兵便知有人经过。寨中灯油沿铜槽相通，吹熄一盏，旁边又亮了一盏。','Fire betrays their route. Copper channels link the lamps. Douse one and its neighbours flare.'),pair('最后一线光灭了。远处的号角果然转向大路，曹操却选了泥泞的小径。','The last flame dies. Horns turn toward the main road. Cao Cao takes the muddy track.'),pair('烽燧灯芯','Beacon wick'),'灭灯 余烬 交错 提灯 斜风','Snuff|Embers|Crisscross|Lantern|Crosswind',1)
chapter(pair('泥泞道','The quagmire'),pair('斥候说大路无烟，小路有烟。曹操偏走小路，笑声没落，车轮已陷入泥里。','Scouts report smoke on the short road. Expecting a bluff, Cao Cao takes it. The wheels sink.'),pair('树枝和草车垫出一条路。山口隐约有一线绿袍，青龙刀横在马上。','A road emerges from branches and straw. A green robe stirs above the pass. A crescent blade bars the way.'),pair('车辙残钉','Axle pin'),'铺草 转辙 夹车 险径 深泥','Paving|Ruts|Two carts|Narrow lane|Quicksand',0)
chapter(pair('华容关','Huarong Pass'),pair('关羽勒马。曹操拱手，只问了一句，云长还记得当日许都相送么？两人之间，只余一步宽的路。','Guan Yu draws rein. Cao Cao bows. “Do you remember our farewell at Xu?” Only one man can pass.'),pair('关羽拨马侧身。曹操领残军穿关而去。没有一把刀出鞘。','Guan Yu turns aside. The weary column slips through. No blade leaves its sheath.'),pair('未落的将令','Unspoken order'),'对望 还礼 故人 让路 义释','Two gazes|A bow|Old debts|Give way|Mercy',2)
