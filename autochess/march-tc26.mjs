import ambush from './ambush.mjs'
import relief from './relief.mjs'
import {start,refresh,config} from './game-tc26.mjs'
import {piece} from './rules.mjs'

// A side road replaces the engagement. The market and home army stay
// untouched until the detachment returns. It cannot collect wager gold.
export function detour(g){
 if(g.mode!=='story'||![1,3].includes(g.w)||g.draft||g.done)return
 const i=g.c*2+((g.seed>>>(g.w-1))&1)
 const q=structuredClone((g.w===1?ambush:relief)[i])
 q.main=g
 return q
}
export function rejoin(q,b){
 const g=q.main
 if(!g||b.paid||!b.end)return
 if(b.end==='win'){
  // The allied force earns double merit. Refund unused works, and
  // settle with the home army's doctrine, independent of the wager.
  if(g.site!=null){delete g.site;g.gold+=2}
  g.risk=false
  b.cfg=config(g)
  g.prestige++
 }
 return g
}
export function march(c,seed,seal,party){
 if(party.length!==3||new Set(party).size!==3||party.some(i=>!Number.isInteger(i)||i<0||i>11))return
 const g=start(c,'story',seed,seal)
 g.army=party.map((k,i)=>piece(k,[23,38,25][i],i+1))
 refresh(g)
 return g
}

export const epilogue=[
 '关门大开。守卒卸下门盾，用它渡河。|The guards unhinge their shields to ferry us across.',
 '白旗下藏着半张军报。坡上烟起，风自东来。|Under the flag lies a torn dispatch. Smoke rises on the eastern wind.',
 '余烬里有孩子的木马。车辙向南，追兵也向南。|A toy horse in the ashes. Wagon tracks turn south, and so does the pursuit.',
 '最后一辆车上了船。岸边只剩一条拴船的铁索。|The last cart rolls aboard. A mooring chain lies on the bank.',
 '铁索沉入江底。离江三十里，一滴水值一锭金。|Chains sink into the river. Ten miles inland a drop will cost a fortune.',
 '泉眼重新出水。水面浮起一枚刻着山道的木简。|The spring runs clear. A wooden map floats to the surface.',
 '谷口的火把依次熄灭。远处一声闷响，大堤裂了。|The torches go out one by one. In the distance the levee breaks.',
 '城头有了炊烟。西边两座峰上也亮起了火。|Smoke rises from the kitchens. Two western peaks answer with fire.',
 '两峰同时举火。山下七里军营，无人敢点灯。|Twin beacons blaze. In the camps below no one dares light a lamp.',
 '你将营垒拆成木料，星夜运去补那座空门。|You send timbers from the ruins to repair the gate by dawn.',
 '守门人把钥匙交还百姓。最后一枚残印在原上等你。|The keys go back to the townsfolk. The final shard waits on the plain.',
 '司马懿松开手，碎玉落在棋盘中央。|Sima Yi opens his hand. A jade shard falls upon the board.'
]
