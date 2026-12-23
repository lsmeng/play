// Paint only the individual seals once. The meshes share depth with the street.
export function seals(T,batch){
 const plane=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
 function make(kind,order){
 const a=document.createElement('canvas')
 a.width=256;a.height=kind==='rail'||kind==='edge'?32:256
 const q=a.getContext('2d')
 function stroke(y,w,c='#fff'){q.strokeStyle=c;q.lineWidth=w;q.beginPath();q.moveTo(0,y);q.lineTo(256,y);q.stroke()}
 function circle(r,w,c='#fff'){q.strokeStyle=c;q.lineWidth=w;q.beginPath();q.arc(128,128,r,0,Math.PI*2);q.stroke()}
 if(kind==='rail'){
 q.fillStyle='#fff3';q.fillRect(0,0,256,32)
 for(let y of [2,30])stroke(y,3)
 for(let i=0;i<16;i++){q.fillStyle='#fff6';q.fillRect(i*16,4,6,2);q.fillRect(i*16,26,6,2)}
 }else if(kind==='edge'){
 for(let y of [2,30])stroke(y,4)
 }else if(kind==='seal'){
 circle(63,126,'#fff3');circle(123,8);circle(111,3,'#fffd')
 q.translate(128,128)
 for(let i=0;i<16;i++){
 q.rotate(Math.PI/8);q.fillStyle='#fff';q.beginPath();q.moveTo(-7,112);q.lineTo(7,112);q.lineTo(0,i%4?102:83);q.fill()
 }
 }else if(kind==='wick'){
 // Deckled edges, folded corner, vermilion talisman and stamped seal.
 q.fillStyle='#ffe6a2';q.beginPath();q.moveTo(64,6);q.lineTo(166,6);q.lineTo(194,36);q.lineTo(190,238)
 for(let i=0;i<=12;i++)q.lineTo(190-i*11,248-i%3*6)
 q.fill();q.fillStyle='#c49869';q.fillRect(164,10,21,28)
 q.strokeStyle='#ac5a24';q.lineWidth=5;q.strokeRect(76,22,102,202)
 q.lineWidth=12;q.strokeStyle='#982412';q.beginPath()
 for(let [x,y] of [[90,60],[158,52],[103,119],[162,92],[129,165],[130,74],[98,150],[162,148]])q.lineTo(x,y)
 q.stroke();q.fillStyle='#b7311b';q.fillRect(111,180,33,29)
 }else circle(121,12)
 let map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace
 const mesh=batch(plane,new T.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false,fog:false,map}),96)
 mesh.renderOrder=order
 return mesh
 }
 const ink=make('wick',1),disc=make('seal',2),bar=make('rail',2),ring=make('ring',3),edge=make('edge',3)
 let obj=new T.Object3D(),c=new T.Color()
 function stamp(m,x,z,w,h,yaw,color){
 if(m.count>=96)return
 obj.position.set(x,.032,z);obj.rotation.y=yaw;obj.scale.set(w,1,h)
 obj.updateMatrix();m.setMatrixAt(m.count,obj.matrix);m.setColorAt(m.count++,c.set(color))
 }
 function draw(g,cb){
 function danger(x,z,r,f,X,Z){
 let color=cb?0xffda14:f>.7?0xff273e:0xff5266
 const travel=1-f*.97,inner=cb?0xffffff:0xffebbc
 if(X==null){
 stamp(disc,x,z,r*2,r*2,0,color)
 stamp(ring,x,z,r*2*travel,r*2*travel,0,inner)
 }else{
 let w=Math.hypot(X-x,Z-z),a=-Math.atan2(Z-z,X-x)
 stamp(bar,(x+X)/2,(z+Z)/2,w,r*2,a,color)
 stamp(edge,(x+X)/2,(z+Z)/2,w,r*2*travel,a,inner)
 }
 }
 for(let p of g.oil)stamp(ink,p.x,p.z,1.21,1.23,1.57-p.a+.26*Math.sin(p.x*8+p.z*5),p.life<1?0xab875d:0xffffff)
 for(let p of g.traps)danger(p.x,p.z,p.r,1-p.life/p.d,p.X,p.Z)
 for(let e of g.en)if(e.windup>0)danger(-16,e.charge,1.6,1-e.windup/1.55,16,e.charge)
 if(g.mode===1&&g.t%30>21)danger(-16,0,1.6,Math.min(.99,(g.t%30-21)/5),16,0)
 }
 return {draw,meshes:[ink,disc,bar,ring,edge]}
}
