export function band(b){
 const n=b.stops.length-1
 return {next:0,n,ready:2.5,phase:0,hit:false,count:0,jam:0,errors:0,grades:[],angles:b.stops.map(p=>p.a)}
}
export function press(c){
 if(c.next>=c.n||c.hit)return false
 if(!c.jam&&Math.abs(c.needle)<=.34){c.count++;c.hit=true;c.grades.push(Math.abs(c.needle));return true}
 c.errors++;c.jam=.55;return false
}
export function prepare(c,b,delta){
 c.jam=Math.max(0,c.jam-delta)
 c.ready=Math.max(0,c.ready-delta)
 if(c.next>=c.n)return
 c.phase+=delta
 c.needle=Math.cos(2*Math.PI*c.phase/(1.5-.075*c.next))
 let p=b.stops[c.next]
 p.a=c.angles[c.next]+(c.hit?0:c.needle*27)
}
export function depart(c,b){
 const p=b.stops[b.index]
 if(b.wait>0&&b.wait<=1/180&&c.next===b.index){
 if(!c.hit){b.status='miss';b.events.push({k:'fail',x:b.x,z:b.z,t:b.t});return}
 p.a=c.angles[c.next]
 c.next++;c.phase=0;c.hit=false
 }
}
