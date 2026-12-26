import lib from './score.mjs'
import {part,clip,rng} from './sim.mjs'
import {first} from './first.mjs'
export function level(n,book=0,old=false){
 if(!book&&n<3&&!old)return first(n)
 const l=structuredClone(lib[n+book*72]);l.book=book
 // The third score is a locked jig when it has missing pieces. The fifth
 // comes pre-tuned for a live performance. The last score drops both aids.
 l.jig=!book&&n%6===2&&l.pieces.some(p=>p.loose)
 l.stage=!book&&n%6===4
 l.limit=Math.max(l.limit,l.pieces.filter(p=>p.loose).length+1)
 l.pieces=l.pieces.filter(p=>!p.loose)
 // Use a repeatable starting layout independent of the solved bearing.
 const random=rng(0x813bf3 ^ Math.imul(n+72*book,0x9e3779b1))
 for(let p of l.pieces){
 if(p.type==='dock'){
 if(l.stage||l.jig){p.locked=true;continue}
 p.a=n===0&&!book?0:Math.floor(random()*360)-180;p.p=1;p.auto=false;p.delay=0}
 else p.fixed=true
 }
 return l
}
export function answer(l){return lib[l.n+l.book*72]}
export function bench(n){return {free:true,n,book:0,limit:48,pieces:[part('dock',-6,1),{...part('cup',6,-1),user:true}]}}
// Each slalom has its own obstacles. The player drives gravity directly.
const lanes=[
 [['peg',0,0],['peg',3,1],['peg',-3,-1]],
 [['pit',-3,1],['pit',3,-1],['rail',0,0,90]],
 [['wheel',-2,2],['wheel',3,-2],['rail',0,-1,32],['rail',1,2,-47]],
 [['peg',2,1],['pit',-2,-1],['pit',3,-2],['peg',-4,2],['peg',5,-1]],
 [['mag',-2,-1],['mag',3,1]],
 [['line',-3,.8,90],['line',2,-1],['pit',0,0],['pit',4,2]],
 [['rope',0,-2],['rope',-3,0],['rope',3,.5],['pit',0,2.4]],
 [['jet',1,1,-120],['jet',-3,1,23],['jet',4,-1,180],['peg',0,-2]],
 [['rail',-3,0,35],['rail',3,0,-35],['pit',0,-2],['pit',0,2]],
 [['gear',-3,-1,45],['gear',3,1,120],['gear',0,0,90]],
 [['rail',-1,-2],['rope',0,.3],['pit',-4,1],['pit',4,0],['rail',3,2,45]],
 [['gear',-2,2],['rope',3,-2],['rail',0,-1,-37],['mag',-3,-1],['jet',3,2,180],['pit',0,2]]
]
export function slalom(ch){
 let pieces=[part('dock',-7,0),part('cup',7,0),...lanes[ch].map(a=>part(...a))]
 for(let [x,z] of [[-6,-3.1],[.4,3.66],[5.9,-3.2],[-6.5,3.24],[6.62,3.33]].slice(0,ch<3?3:ch<8?4:5))pieces.push(part('star',x,z))
 return {n:ch*6,book:0,arcade:true,limit:0,pieces}
}
// Stage machines are prebuilt from validated scores, with loose spring detents.
export const concerts=[149,155,159,167,173,106,113,191,197,203,208,71]
export function concert(ch){
 const l=structuredClone(lib[concerts[ch]])
 l.live=true;l.concert=true
 return l
}
