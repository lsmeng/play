import {legal} from './routes.mjs'
import {change} from './sim.mjs'
// One tested reference per contract. Used only on explicit request.
export const samples=["2", "31", "14", "2222", "13", "i", "331", "i", "i11", "i0004", "22222444", "444444444444444", "44", "11", "144", "1144", "11", "11444", "4444", "1144", "111444", "1111111", "1111111", "44444444444444444", "44", "333", "444", "3333", "444", "33333", "4444444", "33333", "33333333", "444444", "44444444444", "444444444444444444444", "32", "324", "334", "3314", "234", "2231", "332211", "33211", "332224", "332341", "22223331314", "33333332222214412412", "44", "44", "111", "331", "331", "2201", "324414", "3231", "244001", "22221", "212100001", "3311234434123341", "33", "331", "3331", "3333", "333", "33333", "333331", "33333", "33333333", "3333331", "333333333333", "333333333333333333333", "i2", "i21", "i2", "i111", "i22", "i222", "i22", "i3222", "i222222", "i22222", "i333333333333", "i222222222222222222222", "i1", "i1", "2", "3333", "12", "i2222", "i22", "3334", "44444", "3333213", "333333333333", "222222222222222222222", "444", "3333", "33333", "333333", "33333", "444444", "333333", "333333", "3233231134", "333333333", "33333333333", "3333333333333333333333", "i2", "i32", "i21", "i12", "i22", "i11", "i21", "33333", "i22222", "332343", "i411", "i4444444444444"]
export function compare(s,parts,tr){
 const converted=code=>({iso:code.startsWith('i'),b:Array.from({length:s.l.n},(_,i)=>Number(code.replace('i','')[i]||0))})
 let target=converted(samples[s.key]),p=s.p
 let jobs=[]
 if(target.iso!==p.iso)jobs.push([0,5,target.iso?12:-12])
 for(let i=0;i<s.l.n;i++)if(target.b[i]!==p.b[i])jobs.push([i,target.b[i],[0,2,3,5,3][target.b[i]]-[0,2,3,5,3][p.b[i]]])
 jobs.sort((a,b)=>a[2]-b[2])
 if(s.key===7&&p.iso&&p.isoT!==4.6)return tr('支座调到 4.6 秒，留意行程。|Tune the bearing to 4.6 s.')
 if(s.key===8&&p.station!==7)return tr('选 7 层，迁入接收机。|Move receiver to F7.')
 if(s.key===5&&p.station&&p.station!==6)return tr('样例手术室在 6 层。|Reference surgery on F6.')
 if(!jobs.length)return tr('与样例一致。试震吧。|Matches the reference. Test it.')
 let [f,j,price]=jobs.find(([i,id])=>legal(s.l,p,i,id)&&change(s.l,p,i,id))||jobs[0]
 if(!legal(s.l,p,f,j)||!change(s.l,p,f,j)){
  f=jobs.find(([i,id])=>id!==5&&p.b[i])[0]
  j=0
 }
 if(!j)return tr('参考方案 · |Example · ')+(f+1)+'F '+tr('再点拆除 |Tap again to remove ')+tr(parts[p.b[f]])
 return tr('参考方案 · |Example · ')+(j===5?(price<0?tr('撤支座|Remove bearings'):tr(parts[5])):(f+1)+'F '+tr(parts[j]))+'　'+tr('差 |Δ ')+jobs.length+tr(' 处| edits')
}