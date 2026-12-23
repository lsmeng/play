// Inverse exercise: predict a non-destructive service exceedance on an empty test rig.
import {motion,run,blank,rng} from './sim.mjs'
export const periods=[.21,.32,.45,.58,.75,.95,1.2,1.6,2.1,2.6,3.2,4.1]
export const gains=[.03,.04,.05,.065,.08,.1,.125,.16,.2,.25,.32,.4,.5,.63,.8,1,1.25,1.6,2,2.5,3.2]
export function trial(l,idx,pow){
 let spec={...l,P:periods[idx]},a=motion(spec).map(v=>v*gains[pow])
 return {spec,a}
}
export function grade(l,r){
 let risk=r.peak/l.limit
 return r.failed>=0?-2:risk>1.3?2:risk<1?0:1
}
export function booth(s,{btn,tr}){
 const {x,y,history}=s.reverse
 let m=(a,b)=>btn('dial'+a,b)
 let n=history.at(-1),score=s.save.calibration?.[s.i]
 return '<aside class="left booth"><b>'+tr('逆向挑战　/　空楼|Inverse · Empty rig')+'</b><h2>'+tr('压线试验|Hit the band')+'</h2>'+
 '<p>'+tr('调合成波。让层间角刚过验收线，别把模型震塌。|Tune the motion. Exceed the service limit without collapse.')+'</p>'+
 '<strong>'+s.l.limit.toFixed(3)+' – '+(s.l.limit*1.3).toFixed(3)+'%</strong>'+
 '<div class="row">'+m(0,'−')+'<b>'+tr('主周期 |Period ')+periods[x]+' s</b>'+m(1,'+')+'</div>'+
 '<div class="row">'+m(2,'−')+'<b>'+tr('幅值 |Gain ')+gains[y]+'×</b>'+m(3,'+')+'</div>'+
 '<div class="needle">'+gains.map((g,j)=>btn('amp'+j,'',j===y?'on':'','aria-label="×'+g+'"')).join('')+'</div>'+
 '<small>'+tr('幅值越低越好 · 最佳 |Lower is better · Best ')+(score?score+'×':'—')+'</small>'+
 (n?'<hr><b>'+tr('试验记录 |Trials ')+history.length+'</b>'+history.slice(-3).map(([a,b,v,status])=>'<div class="row"><span>'+a+' s　'+b+'×</span><em>'+v.toFixed(3)+'% '+(status===1?'✓':status===0?'↑':'↓')+'</em></div>').join(''):'')+'</aside>'
}
export function output(s,{tr}){
 const {r,l}=s,ratio=r.peak/l.limit,status=grade(l,r)
 return '<aside class="left booth"><b>'+tr('空楼试验 · 目标 100–130%|Target 100–130%')+'</b><h2 class="'+(status===1?'':'red')+'">'+tr(status===1?'命中区间|On target':status<0?'模型倒塌|Collapsed':status===0?'未达线|Too low':'过强|Too high')+'</h2><strong>'+Math.round(ratio*1000)/10+'%</strong><div class="gauge"><i style="left:'+Math.min(99,ratio*50)+'%"></i></div>'+tr('层间角 |Drift ')+r.peak.toFixed(3)+'%<br>'+tr('验收线 |Limit ')+l.limit.toFixed(3)+'%<p>'+tr(status===1?'压低幅值再挑战，或转到下一栋楼。|Try lower gain or move on.':status===0?'提高幅值，或把主周期调近楼周期。|Raise gain or tune closer to the building.':'退一档。试着改变频率，减少激励。|Lower gain or move off resonance.')+'</p></aside>'
}
