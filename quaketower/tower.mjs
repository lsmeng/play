import {Batch,T,V,tau} from './geom.mjs'
import {rng,h} from './sim.mjs'
const cream=0xffecd2,iron=0x485257,black=0x252d31,red=0xb54024,gold=0xffac24,copper=0xd67b30,brass=0xf2bb6a,sea=0x327a80
export function dimensions(l,i){
 let a=l.type==='spire'?8.6-(i>=l.n*.82?2.1:i>=l.n*.55?1.3:i>=l.n*.28?.6:0):l.type==='temple'?5-i*.47:l.type==='wood'?5.2:l.type==='school'?9:7
 return [a,l.type==='school'?4.6:a*.79]
}
export function floor(l,i){
 let {type,n}=l,[w,d]=dimensions(l,i),pag=type==='temple',wood=type==='wood',brick=type==='brick',clinic=type==='hospital'&&l.id===5,tall=type==='spire'||type==='glass',open=i+1===l.weak,top=i===n-1
 let b=new Batch(),R=rng(79+i*234+l.id),box=(...p)=>b.box(...p),link=(...p)=>b.link(...p)
 const post=pag?red:wood?0xad612e:tall?0xb8c7c4:0xebe2d1,band=pag?0x5e291b:wood?0xa75525:brick?0xcb8154:l.id===9?0x435d75:clinic?sea:type==='school'?0xcd602e:tall?0x33454c:cream
 // The top of each storey carries its slab and rooftop load.
 if(pag||wood)box(3,post,0,h-.19,0,2*w+.46,.36,2*d+.46)
 else{
  // Casting bays are separate meshes in the fracture spans. Top reinforcement runs through each bay.
  let widths=[-w-.23,-.37*w+.2*Math.sin(i),.24*w-.3*Math.cos(i),w+.23],depths=[-d-.23,-.31*d,.39*d,d+.23]
  for(let a=0;a<3;a++)for(let j=0;j<3;j++){
   let x=(widths[a+1]+widths[a])/2,z=(depths[j+1]+depths[j])/2,dx=widths[a+1]-widths[a],dz=depths[j+1]-depths[j]
   const P=[[widths[a],depths[j]],[widths[a+1],depths[j]],[widths[a+1],depths[j+1]],[widths[a],depths[j+1]]]
   const c=[x+.29*dx*Math.cos(7*i+3*a+j),z+.31*dz*Math.sin(11*i+a-3*j)]
   for(let u=0;u<4;u++)b.wedge(5,post,P[u],P[(u+1)%4],c,h-.19,.36)
   if(n<=10)for(let u of [-1,1]){
    box('m',0x714731,x,h-.12,z+u*.21*dz,dx+.28,.046,.052)
    box('m',0x594332,x+u*.19*dx,h-.28,z,.049,.053,dz+.28)
   }
  }
 }
 for(let a of [-1,1])for(let u of [-.75,-.25,.25,.75]){
  for(let [k,col,y,ext,t] of [['m',band,h-.3,.27,.18],['paint',black,h-.48,.14,.13]]){
   box(k,col,u*(w+ext),y,a*(d+ext-.18),.5*(w+ext),t,.36)
   box(k,col,a*(w+ext-.18),y,u*(d+ext),.36,t,.5*(d+ext))
  }
 }
 if(!open){
  for(let a of [-1,1])for(let z of [-1,1])box(5,0x51483a,a*.41*w,1.48,z*.4025*d,.82*w,2.96,.805*d)
  for(let t of [-1,1]){
   for(let a=-1;a<=1;a+=.5){
    let x=w*a*.69
    // equipment cabinets with heat sink fins
    if(l.cap&&a===.5){
     box('m',0xa7b9b6,x,.86,t*(d-1),1.15,1.7,.72)
     for(let u=0;u<6;u++)box('m',black,x,.65+u*.14,t*(d-.62),.86,.065,.05)
    }
   }
  }
 }
 for(let j=0;j<4;j++){
  let side=j%2,t=j<2?1:-1,A=side?d:w,D=side?w:d
  function face(k,c,x,y,z,a,b,e){if(side)box(k,c,(D+z)*t,y,x,e,b,a);else box(k,c,x,y,(D+z)*t,a,b,e)}
  let m=pag?4:wood?4:Math.ceil(A/(tall?1.23:1.78))*2,dx=2*A/m
  for(let k=0;k<=m;k++){
   let x=k*dx-A
   if(k===0||k===m||(!open&&k%2===0)||k===m/2){
    if(pag){
     let [xx,zz]=side?[D*t,x]:[x,D*t]
     b.add(4,0xdd4824,xx,1.5,zz,.36,3.04,.36,'rod')
     for(let u=0;u<3;u++){
      face(4,u%2?0x2f7969:brass,x,2.12+u*.22,.14+u*.16,.57+.34*u,.19,.67+.32*u)
      face(3,red,x,2.22+u*.22,.21+u*.22,.26,.12,1+u*.48)
     }
     face('m',brass,x,.16,0,.41,.3,.42)
    }else{
     let a=tall?.17:open?.42:wood?.35:.47
     face(wood?3:tall?'m':5,post,x,1.51,0,a,3.05,a)
     if(!tall){face(wood?4:'m',band,x,.26,.02,a+.09,.5,a+.11);face('m',iron,x,2.76,.01,a+.06,.15,a+.09)}
    }
   }
   if(open||k===m)continue
   x+=dx/2
   let lit=R()<(tall?.21:.54),sill=tall?.08:pag?.58:wood?.83:.77
   let c=new T.Color([0x83a5b0,0x79969c,0x58707e,0xadb5af,0x638a99][Math.floor(R()*5)]).multiplyScalar(.7+.5*i/n)
   if(!pag&&!wood&&n<=10){
    for(let a of [-1,1])for(let j of [-1,1])face('g',c,x+a*dx*.25,1.47+j*.735,-.21,dx*.5-.006,1.467,.095)
   }else face('g',c,x,1.47,-.21,dx-.018,2.94,.095)
   if(lit){
    let cc=[0xfddd94,0xf9a75e,0xe6b886,0xffe2a8,0xfff4cd][Math.floor(R()*5)]
    face('pane',cc,x,1.49+sill*.46,-.148,dx-.16,2.78-sill,.012)
    face('paint',0x4e3a31,x,1.25,-.115,.13,2.48,.08)
    face('m',iron,x-dx*.22,sill+.34,-.09,dx*.38,.67,.09)
    if(R()<.5)face('paint',0x9f7752,x,2.52,-.1,dx-.14,.52,.08)
   }
   face('m',black,x-dx*.5,1.48,-.1,.075,2.96,.19)
   face('m',tall?iron:post,x,2.42,-.06,dx,.09,.135)
   if(!tall){
    let knd=brick?0:wood||pag?3:5
    if(brick){
     // Staggered courses become separate chunks on impact. Keep window openings clear.
     const tones=[0xda7044,0xc95932,0xf08a56,0xc25638,0xec7543]
     for(let row=0;row<5;row++){
      const cells=3+(row%2),pitch=dx/cells
      for(let u=0;u<cells;u++)
       face(0,tones[(i+row*2+k+u*3)%5],x-dx/2+(u+.5)*pitch,row<3?(row+.5)*sill/3:2.66+(row-3)*.21,.014,pitch-.01,row<3?sill/3-.008:.204,.32)
     }
    }else face(knd,wood?0xd98341:pag?red:cream,x,sill/2,.012,dx,sill,.3)
    face('m',band,x,sill,.065,dx,.086,.34)
    if(wood)face(knd,0xa85b2b,x,2.77,0,dx,.42,.24)
    for(let a=1;a<(pag?8:wood?5:3);a++)face('paint',pag?red:wood?0x734328:iron,x-dx*.5+dx*a/(pag?8:wood?5:3),1.76,0,.056,2.05,.1)
    if(wood)for(let u=0;u<5;u++)face(3,0x994922,x,.18*u,.18,dx,.038,.05)
   }else{
    face('m',iron,x,.22,-.028,dx,.43,.12)
    if((k+2)%4===0)face('m',brass,x-dx/2,1.7,.17,.125,3.4,.39)
   }
  }
  if(pag){
   face(4,red,0,2.1,0,2*A,.29,.3)
   for(let k=-2;k<=2;k++)face('m',brass,k*A/2,.44,.65,.08,.86,.09)
   for(let u=0;u<2;u++)face(4,red,0,.41+u*.32,.65,2*A,.105,.1)
  }
  if(!open&&l.id===9){
   for(let v=0;v<9;v++)face('m',v%2?0x547387:iron,0,.88+v*.19,.34,2*A-.09,.124,.32)
   for(let v=-2;v<=2;v++)face('m',iron,v*A*.44,1.52,.51,.15,3.02,.16)
   face('lit',0x96def3,-A*.69,2.77,.54,A*.42,.055,.09)
  }
  if(!open&&type==='flat'){
   face(5,cream,0,.11,.64,2*A+.9,.22,1.19)
   for(let a=-A;a<A;a+=.41)face('m',iron,a,.62,1.13,.038,.9,.042)
   face('m',iron,0,1.07,1.13,2*A,.065,.065)
   face(5,cream,A-.7,2,.53,1.17,.64,.57)
   for(let u=0;u<5;u++)face('m',iron,A-.7,1.81+u*.09,.83,1,.04,.03)
  }
  if((clinic||type==='school')&&j===0){
   face('paint',band,0,2.82,.61,2*A*.98,.2,1.33)
   if(clinic&&top){
    face('paint',cream,0,1.72,1.52,2.19,2.12,.34)
    face('paint',sea,0,1.72,1.71,1.8,.57,.07);face('paint',sea,0,1.72,1.76,.57,1.82,.05)
   }
  }
 }
 if(!i&&!open&&type!=='spire'){
  let front=d+(type==='flat'?1.29:.49)
  box(wood||pag?3:'m',wood||pag?0x77351b:iron,0,1.23,front-.14,2.18,2.46,.62)
  for(let sign of [-1,1]){
   box(pag?4:'g',pag?0xf66239:0x91adbe,sign*.495,1.17,front+.19,.91,2.23,.095)
   if(pag){
    for(let u=0;u<4;u++)for(let v=0;v<6;v++)b.add('m',brass,sign*(.154+.21*u),.28+.356*v,front+.267,.078,.078,.08,'sphere')
    b.add('m',brass,.32*sign,1.24,front+.3,.216,.216,.116,'sphere')
   }
   box('m',brass,sign*.134,1.25,front+.29,.055,.64,.085)
   box('m',iron,sign*1.36,1.26,front+.57,.115,2.52,.12)
  }
  box('m',band,0,2.56,front+.45,3.36,.23,1.96)
  if(pag||wood){
   for(let j=-8;j<=8;j++)link('paint',iron,[j*.2,2.99,front-.45],[j*.2,2.68,front+1.51],.22,.19,'rod')
   for(let j of [-1,1])link(3,0xab703b,[1.36*j,1.78,front+.5],[j*1.36,2.5,front+1.16],.143)
  }
  box('lit',0xffcd89,0,2.43,front+.89,2.28,.044,.088)
  for(let j=0;j<3;j++)box(5,0xb4b4a8,0,-.11*j,front+.36+j*.26,3.2,.155,1.09)
 }
 if(pag||wood&&top){
  // Four rising eaves, separate tile ridges and brackets
  let ww=w+1.62,dd=d+1.62,high=top?3:1
  for(let j=0;j<4;j++){
   let side=j%2,t=j<2?1:-1,A=side?dd:ww,D=side?ww:dd
   function pt(a,r){let x=a*(A-r*D),z=(D-r*D)*t,y=h-.41+high*r+.78*(pag?1:0)*Math.abs(a)**5*(1-r)**2;return side?[z,y,x]:[x,y,z]}
   let max=top?Math.min(A/D,1):2.36/D
   for(let a=-1;a<1;a+=.037){
    let p=pt(a,0),q=pt(a,max)
    link(5,R()>.5?0x52636b:0x54656d,p,q,.51,.24)
    let cap1=p.slice(),cap2=q.slice()
    cap1[1]+=.14;cap2[1]+=.14
    link('m',0x778486,cap1,cap2,.125,.125,'rod')
    
    if(wood){
     for(let u=1;u<10;u++){
      let r=u*max/10
      let m=pt(a,r),n=pt(a+.039,r);m[1]+=.121;n[1]+=.121
      link('paint',0x283540,m,n,.039,.055)
     }
    }
    link(4,pag?red:0x683521,pt(a,0),pt(a+.04,0),.34)
    b.add('m',brass,...p,.137,.137,.137,'sphere')
   }
   link('m',brass,pt(-1,0),pt(-1,max),.28)
   if(pag){let [x,y,z]=pt(-1,0);b.add('m',brass,x,y-.35,z,.26,.45,.26,'rod')}
  }
  if(top){
   box('m',iron,0,h+high-.32,0,(ww-dd)*2+.52,.43,.56)
   if(wood){
    box(0,0xfba376,-2.5,h+2.16,-1.75,1.02,3.69,.97)
    box(5,0xd29566,-2.5,h+3.88,-1.75,1.19,.18,1.19)
    b.add('m',black,-2.5,h+4.14,-1.75,.61,.48,.61,'rod')
   }
   if(pag)for(let j=0;j<8;j++)b.add('m',brass,0,h+high+j*.29,0,1.1-j*.13,.32,1.1-j*.13,'rod')
  }
 }else if(top){
  // Split parapets and screed at expansion joints.
  for(let a=0;a<5;a++)for(let j=0;j<4;j++){
   const x=-w+a*w*.4,z=-d+j*d*.5
   const A=[x,z],B=[x+w*.4,z],C=[x+w*.4,z+d*.5],D=[x,z+d*.5]
   b.wedge(5,0x98978d,A,B,C,h+.12,.21)
   b.wedge(5,0x98978d,A,C,D,h+.12,.21)
  }
  for(let t of [-1,1]){
   for(let u=-.8;u<1;u+=.4){
    box(5,post,t*w,h+.36,u*d,.17,.67,.4*d)
    box(5,post,u*w,h+.36,t*d,.4*w,.67,.17)
   }
   for(let j=-1;j<=1;j++){
    let x=2.45*j,z=t*d*.58
    box('m',0x99a4a6,x,h+.76,z,2.1,1.02,1.8)
    b.add('m',black,x,h+1.29,z,1.58,.09,1.58,'rod')
    for(let u=0;u<9;u++)box('m',edgeColor,x,h+1.35,z+(u-4)*.143,1.55,.04,.04)
   }
  }
  box(5,band,0,h+1.04,0,1.16*w,2.06,2.85)
  if(tall){
   for(let j=0;j<5;j++)box('m',j%2?iron:edgeColor,0,h+2+j*.63,0,w*(1-j*.13),.72,d*(1-j*.16))
   for(let t of [-1,1]){
    let high=type==='spire'?t===1?12:8:7
    link('m',cream,[t*1.46,h,0],[t*1.46,h+high,0],.22)
    for(let u of [-1,1])link('m',iron,[t*1.46,h+high*.78,0],[t*w*.76,h,u*d*.75],.069)
    b.add('lit',0xff4625,t*1.46,h+high,0,.42,.45,.42,'sphere')
   }
  }
 }
 return b.finish()
}
const edgeColor=0xc6c9bf
export function retrofit(l,i,j){
 let b=new Batch(),[w,d]=dimensions(l,Math.max(i,0)),box=(...a)=>b.box(...a),link=(...a)=>b.link(...a)
 for(let t of [-1,1])for(let a of (i<0?[-1,0,1]:[-1,1])){
  if(i<0){
   let x=a*w*.95,z=t*d*.98
   box('m',iron,x,-1.81,z,2.09,.2,2.09)
   box('m',black,x,-1.924,z,2.32,.06,2.32)
   for(let k=0;k<7;k++)b.add('m',k%2===0?0xffbe25:black,x,-1.68+.205*k,z,k%2?1.38:1.59,.21,k%2?1.38:1.59,'rod')
   continue
  }
  let z=t*(d+(l.type==='flat'?1.44:l.type==='temple'?2.04:.57)),p=[a*w,.1,z],q=[a*w*.24,3.26,z]
  if(j===3){
   box(5,0xb6c6bf,a*w*.58,h/2,z,w*.66,h,.54)
   for(let u=-1;u<=1;u++)box('paint',sea,a*w*.58+u*w*.27,h/2,z+.29*t,.09,h,.06)
  }else if(j===2||j===4){
   link('m',cream,p,q,.19)
   if(j===2){
    link('paint',gold,p,q,.26,.23)
    link('paint',gold,[a*w*.24,.1,z+.11*t],[a*w,3.26,z+.11*t],.26,.22)
   }else{
    link('m',edgeColor,p,q,.27,.27,'rod')
    link('paint',0xf25022,p,[a*w*.54,2.02,z],.49,.49,'rod')
    link('paint',gold,[a*w*.57,1.89,z],[a*w*.51,2.14,z],.55,.55,'rod')
   }
  }
  if(j>0){
   box('m',iron,a*w*.24,1.7,z,.18,h,.24)
   box('m',iron,a*w*.5,.11,z,w,.195,.31)
   for(let y of [.23,3.17]){
    box('m',iron,a*w*.24,y,z,.57,.4,.35)
    box('m',iron,a*w*.59,y,t*(Math.abs(z)+d-.4)/2,w*.81,.17,Math.abs(z)-d+.42)
    for(let k of [-1,1])b.add('m',brass,a*w*.24+.18*k,y,z+t*.184,.073,.076,.047,'sphere')
   }
   box('m',j===1?copper:iron,a*w,1.7,z,.32,h,.32)
   box('paint',j===1?gold:iron,a*w*.5,h-.14,z,w,.25,.31)
   for(let y of [.22,3.12])box('m',brass,a*w,y,z,.5,.33,.48)
  }
 }
 return b.finish()
}
export function cracks(l,i){
 let b=new Batch(),[w,d]=dimensions(l,i),R=rng(i+336)
 for(let j of [-1,1])for(let side of [0,1]){
  let a=side?d:w,f=side?w:d
  const point=(x,y)=>side?[j*(f+.26),y,x]:[x,y,j*(f+.26)]
  for(let q of [-1,1]){
   let x=q*a*.66,y=.02
   for(let k=0;k<7;k++){
    let xx=x+(R()-.5)*.37-q*.21,yy=y+.39*R()+.124
    b.link('paint',0x281e17,point(x,y),point(xx,yy),.049,.059)
    if(k%3===0)b.link('paint',0x2b2926,point(x,y),point(x+.26*q,y+.17),.034)
    x=xx;y=yy
   }
  }
 }
 return b.finish()
}
