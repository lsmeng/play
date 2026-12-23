// Low relief inlays on the ferry. Each layer is drawn once when the renderer
// starts. Wind scrolls the river below the deck independently of the camera.
export function patterns(T){
 function map(w,h,draw){
 const a=document.createElement('canvas');a.width=w;a.height=h
 const q=a.getContext('2d');let seed=231
 function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 draw(q,rand,w,h)
 let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2
 return t
 }
 const river=map(1024,512,(q,r,W,H)=>{
 q.fillStyle='#132b40';q.fillRect(0,0,W,H)
 for(let i=0;i<3000;i++){
 q.fillStyle=i%3?'#37647c39':'#0f183c88'
 q.fillRect(r()*W,r()*H,42*r(),3*r())
 }
 for(let i=0;i<14;i++){
 let x=(i+.5)*W/14,y=r()*H
 for(let j=0;j<62;j++){
 let v=r()-.5,w=r()*13
 q.fillStyle=i%4?'#de946254':'#87d2de8a'
 q.fillRect(x+8*Math.sin(v*31)+r()*9-w/2,y+v*98,w,1.6)
 }
 }
 })
 river.wrapS=river.wrapT=T.RepeatWrapping;river.repeat.set(9,14)
 const seasons=[0,1,2].map(phase=>map(1280,800,(q,r,W,H)=>{
 if(phase===1){
 q.fillStyle='#08375665';q.fillRect(0,0,W,H)
 for(let i=0;i<60;i++){
 q.lineWidth=.6+2*r();q.strokeStyle=i%4?'#53cfd94b':'#fff4be61';let y=r()*H
 q.beginPath();for(let x=0;x<W;x+=8)q.lineTo(x,y+42*Math.sin(x*.008+y*.021)+10*Math.sin(x*.028+y*.03));q.stroke()
 }
 }
 if(phase===2){
 let glow=q.createRadialGradient(640,400,43,640,400,660)
 glow.addColorStop(0,'#f4691870');glow.addColorStop(.49,'#8c255a53');glow.addColorStop(1,'#28053491')
 q.fillStyle=glow;q.fillRect(0,0,W,H)
 for(let j=0;j<24;j++){
 q.save();q.translate(640,400);q.rotate(j*Math.PI/12)
 q.strokeStyle='#efac5677';q.fillStyle=j%2?'#ba3a2826':'#ec992d1a';q.lineWidth=2
 q.beginPath();q.moveTo(0,78);q.bezierCurveTo(-80,277,-42,255,0,380);q.bezierCurveTo(42,255,80,277,0,78);q.stroke();q.fill();q.restore()
 }
 }
 for(let j=0;j<4;j++){
 q.save();q.translate(j%2?W:0,j<2?0:H);q.scale(j%2?-1:1,j<2?1:-1)
 function limb(x,y,angle,w,len,depth){
 let X=x+len*Math.cos(angle),Y=y+len*Math.sin(angle)
 q.lineWidth=w;q.strokeStyle='#100f23a4'
 q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+.34*(X-x)+15,y+.6*(Y-y),X,Y);q.stroke()
 if(depth){
 limb(X,Y,angle+r()*.7,w*.55,len*.7,depth-1)
 limb(X,Y,angle-r()*.89,w*.58,len*.72,depth-1)
 }else{
 for(let k=0;k<12;k++){
 q.save();q.translate(X+54*r()-27,Y+48*r()-24);q.rotate(r()*6)
 q.fillStyle=[['#ffbabb96','#ee719486'],['#5adca5ab','#5695bb83'],['#e356379b','#f6b53698']][phase][k%2]
 for(let i=0;i<5;i++){q.rotate(Math.PI*.4);q.beginPath();q.ellipse(0,4,2.6,4.4,0,0,6.29);q.fill()}
 q.restore()
 }
 }
 }
 limb(0,35,.49,18,122,4)
 q.restore()
 }
 }))
 return {river,seasons}
}
