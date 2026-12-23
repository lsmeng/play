import {incursion} from './traffic.mjs'
// Lifeline aircraft require the angled strip. They touch down, take supplies and lift off again.
export function departures(l,w){
 return ({
  0:[[149],[98,188],[92,182,234]],
  1:[[],[157],[81,212]],
  5:[[],[144],[99,216]],
  8:[[146],[120,210],[90,174,242]],
  11:[[],[156],[116,193]]
 })[l]?.[w].slice()||[]
}
export const inLane=k=>k==='R'||k==='C'
export const occupying=s=>s.planes.find(p=>incursion(s,p,0,8))
export const warning=s=>s.relief?.[0]-s.t<=26
export function waveOff(s,emit){
 if(!warning(s))return 'invalid'
 if(!s.spare)return 'empty'
 s.spare--;s.orders++;s.relief[0]+=20;for(let i=1;i<s.relief.length;i++)s.relief[i]=Math.max(s.relief[i],s.relief[i-1]+35);emit(s,'waveOff')
 return ''
}
export function fly(s,emit){
 if(s.t===s.relief?.[0]-26)emit(s,'approach')
 if(s.t!==s.relief?.[0])return
 s.relief.shift()
 let blocker=occupying(s)
 if(blocker){
  s.wave=s.t+8;s.miss++;s.total++;s.chain=0;s.reason='blockedLane'
  emit(s,'blockedLane',blocker)
  if(s.miss>=(s.m===2?1:3))s.end='lost'
 }else{
  s.clearAt=s.t+8;s.score+=400;s.spare++;emit(s,'lifeline')
 }
}
