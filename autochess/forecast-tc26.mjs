import {init,step} from './rules.mjs'
// Run two ordinary beats without a player order. A route records every cell
// actually traversed, including turns, so cavalry lines do not cut walls.
export function forecast(cfg,id){
 const b=init(cfg),actor=b.units.find(a=>a.id===id)
 if(!actor)return []
 let rows=[]
 for(let beat=1;beat<=2&&!b.end&&actor.hp;beat++){
  const p=actor.p
  b.paths=[]
  step(b)
  let route=[p,...b.paths.filter(q=>q.id===id).flatMap(q=>q.tiles)]
  const blow=b.events.find(e=>e.id===id&&['shot','cut'].includes(e.type))
  if(blow)route.push(blow.p)
  let target=blow&&b.units.find(u=>u.id===blow.to)
  rows.push({beat,route,target,hit:blow?.d||0,end:actor.p,hp:actor.hp})
 }
 return rows
}

// Stop just before the first casualty when proposing a change. Every
// recommendation must survive a fresh simulation with normal action costs.
import {sim,alive,valid,cells} from './rules.mjs'
import {config,action,legal} from './game-tc26.mjs'
export function scout(cfg){
 const b=init(cfg),beats=[]
 let loss
 do{
  step(b)
  if(!loss){
   let unit=b.units.find(a=>!a.side&&!a.hp)
   if(unit)loss={unit,t:b.t}
  }
  const hp=[0,0]
  for(let u of alive(b))hp[u.side]+=u.hp
  beats.push(hp)
 }while(!b.end)
 return {loss,beats,b}
}
export function remedy(g){
 function test(cmd){
  let copy=structuredClone(g)
  return action(copy,...cmd)&&legal(copy)&&sim(config(copy)).end==='win'
 }
 for(let i=0;i<5;i++)if(test(['buy',i]))return {cmd:['buy',i]}
 for(let a of g.army)if(a.p>=21){
  for(let p=21;p<42;p++)if(a.p!==p&&test(['move',a.id,p]))return {cmd:['move',a.id,p]}
 }
 let cfg=config(g),b=init(cfg)
 if(sim(cfg).end==='win')return {skip:true}
 if(g.order===3)return null
 while(!b.end){
  if(b.t>=2||g.perks.includes(2))for(let p of cells){
   const o={p,k:g.order,t:b.t+1}
   if(valid(b,o)&&sim(cfg,o).end==='win')return {o}
  }
  step(b)
 }
 return null
}
