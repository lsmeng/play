// A clean mathematical inverse problem. Noise-free simulated roof motion and one unknown soft storey.
import {blank,model,period,integrate,motion,dt,rng} from './sim.mjs'
export function trace(l,f,loss,ag,site=false){
 const d=model({...l,weak:0},blank(l)),x=[]
 d.k[f]*=1-loss
 if(site)d.c[f]*=1-loss
 integrate(d,ag,dt,(j,u)=>{if(j%8===0)x.push(u[l.n-1]*100)})
 return {x,T:period(d)}
}
export function survey(s,{tr,btn,save,draw,view,post,enter}){
 let l=s.l,k=s.i,p=(s.save.cases??={})[k]??={solved:0},step=p.solved%3
 if(enter)step=k===2?0:k===4?1:2
 const losses=enter?[.36,.71,.88]:[.2,.45,.7],R=rng(99+123*k+93*p.solved)
 const f=enter?l.weak-1:~~(R()*l.n),loss=enter||step===0?1:~~(R()*3),a=motion(enter?l:{...l,seed:90+11*k+p.solved}).map(x=>x*.04),goal=trace(l,f,losses[loss],a,!!enter)
 let chosen=enter&&step?0:1,tries=0,won=false,cache={}
 function html(){
  const q=cache[s.floor+'_'+chosen]??=trace(l,s.floor,losses[chosen],a,!!enter)
  const val=x=>Math.max(...x.map(Math.abs)),max=Math.max(val(goal.x),val(q.x)),path=x=>x.map((v,i)=>(i?'L':'M')+i+' '+(77-69*v/max).toFixed(2)).join(' ')
  let gap=Math.sqrt(q.x.reduce((u,x,i)=>u+(x-goal.x[i])**2,0)/goal.x.reduce((u,x)=>u+x*x,0))*100
  let residual=q.x.map((x,i)=>x-goal.x[i])
  const delta=val(residual)
  return '<section class="field forensic"><div class="station">'+(enter?tr('现场勘测　|Site survey　')+tr(l.name):tr('震后鉴定　|Forensics　')+(k+1)+' / 12　　'+(step+1)+' / 3')+'</div><h2>'+tr(enter?['找出敞开层|Find the open floor','走廊少了几面墙？|Probe the hall','管线下的断层|Beneath the pipes'][step]:'丢失的楼层号|Missing floor')+'</h2>'+
  '<p>'+tr(enter&&!step?'刚度损失已知。切换楼层，让黄色推测贴合青色屋顶记录。|Loss is known. Change floors to match the yellow roof trace to cyan.':enter?'小震探测原楼。调楼层和刚度，让黄色推测贴合青色屋顶记录。|Weak motion. Match the yellow roof trace to cyan to find the weak floor.':'某一层刚度下降。配平两条屋顶位移曲线，找出楼层和损失量。|One storey lost stiffness. Match the roof traces to locate it and measure the loss.')+'</p>'+
  '<div class="row"><b>'+tr('模拟观测|Observed')+' '+goal.T.toFixed(3)+' s</b><em>'+tr('推测|Model')+' '+q.T.toFixed(3)+' s</em></div>'+
  '<svg class="plot" viewBox="0 0 480 154"><path d="'+path(goal.x)+'" stroke="#abe7df" stroke-width="3" fill="none"/><path d="'+path(q.x)+'" stroke="#ffda50" stroke-width="1.8" fill="none"/></svg>'+
  '<div class="residual"><svg viewBox="0 0 480 154" preserveAspectRatio="none"><path d="'+path(residual)+'" stroke="#ff926c" stroke-width="4" fill="none"/></svg><small>'+tr('差值峰 |Max gap ')+delta.toFixed(3)+' cm</small></div>'+
  '<div class="row"><small>0 — 16 s　±'+max.toFixed(2)+' cm</small><b>'+tr('相对误差 |Relative error ')+gap.toFixed(2)+'%</b></div>'+
  (won?'<p>'+tr('命中 · |Matched · ')+(f+1)+'F　−'+losses[loss]*100+'%</p>'+(enter?btn('work','去加固|Refit','main'):btn('more','下一例|Next case','main')): '<div class="row">'+btn('minus','−')+'<b>'+(s.floor+1)+' F</b>'+btn('plus','+')+btn('loss',tr('刚度 −|Stiffness −')+Math.round(losses[chosen]*100)+'% '+(step?'↻':'·'))+'</div><small>'+tr('合成弱震。误差为全程差值与观测的均方根之比。|Synthetic weak input. RMS of residual / RMS of observation.')+'</small>'+btn('confirm','签字|Sign off','main'))+(enter?(won?'':btn('delegate','委托勘测|Delegate')):btn('return','返工位|Return'))+'</section>'
 }
 function action(a){
  if(enter&&(a==='work'||a==='delegate')){s.floor=f;s.inquest=false;enter();return true}
  if(a==='return'){s.inquest=false;s.phase='edit';draw();return true}
  if(a==='more'){s.f=survey(s,{tr,btn,save,draw,view,post});draw();return true}
  if(a==='minus'||a==='plus'){
   s.floor=(s.floor+l.n+(a==='plus'?1:-1))%l.n;view.choose(s.floor)
  }else if(a==='loss'){if(step)chosen=(chosen+1)%3}
  else if(a==='confirm'){
   tries++
   if(s.floor===f&&chosen===loss){won=true;if(enter)(s.save.scans??={})[k]=true;else p.solved++;save()}
   else post('信号不匹配，试着改变层位或刚度。|Trace mismatch. Change floor or stiffness.')
  }else return false
  draw();return true
 }
 return {html,action,tick:()=>{}}
}
