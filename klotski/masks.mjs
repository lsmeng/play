import * as T from 'three'
import {Carve,TAU,brass as G,bronze as B,ink as K,bone as I,red as R,jade as J,pearl as P,group,sheet,occlusion} from './sculpt.mjs'
import {w,h} from './rules.mjs'
const {sin,cos,abs,sqrt,exp,PI}=Math
export const names=['曹操','关羽','张飞','赵云','马超','黄忠','甲','乙','丙','丁']
export const enames=['Cao Cao','Guan Yu','Zhang Fei','Zhao Yun','Ma Chao','Huang Zhong','Guard I','Guard II','Guard III','Guard IV']
const colors=['#952112','#145444','#242430','#245172','#a34a12','#60405c','#725538','#81532b','#77502c','#81623e']
const tint=['cc2e16','2c9981','45505b','6cb7d4','f3982d','a25c7a','687f75','668183','758885','968369']
const silver='@d1dfd8'
function jewel(b,x,y,z,r,col=J,m=G){
 b.ring(m,x,y,z,r,.19*r)
 b.orb(col,x,y,z,r*.88,r*.88,r*.64,0,20)
}
function flame(b,x,y,z,size,c,d=1){
 const ps=[[0,0],[.12,.32],[-.05,.6],[.22,1]].map(([a,l])=>[x+a*size*d,y+l*size,z])
 b.ridge(c,ps,.21*size)
 b.ridge(G,ps.map(([x,y,z])=>[x,y,z+.022]),.055*size)
}
function sculpt(b,i){
 const skin=['f5dec0','c83a21','543331','f7cca2','de944e','cc8160','df9f64','ce7645','efba86','aa643b'][i],old=i===5,strong=i===2,young=i===3||i===4,sold=i>=6
 const hair=old?'dfd4b9':i===4?'652f1c':'302021',strand=old?'927b56':i===4?'a25024':'68432b'
 const m=i===3?silver:G,c=tint[i],brow=old?I:K
 let width=[.341,.301,.372,.299,.332,.329,.35,.375,.306,.333][i]
 function field(x,y){
  let a=abs(x),f=(X,Y,s,t)=>exp(-(((a-X)/s)**2+((y-Y)/t)**2))
  let z=.06+.154*sqrt(Math.max(0,1-(x/width)**2-(y/.45)**2))
  z+=.038*f(.195,-.09,.094,.067)-.046*f(.14,.015,.103,.051)+.035*f(.135,.09,.126,.055)
  z+=.075*f(0,-.02,.05,.15)+.092*f(0,-.118,.056,.051)+.055*f(.06,-.128,.04,.035)
  z+=.045*f(0,-.22,.14,.059)+.034*f(0,-.32,.105,.05)-.022*f(.105,-.18,.021,.064)
  return z+.00066*cos(237*(y-.73*x*x)+sin(x*32)*1.8+i)+.00056*sin(x*113-y*43+i)
 }
 let g=new T.PlaneGeometry(1,1,64,62),sh=[]
 for(let j=0;j<=62;j++)for(let l=0;l<=64;l++){
  let v=1-j/31,u=l/32-1,y=.44*v,x=width*u*Math.pow(Math.max(0,1-v*v),[.4,.37,.28,.54,.32,.44,.42,.29,.6,.32][i])*(1+Math.min(0,v)*[.21,.28,.05,.31,.15,.24,.25,0,.23,.07][i])
  g.attributes.position.setXYZ(j*65+l,x,y,field(x,y))
  sh.push((.65+.38*(1-u*u))*(.88+.12*cos(v*4)))
 }
 g.setAttribute('shade',new T.Float32BufferAttribute(sh,1));g.computeVertexNormals();b.put(g,skin)
 b.orb(hair,0,0,.048,width+.018,.42,.062,0,32)
 for(let d of [-1,1]){
  let path=a=>a.map(([x,y,z=.01])=>[x*d,y,field(x,y)+z])
  const ridge=(col,a,r,h=.56)=>b.ridge(col,path(a),r,h)
  b.orb(skin,.32*d,-.065,.095,.058,.106,.041,-.22*d)
  b.ring(m,.335*d,-.145,.123,.036,.009,1.3)
  // Vermilion lid, inset eye and swept ink.
  let tilt=[.33,.24,.17,.13,-.045,.19,.16,-.11,.27,.03][i],ey=[.024,.014,.044,.023,.031,.017,.024,.033,.021,.018][i]
  ridge(i===2?I:'9e251b',[[.021,.013],[.10,.055],[.195,.082],[.29,.12]],[.038,.009])
  b.orb(K,.143*d,.009,.209,.109,ey+.013,.025,tilt*d,24)
  b.orb(I,.142*d,.008,.22,.086,ey,.019,tilt*d,24)
  b.orb('42211a',.132*d,.003,.236,ey,ey,.009)
  b.orb(K,.132*d,.004,.241,ey*.72,ey*.95,.008)
  b.orb('fffce2',.132*d-.009,.014,.25,.006)
  b.ridge(K,[[.047*d,-.01,.231],[.116*d,ey*.92,.242],[.20*d,ey+.011,.23],[.282*d,.086,.187]],.011)
  let shape=[[.024,.048],[.105,.09],[.215,.119],[.309,.154]]
  if(strong)shape=[[.023,.041],[.108,.12],[.196,.139],[.285,.125],[.314,.21]]
  if(old||i===9)shape=[[.018,.084],[.12,.104],[.21,.09],[.31,.11]]
  if(i===1||i===8)shape=[[.015,.035],[.093,.083],[.198,.111],[.258,.162]]
  if(i===4||i===7)shape=[[.035,.063],[.145,.1],[.23,.08],[.295,.052]]
  if(i===3)shape=[[.036,.062],[.115,.082],[.197,.098],[.279,.113]]
  ridge(brow,shape,[strong?.058:young?.03:.042,.013],.75)
  ridge(strand,shape.map(([a,l])=>[a,l+.009,.031]),.004)
  ridge('873429',[[.03,-.144],[.059,-.136],[.076,-.144]],.009)
  ridge(i===2?'e6ccb1':'b96040',[[.083,-.14],[.118,-.17],[.154,-.251]],.007)
  if(i===0||i===1||i===3||strong){
   ridge(i===0?R:old?'783d2d':I,[[.117,-.051],[.207,-.05],[.276,.014]],[.005,.013])
   ridge(i===0?K:strong?I:'932e1d',[[.14,-.078],[.238,-.055],[.315,.041]],[.004,i===0?.027:.011])
   ridge(hair,[[.278,.169],[.30,-.013],[.271,-.115],[.246,-.209]],.031)
  }
  if(old||i===9){
   for(let j=0;j<3;j++)ridge('83432a',[[.139,-.034-j*.014],[.209,-.029-j*.02],[.269,-.006-j*.015]],.005)
   ridge(I,[[.26,.10],[.28,-.021],[.26,-.13],[.224,-.21]],.033)
  }
  if(i===3||i===8)ridge(R,[[.213,-.038],[.251,-.054],[.287,-.035]],.013)
  if(strong)ridge(K,[[.214,-.062],[.253,-.102],[.208,-.137],[.174,-.098]],.024)
  if(i===4||i===6)ridge('ae4d28',[[.171,-.093],[.203,-.117],[.232,-.155]],.009)
 }
 b.ridge('9b221b',[[-.115,-.242,.228],[-.036,-.22,.248],[0,-.225,.254],[.036,-.22,.248],[.115,-.242,.228]],.019)
 b.ridge('c54730',[[-.085,-.246,.227],[0,-.249,.247],[.085,-.246,.227]],.014)
 if(!young&&!sold){
  let len=i===1?.39:strong?.32:.365
  for(let k=-4;k<=4;k++){
   let x=k*.054,pts=[[x*1.16,-.184-abs(4-abs(k))*.022,.175],[x,-.32,.228-.27*abs(x)],[x*.86+.013,-.39,.212-.35*abs(x)],[x*.69+(strong?.041:-.039),-.28-len+abs(k)*.055,.132]]
   b.ridge(hair,pts,[.075,.031],.9)
   for(let s of [-1.4,0,1.4])b.ridge(strand,pts.map(([x,y,z],j)=>[x+.012*s,y,z+[.008,.054,.047,.002][j]]),.0046)
  }
  for(let d of [-1,1]){
   let line=[[.004*d,-.175,.285],[.079*d,-.187,.279],[.177*d,-.227,.251],[.237*d,strong?-.176:-.307,.216],[.269*d,strong?-.139:-.389,.162]]
   b.ridge(hair,line,[.052,.021],.86)
   for(let k=-1;k<=1;k++){
    b.ridge(k?strand:K,line.map(([x,y,z],n)=>[x,y+.011*k,z+[0,.037,.032,.018,0][n]]),.004)
   }
   if(strong)for(let j=0;j<3;j++)b.ring(hair,d*(.258-j*.046),-.217-j*.071,.216,.046,.021)
  }
 }else if(i===7||i===9){
  for(let d of [-1,1])b.ridge(i===7?K:'593420',[[0,-.183,.275],[.096*d,-.198,.266],[.174*d,i===7?-.163:-.263,.212]],i===7?.035:.026)
  if(i===9)b.ridge('452619',[[0,-.27,.242],[0,-.335,.229],[.03,-.457,.124]],.066)
 }else if(i===4)b.ridge(hair,[[-.159,-.222,.201],[0,-.19,.27],[.159,-.222,.201]],.015)
 // Crowns, helmets, headscarves
 if(!i){
  b.box("43221b",0,.367,.164,.604,.35,.197,.056)
  for(let j=-4;j<=4;j++)b.line(j%2===0?G:B,.009,[[j*.056,.31,.263],[j*.05,.518,.263]])
  b.box(R,0,.536,.185,.756,.066,.24,.015)
  b.box(m,0,.564,.19,.79,.025,.252,.01)
  for(let d of [-1,1]){
   b.ridge(R,[[.12*d,.25,.152],[.31*d,.353,.157],[.426*d,.464,.117]],.069)
   for(let k=0;k<5;k++)b.orb(k%2?I:G,.364*d,.501-k*.057,.289,.021)
  }
 }else if(i===1){
  for(let j=0;j<4;j++)b.orb(j%2?J:'125749',0,.215+j*.063,.114,.37-j*.023,.123,.15,(j%2?1:-1)*.21,32)
  b.orb(R,.22,.45,.133,.115,.084,.106)
 }else{
  b.orb(strong?K:sold?[J,B,'314864','842411'][i-6]:c,0,.232,.117,.369,.256,.153,0,32)
  for(let d of [-1,1]){
   for(let k=1;k<4;k++)b.line(k%2?m:B,.009,[[0,.474,.17],[d*.084*k,.376,.252-k*.018],[d*.113*k,.232,.282-k*.023]])
   if(!sold){
    let tip=i===3?.565:i===4?.53:.41
    for(let k=0;k<3;k++){
     let a=[[d*.235,.185,.19],[d*.347,.303-k*.049,.174],[d*(.39+k*.017),tip-k*.115,.122]]
     b.ridge(k%2?c:m,a,[.068,.016])
     b.ridge(k%2?m:B,a.map(([x,y,z])=>[x,y,z+.025]),.009)
    }
    jewel(b,d*.317,.186,.197,.049,c,m)
   }
  }
  if(i===6||i===8)flame(b,0,.381,.208,.166,i===6?R:P)
  if(i===7)b.box(B,0,.378,.245,.052,.271,.071,.017)
  if(i===9)b.orb(G,0,.452,.182,.056)
  if(!sold){
   if(i===4||strong)for(let d of [-1,1]){
    let horn=[[d*.12,.359,.216],[d*.199,.467,.227],[d*.293,.556,.151],[d*.308,.631,.122]]
    b.ridge(i===4?I:R,horn,.049)
    for(let k=-1;k<=1;k++)b.ridge(k===0?G:B,horn.map(([x,y,z],n)=>[x+k*.011,y,z+[0,.03,.027,0][n]]),.004)
   }
   if(i===3)for(let d=-2;d<=2;d++)flame(b,d*.041,.414,.18,.232-abs(d)*.034,d%2?R:'dd4725',d<0?-1:1)
   if(old)b.orb(R,0,.489,.129,.096,.102,.093)
  }
 }
 for(let d of [-1,1]){
  let band=[[0,.162,.274],[d*.138,.208,.28],[d*.268,.222,.245],[d*.367,.152,.149]]
  b.line(m,.027,band);b.line(inkColor(i),.011,band.map(([x,y,z])=>[x,y+.019,z+.016]))
  if(!sold)for(let k=0;k<5;k++)b.orb(I,(.087+k*.043)*d,.231+.022*sin(k*.74),.279-.003*k*k,.012)
 }
 jewel(b,0,.232,.303,sold?.044:.073,i===0||i===4?J:R,m)
 if(!sold){
  b.ridge(m,[[0,.105,.25],[-.035,.158,.27],[0,.211,.297]],.022)
  b.ridge(m,[[0,.105,.25],[.035,.158,.27],[0,.211,.297]],.022)
 }
}
function inkColor(i){return i===3?'224474':K}
// Separate free-standing miniature. Local +Y is up and +Z faces the player.
function figure(parent,i){
 let pivot=group(parent),head=group(pivot,0,.389,.045),a=new Carve(head,i*.213),b=new Carve(pivot,i*.312)
 let coat=colors[i],trim=tint[i],metal=i===3?silver:G,guard=i>=6,hair=i===5?'c3b895':'261b19'
 sculpt(a,i)
 // Nape, padded coif, segmented skull cap, binding and tassel.
 a.orb(hair,0,.016,-.066,.345,.39,.296,0,32)
 a.orb(i===1?'155845':coat,0,.222,-.056,.369,.27,.332,0,30)
 for(let j=-4;j<=4;j++){
  let u=j*.35
  const arc=[[0,.48,-.08],[.254*sin(u),.41,-.067-.256*cos(u)],[.37*sin(u),.24,-.061-.333*cos(u)],[.349*sin(u),.142,-.045-.319*cos(u)]]
  a.line(j%2?B:metal,.009,arc)
  a.ridge(hair,[[.311*sin(u),.18,-.09-.272*cos(u)],[.336*sin(u),-.063,-.086-.29*cos(u)],[.27*sin(u),-.274,-.082-.218*cos(u)],[.171*sin(u),-.44,-.23]],.062)
 }
 for(let j=0;j<2;j++)a.line(j?metal:trim,j?.012:.041,Array.from({length:19},(_,k)=>[.365*cos(k*PI/18),.16-.046*sin(k*PI/18)+.034*j,-.052-.318*sin(k*PI/18)]))
 if(!i){a.box('461b16',0,.384,-.09,.596,.31,.402,.052);a.box(R,0,.536,-.118,.756,.066,.386,.015);a.box(G,0,.564,-.118,.79,.025,.401,.01)}
 a.orb(trim,0,.092,-.38,.103,.068,.08)
 for(let j=-2;j<=2;j++)a.ridge(j===0?metal:trim,[[0,.1,-.37],[j*.047,-.057,-.407],[.086+j*.059,-.262,-.351],[.059+j*.052,-.431,-.349]],.034)
 head.scale.setScalar(.85);a.finish()
 b.orb(coat,0,-.246,0,.303,.407,.224,0,24)
 // Pleated mantle with metal hem, open at the front.
 let cape=new T.PlaneGeometry(1,1,48,18)
 for(let j=0;j<=18;j++)for(let k=0;k<=48;k++){
  let u=k/24-1,t=j/18,z=-.225-.078*t+.049*cos(u*16+t*2)*(.2+t)+.11*u*u
  cape.attributes.position.setXYZ(j*49+k,u*(.26+.19*t)+.045*t*sin(i),.11-.884*t+.04*cos(u*7)*t,z)
 }
 cape.computeVertexNormals();b.put(cape,coat)
 for(let j of [16,18])b.line(j===18?metal:trim,.013,Array.from({length:49},(_,k)=>new T.Vector3().fromBufferAttribute(cape.attributes.position,j*49+k).toArray()),48)
 for(let d of [-1,1]){
  b.orb(K,d*.15,-.695,0,.112,.248,.114,-d*.08)
  b.orb('371e1a',d*.165,-.87,.065,.118,.087,.187)
  b.orb(B,d*.165,-.911,.056,.123,.042,.196)
  b.orb(coat,d*.146,-.555,0,.184,.214,.21,-d*.19)
  for(let j=0;j<3;j++){
   let x=d*(.131+j*.012),y=-.47-j*.085
   b.box(j%2?trim:coat,x,y,.156,.256,.139,.085,.033,d*.17)
   b.line(metal,.009,[[x-.109*d,y-.074,.195],[x+.118*d,y-.038,.195]])
  }
  b.orb(coat,d*.303,-.172,0,.132,.213,.152,d*.12)
  for(let j=0;j<3;j++){
   b.orb(j===2?trim:coat,d*(.328-.013*j),-.13+.063*j,.026,.143,.101,.174,d*.27)
   b.line(metal,.011,[[.221*d,-.18+.063*j,.136],[.345*d,-.173+.063*j,.202],[.454*d,-.107+.063*j,.097]])
  }
  let x=d*(d<0?.336:.168),y=d<0?-.314:-.249
  b.line(coat,.103,[[d*.33,-.209,.037],[x,y,.248]])
  b.orb(B,x,y,.232,.111,.112,.097)
  b.orb('d89359',x,y,.324,.085,.092,.079)
  for(let j=-1;j<=2;j++)b.orb('e4a562',x,y+.031*j,.378,.064,.02,.031)
  b.line(metal,.018,[[.201*d,.053,.155],[.227*d,-.076,.182],[0,-.306,.21]])
 }
 b.box('3d1913',0,-.37,.18,.519,.103,.086,.032)
 jewel(b,0,-.37,.237,.078,trim,metal)
 if(!guard){
  let x=-.336
  b.line('#5a2615',.024,[[x,-.84,.366],[x,.39,.366]])
  for(let j=0;j<7;j++)b.line(j%2?metal:B,.028,[[x,-.19+j*.031,.366],[x,-.16+j*.031,.366]])
  if(i===5)b.line(G,.024,[[x,-.73,.38],[x-.095,-.25,.42],[x,.31,.38]])
  else if(!i)b.box(G,x,.14,.365,.094,.45,.047,.023)
  else {
   b.ridge(silver,[[x,.15,.36],[x-.041,.298,.354],[x-(i===1?.1:.012),.49,.355],[x-.067,.63,.36]],i===1?.103:.056,1)
   b.orb(metal,x,.147,.36,.058,.039,.058)
   for(let j=0;j<3;j++)b.ridge(R,[[x,.127,.36],[x-.058,.11,.38],[x-.114,.015+j*.02,.357]],.019)
  }
 }else{
  b.disk(coat,-.272,-.357,.393,.194,.053,.182,16);b.ring(metal,-.272,-.357,.418,.167,.016);jewel(b,-.272,-.357,.421,.067,R)
 }
 for(let j=-3;j<=3;j++){
  let x=j*.043
  b.ridge(j%2?B:metal,[[x,-.144,.19],[x,-.181,.234],[x,-.265+.011*abs(j),.214]],.014)
  b.orb(metal,x,-.32,.219,.009)
 }
 b.finish();return {pivot,head}
}
export function pieces(scene){
 
 return names.map((name,i)=>{
  let root=group(scene),base=group(root),b=new Carve(base,.137*i),W=w[i]-.044,H=h[i]-.044
  let mat=colors[i],large=i===0,s=i>=6
  occlusion(root,0,0,.014,W*1.25,H*1.25)
  b.box('#341b14',0,0,.069,W-.024,H-.024,.11,.035)
  b.box(B,0,0,.109,W,H,.062,.028)
  b.box(mat,0,0,.19,W,H,.158,.051)
  b.box(G,0,0,.252,W-.078,H-.078,.052,.026)
  b.box(mat,0,0,.265,W-.099,H-.099,.064,.03)
  b.box('#3a2019',0,0,.293,W-.153,H-.153,.029,.013)
  b.box(mat,0,0,.299,W-.175,H-.175,.027,.013)
  for(let d of [-1,1])for(let e of [-1,1]){
   let x=d*(W/2-.101),y=e*(H/2-.101)
   b.orb(G,x,y,.32,.033,.033,.019)
   for(let t=0;t<2;t++){
    let X=x-d*t*.04,Y=y-e*t*.04,u=(s?.12:.203)-t*.03
    b.line(t?B:G,.009,[[X-d*u,Y,.317],[X,Y,.317]])
    b.line(t?B:G,.009,[[X,Y-e*u,.317],[X,Y,.317]])
   }
  }
  if(!s){
   for(let d of [-1,1])for(let e of [-1,1]){
    if(i===1||large&&d>0&&e<0||i>=2&&e<0)continue
    let x=d*(large?.631:i===1?.617:.271),y=e*(large?.613:i===1?.146:.628)
    let f=large?.234:i===1?.171:.082
    for(let j=0;j<2;j++){
     let pts=[]
     for(let k=0;k<=17;k++){
      let a=TAU*k/14,t=(.048+k*.028)*f
      pts.push([x+d*(cos(a)*t-.36*j*f),y+e*(sin(a)*t-.5*j*f),.327])
     }
     pts.push([x-d*f*(.52+j*.24),y+e*f*(.67-j*.66),.326])
     b.line(j?B:G,f*.043,pts,26)
    }
    if(large&&e>0)for(let j=0;j<4;j++){
     let px=d*(.516+.047*j)
     b.ridge(j%2?B:tint[i],[[px*.82,y*.27,.326],[px,y*.47,.355],[px+d*.09,y*.77,.325]],.044)
    }
   }
  }
  if(i===1){
   // Inlaid crescent blade and bound haft, kept clear of Guan Yu's face.
   b.line(B,.023,[[-.771,-.301,.347],[-.488,.116,.347]])
   b.line(G,.006,[[-.766,-.301,.369],[-.483,.116,.369]])
   for(let j=0;j<5;j++)b.line(G,.007,[[-.745+j*.012,-.216+j*.018,.362],[-.699+j*.012,-.249+j*.018,.362]])
   b.orb(G,-.773,-.298,.358,.034)
   b.ridge(silver,[[-.55,.02,.358],[-.498,.169,.362],[-.548,.272,.352],[-.662,.327,.343]],[.113,.016],.44)
   b.ridge('@6f786e',[[-.536,.059,.382],[-.523,.159,.395],[-.571,.261,.366],[-.645,.317,.35]],.029,.45)
   b.line(G,.012,[[-.559,.057,.381],[-.487,.182,.395],[-.532,.266,.375],[-.638,.322,.349]])
   b.ridge(G,[[-.641,.061,.355],[-.546,.067,.376],[-.445,-.04,.353]],.028)
   jewel(b,-.542,.055,.389,.031,R)
   for(let j=0;j<3;j++)b.ridge(j===1?G:R,[[-.562,.041,.359],[-.704,.026-j*.021,.366],[-.798,.067-j*.071,.346]],.013)
  }
  if(large){
   for(let e of [-1,1])for(let d of [-1,1]){
    let pts=[]
    for(let k=0;k<=24;k++){
     let a=TAU*(k/103+.011)
     pts.push([d*.752*cos(a),e*.755*sin(a),.319])
    }
    b.line(B,.011,pts,24)
    for(let j=0;j<6;j++){
     let a=(j+.5)*TAU/24
     b.box(G,d*.724*cos(a),e*.724*sin(a),.323,.026,.026,.011,0,d*e*a+.78)
    }
   }
  }
  b.finish()
  let {pivot,head}=figure(root,i)
  let size=s?.423:large?.929:i===1?.493:.78
  let seat=s?.016:large?0:i===1?.01:.096
  let px=i===1?.64:large?.693:s?.29:0,py=i===1?0:large?-.503:s?-.29:-.696
  let width=s?.181:i===1?.203:large?.267:.494,height=s?.185:i===1?.492:large?.613:.215
  let tag=group(root,px,py,.35),t=new Carve(tag)
  t.box(G,0,0,0,width+.035,height+.035,.039,.017)
  t.box(i===0?R:K,0,0,.016,width,height,.033,.014);t.finish()
  sheet(tag,0,0,.035,width,height,(ctx,W,H)=>{
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff2c7';ctx.font=Math.floor(Math.min(W,H)*.97)+'px Brush'
   if(W<H*.8)[...name].forEach((n,j)=>ctx.fillText(n,W/2,H*(.26+j*.46)))
   else ctx.fillText(name,W/2,H*.51)
  },192,true)
  return {root,pivot,base,tag,head,size,seat}
 })
}
