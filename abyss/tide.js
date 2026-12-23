// Synthetic bottom-pressure exercise. Equal vertical scales for observed,
// forecast, and candidate residual traces. Time and centimeter grid.
export function tide(index,en,button,sheet,title,out,task){
 const tr=(a,b)=>en?b:a
 const [H,R,M]=({1:[15,8,2],3:[15,-26,4],8:[-6,14,3],11:[12,-17,5]})[index]
 const at=M*60,base=x=>H*Math.cos((x-at)*.0038)+Math.sin((x-at)*.012)*6
 const delta=x=>x<at?0:R*Math.exp(-(x-at)/137)*Math.cos((x-at)*.052)
 const path=(fn,stroke,style='')=>{
  let d=''
  for(let x=0;x<=480;x+=2)d+=(x?'L':'M')+(x+58)+' '+(111-fn(x)*2.38).toFixed(2)
  return '<path d="'+d+'" fill="none" stroke="'+stroke+'" stroke-width="2.6" '+style+'/>'
 }
 let grid='',text=(x,y,t,c='#b7d8d1')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="14">'+t+'</text>'
 for(let i=-4;i<=4;i++)grid+='<path stroke="#285255" d="M46 '+(111-i*23.8)+'h502"/>'+text(7,116-i*23.8,i*10)
 for(let i=0;i<=8;i++)grid+='<path stroke="#285255" d="M'+(58+60*i)+' 16v192"/>'+text(52+i*60,226,i*5)
 task.lag??=0
 const x=task.lag*60,y=111-(base(x)+delta(x))*2.38
 let reading=tr('预测','Tide')+' '+base(x).toFixed(1)+' cm　'+tr('实测','Gauge')+' '+(base(x)+delta(x)).toFixed(1)+' cm'
 let graph='<svg class="scope" viewBox="0 0 590 240">'+grid+path(u=>base(u)+delta(u),'#f5f3e2')+path(base,'#65d9ca','stroke-dasharray="6 4"')+(task.miss?path(delta,'#ffc68d'):'')+
 '<path stroke="#ffad82" d="M'+(x+58)+' 10v198"/><circle cx="'+(58+x)+'" cy="'+y+'" r="4" fill="#ffad82"/>'+text(551,227,'min')+'</svg>'
 const choices=[R,-R,H+R].map(v=>(v>0?'+':'')+v+' cm')
 task.correct=(index+1)%3
 task.arrival=M
 for(let i=0;i<task.correct;i++)choices.unshift(choices.pop())
 return sheet(title,'<p>'+tr('把光标移到实测线首次偏离潮汐虚线的位置，报出该时刻的残差。','Find the first split from the dashed tide forecast and report the residual at that instant.')+'</p>'+graph+
 '<div class="spread">'+button('earlier','−5 min')+reading+button('later','+5 min')+'</div><hr><div class="row">'+choices.map((v,i)=>button('solve'+i,v)).join('')+'</div>'+(task.miss?'<p>'+tr('橙色线为实测减预测。找第一次离开零线的整格。','Orange shows gauge minus tide. Pick the first nonzero grid reading.')+'</p>':''),out,false)
}
