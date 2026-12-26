// 第一场手指指哪张:先照排好的顺序,玩家走了别的路就往前看两步,挑最划算的。只用真规则,不改局面。
import {playable,play,preview,incoming} from './rules-tc26.mjs'
const lesson=[[0,6,4],[10,26,4,-1]]
const copy=s=>({...s,deck:s.deck,items:s.items.slice(),f:{...s.f,hand:s.f.hand.slice(),pile:s.f.pile.slice(),bin:s.f.bin.slice()}})
function outlook(s,left){
 const f=s.f
 if(s.page!=='fight')return s.page==='lose'?-999:500
 let best=(f.max-f.hp)+f.tide*2+f.scar*2-incoming(s)*2
 if(left)for(let i=-1;i<f.hand.length;i++)if(playable(s,i)){const t=copy(s);play(t,i);best=Math.max(best,outlook(t,left-1)-.5)}
 return best
}
export function pick(s){
 const f=s.f
 if(f.scar>=f.hp)return null
 const id=lesson[f.turn-1]?.[f.moves||0]
 if(id>=0){const j=f.hand.indexOf(id);if(j>=0&&playable(s,j))return j}
 if(playable(s,-1))return -1
 let best=null,v=-1e9
 f.hand.forEach((_,j)=>{
 if(!playable(s,j))return
 const t=copy(s);play(t,j)
 const w=outlook(t,1)+(preview(s,j).cut?40:0)
 if(w>v){v=w;best=j}
 })
 return best
}
