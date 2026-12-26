// Static geometry is batched in world units. There is one vertex palette per surface.
import * as T from './three.core.js'
const vec=new T.Vector3(),col=new T.Color(),rot=new T.Euler(),q=new T.Quaternion(),m=new T.Matrix4(),size=new T.Vector3(),pos=new T.Vector3()
let shapes={}
export function batch(root,material){
 let mids=[],coords=[],colors=[],normals=[],uv=[],idx=[]
 const obj={emit(g,x,y,z,w,h,d,c,rz=0,ry=0,rx=0){
 let offset=coords.length/3,a=g.attributes
 if(rz.isQuaternion)q.copy(rz);else q.setFromEuler(rot.set(rx,ry,rz,'YXZ'))
 m.compose(pos.set(x,y,z),q,size.set(w,h,d));col.set(c)
 for(let i=0;i<a.position.count;i++){
 vec.fromBufferAttribute(a.position,i).applyMatrix4(m);coords.push(vec.x,vec.y,vec.z)
 vec.fromBufferAttribute(a.normal,i).applyQuaternion(q);normals.push(vec.x,vec.y,vec.z)
 colors.push(col.r,col.g,col.b);if(material.isMeshBasicMaterial)mids.push(x,y,z);uv.push(a.uv.getX(i)*w,a.uv.getY(i)*h)
 }
 if(g.index)for(let i of g.index.array)idx.push(offset+i);else for(let i=0;i<a.position.count;i++)idx.push(offset+i)
 },box(...v){obj.emit(shapes.box??=new T.BoxGeometry(),...v)},
 cone(x,y,z,b,t,h,c,n=10,rz=0,ry=0,rx=0){obj.emit(shapes['c'+n+'_'+(t/b).toFixed(2)]??=new T.CylinderGeometry(t/b,1,1,n),x,y,z,b,h,b,c,rz,ry,rx)},
 beam(x,y,z,X,Y,Z,w,c,d=w){let a=new T.Vector3(X-x,Y-y,Z-z);obj.box((x+X)/2,(y+Y)/2,(z+Z)/2,w,a.length(),d,c,new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),a.normalize()))},
 finish(shadow=true){
 let g=new T.BufferGeometry()
 for(let [key,v,n] of [['position',coords,3],['normal',normals,3],['color',colors,3],['uv',uv,2],...(mids.length?[['mid',mids,3]]:[])])g.setAttribute(key,new T.Float32BufferAttribute(v,n))
 g.setIndex(idx);let mesh=new T.Mesh(g,material);mesh.castShadow=shadow;mesh.receiveShadow=true;root.add(mesh)
 mids=[];coords=[];colors=[];normals=[];uv=[];idx=[];return mesh
 }}
 return obj
}
export const paper=0xecf3fb,oak=0x563931,wood=0x805442,iron=0x2e353f,slate=0x405766,brick=0x914b3b,copper=0x44766f
export function town(root,mat,glow,random,glint,smoke,wheels,quality){
 let R=random,P=a=>a[Math.floor(R()*a.length)],A=batch(root,mat),{box,cone,beam}=A,W=batch(root,glow)
 const roofs=[slate,brick,0x593936,0x515e6c,copper,0x78403a],walls=[0xbd9277,0xc2aca0,0x975849,0xf0ddbd,0xa27159,0x9296a1,0xcc9164]
 function house(x,y,z,w,h,d,level=1,style=-1,lit=W){
 let c=P(walls),cap=P(roofs),e=y+h,H=w*(.4+R()*.32),bright=R()>.35,trim=R()<.5?oak:0x594c49
 if(style>=0){cap=roofs[style];c=walls[style];H=w*.55}
 let a=Math.atan2(H,w/2),span=Math.hypot(w/2,H)
 box(x,y+h/2,z,w,h,d,c)
 for(let j of [-1,1]){
 box(x+j*w/4,e+H/2,z,span+.58,.34,d+.75,cap,-j*a)
 box(x+j*(w/4+.03),e+H/2+.22,z,span+.64,.22,d+.8,paper,-j*a)
 }
 if(!level)return
 let front=z+d/2
 box(x,e-.24,z,w+.25,.32,d+.24,trim)
 box(x,y+.35,z,w+.17,.7,d+.15,slate)
 for(let k=0;k<16;k++)box(x,e+H*(k+.5)/16,z,w*(1-(k+1)/16),H/16+.01,d,trim)
 for(let j of [-1,1]){
 box(x+j*(w/2-.12),y+h/2,front,.18,h,.22,trim)
 beam(x,e+H+.09,front+.44,x+j*(w*.5+.24),e-.19,front+.44,.2,trim)
 if(level===2)for(let k=0;k<7;k++)cone(x+j*(w/2+.2),e-.26,z+d*(R()-.5),.014,.054,.2+R()*.74,0xb9d4ee,4)
 }
 let cols=Math.max(2,Math.floor(w/2)),rows=Math.max(1,Math.floor(h/2.7))
 function window(X,Y,Z,side=0,litUp=true){
 const b=(u,v,t,W,H,D,c,o=A)=>o.box(X+u*(1-side)+side*t,Y+v,Z+side*u+t*(1-side),side?D:W,H,side?W:D,c)
 b(0,0,.025,1.13,1.68,.12,trim)
 b(0,0,.108,.72,1.2,.06,litUp?P([0xff9952,0xffcc76,0xffdb97,0xffa960]):0x263446,litUp?lit:A)
 if(litUp&&!side&&level===2)lit.panes?.push([X,Y,Z])
 if(level>1){
 b(0,0,.16,.055,1.35,.05,trim);b(0,.24,.16,.9,.065,.05,trim)
 b(0,-.71,.16,1.22,.13,.39,paper)
 if(!side){
 b(0,-.21,.162,.88,.042,.05,trim)
 b(0,.77,.18,1.28,.12,.39,wood)
 b(0,.86,.2,1.31,.088,.44,paper)
 if(quality&&Math.abs(X)<34&&Math.abs(Z)<26)for(let f=0;f<3;f++){
 let len=.13+.23*Math.abs(Math.sin(X*7+Y*11+f*2))
 A.cone(X-.53+f*.16,Y+.75-len/2,Z+.37,.007,.041,len,0xd3edff,5)
 }
 }
 for(let j of [-1,1])b(j*.67,0,.07,.27,1.44,.08,cap)
 }
 }
 for(let k=0;k<rows;k++){
 let Y=y+(k+.55)*h/rows
 if(k)box(x,y+k*h/rows,front,w,.17,.2,trim)
 for(let j=0;j<cols;j++){
 let X=x+w*((j+.5)/cols-.5)
 if(!k&&j===Math.floor(cols/2)){
 box(X,y+1.16,front+.09,1.36,2.32,.21,oak)
 box(X,y+2.42,front+.34,1.8,.18,.86,paper,0,0,.16)
 lit.box(X,y+1.84,front+.22,.64,.42,.04,0xffb654)
 }else window(X,Y,front,0,style>=0||bright&&R()>.26)
 }
 if(level===2||level===1&&Math.abs(z)<22)for(let j of [-1,1])for(let l=-1;l<=1;l++)window(x+j*w/2,Y,z+l*d*.32,1,j>0?R()<.7:R()<.5)
 }
 if(level===2||R()>.55){
 window(x,e+1.06,front,0,bright||style>=0)
 box(x-w*.29,e+H*.72,z-d*.23,.76,H*1.06,.76,brick)
 box(x-w*.29,e+H*1.25,z-d*.23,.96,.26,.94,trim)
 box(x-w*.29,e+H*1.25+.2,z-d*.23,1,.16,1,paper)
 if(level===2)smoke(x-w*.29,e+H*1.25+.35,z-d*.23,style)
 }
 if(level===2){
 for(let m of [-1,1]){
 beam(x,e+1.5,front+.09,x+m*w*.3,e,front+.09,.12,wood)
 beam(x+m*w*.42,e-.34,front+.11,x+m*w*.5,e+1,front+.11,.11,trim)
 }
 for(let l=1;l<5;l++)box(x,e+H*.81*l/5,front+.04,w*(1-l/6),.07,.13,wood)
 }
 if(level===2)for(let j of [-1,1]){
 box(x+j*w*.265,e+H*.49+.32,z,span*.9,.06,.11,paper,-j*a)
 if(w>6){
 let X=x+j*w*.36
 box(X,e+H*.35,z+1,1.23,1.35,1.46,trim);lit.box(X,e+H*.35,z+1.76,.7,.88,.08,0xffba68)
 box(X,e+H*.35+.79,z+1,1.64,.2,1.92,paper)
 }
 }
 return e+H
 }
 function fir(x,y,z,h,far=false){
 cone(x,y+h*.22,z,h*.035,h*.022,h*.44,oak,5)
 let n=far?4:7
 for(let j=0;j<n;j++){
 let Y=y+h*(.3+.66*j/n),w=h*(.215-.178*j/n)
 cone(x,Y,z,w*.78,.01,h*.29,0x173440,far?5:8,0,j*3)
 if(far||!quality){cone(x,Y+h*.05,z,w*.78,.012,h*.26,0xd5e1e9,6,0,j*3);continue}
 let count=8-j%3
 for(let k=0;k<count;k++){
 let a=j*2.31+k*6.28/count,R=w*(.67+random()*.56),u=Math.cos(a),v=Math.sin(a),Y1=Y-h*(.048+random()*.055)
 let p=new T.Vector3(-u*R,Y-Y1,-v*R)
 let q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),p.normalize())
 cone(x+u*R*.55,(Y+Y1)/2,z+v*R*.55,w*.114,w*.33,R*1.2,0x214344,6,q)
 cone(x+u*R*.55,(Y+Y1)/2+h*.03,z+v*R*.55,w*.108,w*.31,R*1.18,j%2?0xc9dae4:0xe3edf1,6,q)
 if(h>6&&z>-26&&Math.abs(x)<40)for(let side of [-1,1]){
 let t=side*.58+a,dx=Math.cos(t),dz=Math.sin(t)
 let r=new T.Vector3(-dx,.37,-dz).normalize(),tilt=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),r)
 let px=x+u*R*.64+dx*R*.26,pz=z+v*R*.64+dz*R*.26
 cone(px,Y1+.027*h,pz,w*.021,w*.152,R*.66,0x153038,5,tilt)
 cone(px,Y1+.047*h,pz,w*.02,w*.134,R*.67,0xd8e2e9,5,tilt)
 }
 }
 }
 cone(x,y+h*.965,z,h*.047,.01,h*.14,paper,6)
 }
 function tower(x,y,z,h,w=5,clock=false){
 box(x,y+h/2,z,w,h,w,0xb7a397)
 for(let j of [0,.4,.78,.97]){box(x,y+h*j,z,w*1.18,.62,w*1.18,slate);box(x,y+h*j+.38,z,w*1.21,.17,w*1.21,paper)}
 for(let i of [-1,1]){
 box(x+i*w*.46,y+h*.46,z+w*.51,.38,h*.91,.42,0x695a51)
 W.box(x+i*w*.2,y+h*.64,z+w*.51,.43,h*.18,.14,0xffb454)
 }
 if(clock){
 cone(x,y+h*.88,z+w*.54,w*.38,w*.38,.35,iron,28,0,0,Math.PI/2)
 W.cone(x,y+h*.88,z+w*.59,w*.31,w*.31,.31,0xffcb82,28,0,0,Math.PI/2)
 for(let j=0;j<12;j++)box(x+w*.25*Math.cos(j*.524),y+h*.88+w*.25*Math.sin(j*.524),z+w*.64,.13,.26,.17,iron,j*.524)
 for(let a of [.3,2.1])beam(x,y+h*.88,z+w*.65,x+w*.19*Math.cos(a),y+h*.88+w*.19*Math.sin(a),z+w*.65,.14,oak)
 }
 cone(x,y+h+w*.78,z,w*.96,w*.23,w*1.63,copper,4,0,.7854)
 cone(x,y+h+w*1.62,z,w*.29,w*.29,w*.52,oak,8)
 cone(x,y+h+w*2.22,z,w*.45,.01,w*.83,slate,8)
 cone(x,y+h+w*2.86,z,.06,.04,w*.68,0xa98142,6)
 }
 function lamp(x,y,z){
 cone(x,y+1.56,z,.088,.06,3.12,iron,6)
 cone(x,y+3.22,z,.24,.31,.7,0x71331d,4)
 W.box(x,y+3.26,z,.44,.55,.45,0xffdb85)
 cone(x,y+3.73,z,.5,.03,.39,iron,4,0,.785)
 glint(x,y+3.24,z,2.8,-1)
 }
 function mill(x,y,z){
 let o=new T.Group();o.position.set(x,y,z);root.add(o);wheels.push(o)
 let f=batch(o,mat)
 for(let k=0;k<4;k++){
 let a=k*1.571,s=Math.sin(a),c=Math.cos(a)
 f.box(-s*3,c*3,0,.18,6,.24,oak,a)
 f.box(-s*4+c*.62,c*4+s*.62,0,1.19,4,.13,0xe3ccb3,a)
 for(let j=0;j<6;j++)f.box(-s*(2+j*.72)+c*.6,c*(2+j*.72)+s*.6,.1,1.28,.07,.12,wood,a)
 }
 f.cone(0,0,0,.55,.45,.83,oak,10,0,0,Math.PI/2);f.finish()
 }
 return {A,W,house,fir,tower,lamp,mill}
}
