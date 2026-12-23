// Terrain works cost two coins for a single battle. They are drawn before
// both armies move, so forecasts, replays and a resumed battle all agree.
export const works=[
 ['拒马|Palisade','堵住一格。双方须绕行，挡不住箭。|Block one tile for both armies. Arrows pass.'],
 ['浮桥|Bridge','此格可过河，我军落脚不停步。|Allies cross this tile without a stun.'],
 ['风幡|Vane','火线改从此列起，风向反转。|Start fire here and reverse its direction.'],
 ['修车铺|Workshop','拍末粮车进入十字范围，修复 55，仅一次。|Once, repair 55 if the cart ends a beat on or beside the shop.'],
 ['解链|Unlink','此列双方免于传伤，也不传给邻船。|Neither side passes or takes chain damage in this file.'],
 ['凿泉|Dig well','多开一眼泉。双方都能抢，抢到就供给全军。|An extra spring for either side to hold.'],
 ['烽火|Beacon','前四拍，十字范围内双方恢复正常射程。|Both sides use normal reach on this cross at night.'],
 ['高堤|Levee','这一列双方免受涨水伤害。|Protect this file from flooding on both sides.'],
 ['金旗|Banner','选中一峰。每拍给占据方两筹。|Pick a peak. Its holder earns two points per beat.'],
 ['沙袋|Sandbags','十字范围内双方免受阵亡爆燃。|Blast immunity for both sides on this cross.'],
 ['床弩|Ballista','每三拍射此列最靠南的敌军，伤 46。|Every third beat hit the southernmost foe in this file for 46.'],
 ['转星柱|Star rod','本列星火和雷击改为治疗 40，敌我皆可受益。|Star fire and lightning heal 40 in this file, for either side.']
]
export const available=g=>!['puzzle','signal'].includes(g.mode)&&g.round>0
export function sites(cfg){
 const row=[14,15,16,17,18,19,20]
 if(cfg.c===8)return cfg.special.slice()
 return row.filter(p=>!cfg.walls.includes(p)&&!(cfg.c===5&&cfg.special.includes(p))&&!(cfg.c===0&&cfg.command?.p===p))
}
export const filed=(cfg,p)=>cfg.site!=null&&p%7===cfg.site%7
export const covered=(cfg,p)=>cfg.site!=null&&Math.abs(p%7-cfg.site%7)+Math.abs(Math.floor(p/7)-2)<=1
