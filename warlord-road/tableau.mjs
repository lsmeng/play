const paint=(w,h,body)=>`<svg class="tableau" aria-hidden="true" viewBox="0 0 ${w} ${h}" fill="none" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`
const stamp=(x,y,art)=>`<g transform="translate(${x} ${y})">${art}</g>`
const text=(x,y,label,fill='#ead9ae',size=19)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="middle">${label}</text>`
const flame='<path d="M0 16C-19 13-10-5-11-8L-5-4Q2-9-1-19C18-2 18 12 0 16" fill="#df532d"/><path d="M0 15Q-9 10 2-3Q10 12 0 15" fill="#ffda7b"/>'
const purse='<circle r="12" fill="#dba256" stroke="#ffdf83" stroke-width="2"/><rect x="-4" y="-4" width="8" height="8" fill="#482d1a"/>'
const skiff='<path d="M-24-5Q0 0 24-5L15 6H-16Z" fill="#bfeade"/><path d="M0-16V0M-11-14L9 13" stroke="#e3e4b9" stroke-width="3"/>'
export function ford(q,en){
 const x=i=>82+100*i,y=j=>31+54*j
 let body='<rect width="552" height="170" fill="#14292a"/>'
 for(let i=0;i<14;i++)for(let j=0;j<8;j++)body+=`<path d="M${j*74+(i%2)*23} ${6+i*12}q12 -6 22 0t20 0" stroke="#80aca1" opacity=".19"/>`
 for(let j=0;j<3;j++){
 body+=text(20,y(j)+7,(en?'WCE':'西中东')[j])
 for(let i=0;i<q.limit-1;i++)for(let k=Math.max(0,j-1);k<=Math.min(2,j+1);k++)
 body+=`<path d="M${x(i)} ${y(j)}L${x(i+1)} ${y(k)}" stroke="#8db2a7" opacity=".4" stroke-dasharray="3 6"/>`
 }
 body+=`<rect x="${x(q.n)-34}" y="5" width="68" height="160" stroke="#e9bb71" fill="#e9bb711a"/>`
 for(let i=0;i<q.limit;i++){
 for(let j=0;j<3;j++){
 const [a,b,c]=q.row[i]
 body+=stamp(x(i),y(j),j===a||j===c?flame:j===b?purse:'<ellipse rx="12" ry="5" fill="#57837a"/>')
 }
 }
 if(q.path?.length)body+='<polyline points="'+q.path.map((j,i)=>x(i)+','+y(j)).join(' ')+'" stroke-width="5" stroke="#adede0"/>'+stamp(x(q.n-1),y(q.pos),skiff)
 return paint(552,170,body)
}
export function towers(q,en){
 const [lane,power,side]=q.wave[q.n]
 let body='<path fill="#31403b" d="M0 145L80 57L130 100L230 39L410 120L475 55L570 145V166H0Z"/>'
 for(let i=0;i<38;i++)body+=stamp(i*15,123,'<path d="M0 44V0H9V8H15V44Z" fill="#786247"/>')
 q.row.forEach((n,i)=>{
 let attacking=i===lane||i===side
 body+=stamp(95+190*i,100,`
 <path d="M-48 60L-40-6H40L48 60" fill="#271b17" stroke="#e2af63" stroke-width="2"/>
 <path fill="#b08044" d="M-65-24Q-39-16-18-37H18Q39-16 65-24L46-12H-46ZM-57-8Q-31 0-20-16H20Q31 0 57-8L45 1H-45Z"/>
 <path d="M-31-16V-3M-16-16V-3M0-16V-3M16-16V-3M31-16V-3" stroke="#e3bf73" stroke-width="4"/>
 <path d="M-23 60V30A23 23 0 0 1 23 30V60Z" stroke="#ad8756" fill="#0e1515"/>
 ${text(0,44,(en?'WCE':'西中东')[i]+n,'#ffefbd',24)}
 ${attacking?stamp(-29,-61,flame)+text(12,-53,'−'+(i===lane?power:2),'#ff9266',26):''}
 ${n<=2?stamp(42,35,flame):''}`)
 })
 return paint(570,167,body)
}
export function river(q){
 let body='<rect width="600" height="110" fill="#162e2f"/>'
 for(let i=0;i<5;i++)for(let j=0;j<10;j++)body+=stamp(j*60+6,20+i*19,'<path d="M0 0q10 -7 20 0t20 0" stroke="#86ad9f"/>')
 for(let i=0;i<=q.goal;i++)body+=stamp(22+554*i/q.goal,56,(q.pos===i?skiff:'<path d="M0 0v8" stroke="#ecd6a1"/>')+text(0,43,i)+(i===q.goal?'<path d="M0 0V-45L23-40L0-28" stroke="#ffca79" fill="#bd3926"/>':''))
 return paint(600,110,body)
}
