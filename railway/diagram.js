// A section board with the same train positions and states as the track.
export function board(l,L,name){
 let stops=l.trains.map((t,i)=>{
  let x=17+266*t.p
  let color=t.red?'#ab3921':t.kind?'#935532':'#0b5d62'
  return '<g transform="translate('+x.toFixed(1)+' '+(l.trains.length===1?23:14+i*10)+')"><path d="'+(t.to?'M-12 -8H6L14 0L6 8H-12Z':'M12 -8H-6L-14 0L-6 8H12Z')+'" fill="'+color+'" stroke="#ffedce" stroke-width="1.5"/><text text-anchor="middle" y="4" font-size="12" font-weight="bold" fill="#fff9e9">'+(i+1)+'</text></g>'
 }).join('')
 let diagram='<svg viewBox="0 0 300 48"><path d="M17 23H283" stroke="#608983" stroke-width="5"/><path d="M17 23H283" stroke="#f4e1bb" stroke-width="1.5" stroke-dasharray="6 4"/><g fill="#fff9e9" stroke="#073c40" stroke-width="3"><circle cx="17" cy="23" r="6"/><circle cx="283" cy="23" r="6"/></g>'+stops+'</svg>'
 let trips=l.trains.reduce((n,t)=>n+t.trips,0)
 return '<div class="sectionboard"><div><b>'+name(l.a)+'</b><em>'+name(l.b)+'</em></div>'+diagram+'<div><em>'+L('运费 ','Fares ')+' ¥'+(l.earned||0).toLocaleString('en')+'</em>'+L('已到站 ','Trips ')+trips+'</div></div>'
}
export function chartlist(s,btn,L,route){
 return '<h2>'+L('调度所','Dispatcher')+'</h2><div class="rows routing">'+s.lines.map(l=>{
  let status=l.trains.some(t=>t.red)?L('红灯','Red'):l.trains.length+L(' 列',' trains')
  let signs=l.trains.map(t=>'<i class="'+(t.red?'red':t.kind?'cargo':'passenger')+'" style="left:'+t.p*100+'%"></i>').join('')
  return btn('d'+l.id,route(l.id)+'<em>'+(l.broken?L('断桥','Broken'):status)+'</em><div class="trace">'+signs+'</div>',l.broken?'alert':'')
 }).join('')+'</div>'+btn('new',L('＋ 新线','+ New line'),'go')
}
