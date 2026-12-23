import {chapters} from './story.mjs'
export function medals(p,en){
 let list=[],L=(a,b)=>en?b:a
 function entry(ok,a,b){list.push([!!ok,L(a,b)])}
 for(let [i,c] of chapters.entries()){
  let ids=c.parts.map((_,j)=>5*i+j).concat(50+i)
  entry(ids.every(k=>p.wins[k]),'全破　'+c.title[0],'Clear '+c.title[1])
  entry(ids.every(k=>p.pure[k]),'独破　'+c.title[0],'Solo · '+c.title[1])
 }
 for(let n of [1,10,40,80,144])entry(Object.keys(p.best).filter(k=>k.endsWith('-0')).length>=n,'正阵破 '+n+' 局','Classic · '+n)
 for(let r of [1,2,3])entry(Object.keys(p.best).some(k=>k.endsWith('-'+r)),['','换防破局','飞渡破局','急行破局'][r],['','Relay','Ferry','Charge'][r])
 entry(p.daily,'今日有解','Daily solver')
 entry(p.mine.length,'自成一谱','Puzzle maker')
 entry(p.exact,'一步不差','Exact finish')
 entry(p.viewed===1023,'遍识群英','Meet all ten')
 entry(p.roll,'重温胜局','Watch a replay')
 return list
}
