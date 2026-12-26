import {T,V,group,box,ell,form,rod,wire,surface,batch,mat,rnd,srand,PI,sin,cos,abs,min,max,canvas} from './geo.mjs'
const palettes=[['#126352','#b31e12','#243740','#d09b53'],['#e2daca','#326aaa','#617b93','#b38748'],['#b72526','#f2b44c','#352635','#f1ad5e'],['#305578','#24202b','#45435a','#da9041'],['#81362b','#272832','#393c42','#c49a69'],['#435452','#8a2723','#3d3935','#d4a161'],['#313649','#621621','#29343c','#daac6e'],['#a48355','#353138','#42483f','#efbc6e'],['#66121b','#b21b16','#302635','#ffc064']]
function plaque(g,m,rim,x,y,z,w,h,s){
 let o=box(g,m,x,y,z,w,h,.015);o.rotation.y=s
 let l=box(g,rim,x,y-h*.46,z,w*.9,.007,.018);l.rotation.y=s
}
function blade(g,type,gold,dark,red,steel){
 let m=mat('#effbff','blade',{metalness:.55,roughness:.22}),len=[1.47,1.63,1.17,1.41][type],pole=type!==2
 rod(g,dark,[0,pole?-.85:-.25,0],[0,pole?.94:.21,0],.024,.021,12)
 for(let y of (pole?[-.85,-.76,-.53,-.28,.12,.2,.67,.75,.93]:[-.26,.13,.17]))rod(g,gold,[0,y,0],[0,y+.052,0],.032,.031)
 ell(g,gold,0,pole?-.84:-.26,0,.046,.063,.046)
 for(let k=0;k<21;k++){
 let y=-.485+k*.026
 if(pole||y>-.245)rod(g,k%5?dark:gold,[0,y,0],[0,y+.017,0],.026,.026)
 }
 if(pole)for(let j=0;j<11;j++){
 let y=-.636+j*.115
 rod(g,dark,[0,y,0],[0,y+.011,0],.026,.026)
 }
 let a=pole?.9:.17
 const outlines=[
 [[0,0,.032],[.07,0,.045],[.115,-.026,.097],[.145,.014,.077],[.21,.023,.109],[.34,.02,.135],[.46,-.029,.114],[.577,-.113,.066],[.64,-.224,.002]],
 [[0,0,.025],[.16,0,.066],[.22,0,.082],[.54,0,.037],[.77,0,.001]],
 [[0,0,.037],[.2,0,.06],[.72,-.043,.055],[.9,-.014,.042],[1.04,-.037,.001]],
 [[0,0,.042],[.11,.009,.049],[.144,-.045,.132],[.2,-.003,.082],[.38,-.012,.064],[.61,-.038,.003]]][type]
 for(let sign of [-1,1]){
 let pts=outlines.map(([y,x,w])=>[x+w,a+y,0])
 for(let j of [-1,1])surface(g,j===-1?steel:mat("#6c899b","blueSteel",{roughness:.32,metalness:.73}),3,outlines.length-1,(u,v)=>{let [y,x,w]=outlines[Math.round(v*(outlines.length-1))];return [x+j*w*u,a+y,sign*.036*(1-u*u)]})
 wire(g,m,pts,.005)
 surface(g,m,1,outlines.length-1,(u,v)=>{let [y,x,w]=outlines[Math.round(v*(outlines.length-1))];return [x+w*(.8+.2*u),a+y,sign*.017*(1-u)]})
 if(!type||type===3)wire(g,gold,outlines.map(([y,x,w])=>[x-w*.4,a+y,sign*.02]),.007)
 wire(g,gold,[[0,a,0],[sign*.075,a+.02,0],[sign*.123,a+(pole?.115:-.022),0]],.017)
 if(pole)for(let j=0;j<11;j++){
 let b=rnd(-.04,.04)
 wire(g,j%5?red:dark,[[0,a-.03,0],[-.08,a-.081+b*.3,sign*.012],[-.22,a-.088+b,sign*.034],[-.29-.076*cos(j),a-.138+b*1.47,sign*.042]],.004)
 }
 }
 ell(g,gold,0,a,0,.068,.064,.05)
 if(!pole)wire(g,gold,Array.from({length:13},(_,i)=>[.045*sin(PI*i/6),-.295+.047*cos(PI*i/6),0]),.009)
}
export function warrior(parent,id,foe=-1){
 srand(id+771)
 let bare=foe===24||[0,2,6].includes(id),hostile=id>3,boss=id===8,type=hostile?[1,2,2,3,0,3,1,0,2,3,1,2,0,3,1,2,1,3,2,0,1,3,1,0,2,3,1,2,0,3,2,0,0,1,3][foe]:id
 const chapter=Math.floor(foe/5),raider=foe===2||foe===11,brute=foe===32||foe===6||foe===9||foe===17||foe===23
 const colors=[['#1c6478','#d79327','#2b4b5a'],['#571c36','#ad4550','#342631'],['#544331','#943518','#534441'],['#1d385d','#89b9db','#1d2c4a'],['#923421','#c6622e','#341f28'],['#445132','#7c332b','#4f492e'],['#1a2846','#813020','#1f2635'],['#ebe0b8','#356799','#837757'],['#2d4560','#692628','#31303c'],['#38615b','#a96424','#3c403b'],['#1f1926','#6a3d60','#2a2936'],['#23665b','#cfa255','#253834'],['#532b48','#bad2b9','#322832'],['#641c15','#f78439','#3e2d20'],['#d9d5b5','#347188','#29373b'],['#13677b','#c7decc','#213c43'],['#356b7d','#e45121','#212828'],['#172534','#d9b764','#323438'],['#611a28','#ed880e','#5c3029'],['#368cac','#b4f8de','#23404e']]
 const [c1,c2,c3,c4]=foe>=15?[...colors[foe-15],'#cb9357']:foe===11?['#e5e1dd','#5e799e','#1a314b','#bcd0d4']:foe===6?['#2b3445','#cd4038','#101727','#bf8058']:palettes[id],silk=mat(c1,6),red=mat(c2,6),armor=mat(c3,'scale',{roughness:.76,metalness:.27}),gold=mat(c4,'bronze',{roughness:.66}),black=mat('#191620',6),leather=mat('#47261c',4),steel=mat('#92a2ae'),rim=mat('#bc7b40'),hair=mat('#201821',6),skin=mat('#462a1b',5)
 let root=group(parent),body=group(root),tor=group(body),head=group(body,0,.643,0),weapon=group(body),legs=[],arms=[]
 const slim=id===2?.66:raider?.84:brute?1.18:id===0?1.11:id===6?.84:1
 form(tor,silk,[[-.36,.18,.31],[-.23,.175,.29],[-.03,.137,.19],[.16,.132,.19],[.32,.17,.23],[.47,.126,.21],[.53,.084,.088]],.065)
 form(tor,armor,[[.02,.146,.19],[.13,.162,.201],[.28,.185,.243],[.39,.17,.25],[.455,.13,.218],[.48,.128,.164]])
 for(let j=0;j<([6,2].includes(id)?2:6);j++){
 let y=.087+j*.055,w=.20+.05*sin(j*.4),d=.158+.03*sin(j*.52)
 for(let k=0;k<19;k++){
 let a=k*2*PI/19+j*.051
 plaque(tor,k%4===0?mat(c3,'scale'):armor,rim,sin(a)*d,y,cos(a)*w,.058,.051,a)
 }
 }
 for(let j=0;j<3;j++){
 let y=.043-j*.118
 form(tor,j?armor:leather,[[y-.098,.165+j*.027,.23+j*.046],[y,.152+j*.025,.208+j*.04]],.021)
 form(tor,gold,[[y-.1,.167+j*.027,.232+j*.046],[y-.088,.168+j*.027,.232+j*.046]])
 }
 for(let s of [-1,1]){
 wire(tor,leather,[[.04,.46,.13*s],[.156,.348,.154*s],[.18,.27,.091*s],[.16,.08,-.102*s]],.027)
 wire(tor,gold,[[0,.48,.14*s],[.164,.35,.157*s],[.201,.28,.085*s],[.179,.082,-.11*s]],.006)
 for(let j=0;j<([6,2].includes(id)?1:5);j++){
 let y=-.027-j*.065
 for(let k=-3;k<=3;k++){
 let x=k*(.045+j*.001),a=-s*x*1.57
 let z=s*(.237+j*.023-x*x*1.18)
 let p=box(tor,(j+k)%4?armor:leather,x,y,z,.046+.001*j,.076,.024);p.rotation.x=-s*.34;p.rotation.y=a
 box(tor,rim,x,y-.032,z+s*.018,.043+j*.001,.005,.009).rotation.y=a
 if(k%2===0)ell(tor,rim,x,y-.009,z+s*.015,.006,.005,.006)
 }
 }
 }
 for(let y of [.27,.015]){
 let r=y>.1?.074:.05
 ell(tor,gold,y>.1?.188:.171,y,0,.03,r,r)
 ell(tor,armor,y>.1?.208:.192,y,0,.021,r*.8,r*.8)
 for(let i=0;i<8;i++)ell(tor,gold,y>.1?.231:.218,y+sin(i*PI/4)*r*.52,cos(i*PI/4)*r*.52,.009,.017,.012,i*.4)
 }
 form(tor,red,[[.416,.125,.201],[.474,.127,.198],[.51,.096,.161],[.534,.089,.135]],.08)
 // helmet, layered aventail, brow, nose guard and cheek guards
 if(bare||foe===11||boss){
 let flesh=mat(id===0?'#c47450':'#e3a97e',5),wrap=boss?gold:foe===11?black:id===6?mat('#228b83',6):id===2?hair:silk
 ell(head,hair,-.033,.018,0,.115,.139,.12)
 form(head,flesh,[[-.124,.045,.041,.053],[-.091,.079,.069,.035],[-.038,.104,.104,.016],[.016,.115,.11,.01],[.094,.09,.096],[.12,.048,.047]])
 form(head,flesh,[[-.053,.026,.021,.12],[-.034,.03,.017,.125],[.027,.012,.013,.117]])
 for(let s of [-1,1]){
 ell(head,mat(id===0?'#b6573b':'#d4856b',5),.081,-.034,.071*s,.034,.024,.021)
 ell(head,flesh,-.005,-.018,s*.107,.026,.04,.017)
 ell(head,mat('#e7d3af',5),.114,.001,.041*s,.006,.006,.023,-.11)
 ell(head,hair,.119,.001,.038*s,.005,.006,.009,-.11)
 wire(head,hair,[[.12,.004,.017*s],[.115,.008,.04*s],[.101,.005,.071*s]],.003)
 wire(head,flesh,[[.109,-.014,.043*s],[.09,-.019,.072*s],[.062,-.031,.088*s]],.007)
 wire(head,hair,[[.123,.011,.018*s],[.111,.025,.049*s],[.084,.032,.088*s]],id===0?.009:.005)
 wire(head,hair,[[.012,.08,s*.11],[.032,.02,s*.108],[.045,-.047,s*.099]],.011)
 if(id===2)ell(head,gold,.007,-.064,.115*s,.008,.016,.008)
 }
 wire(head,mat('#7e3224',5),[[.112,-.071,-.027],[.119,-.074,0],[.112,-.071,.027]],.004)
 form(head,wrap,[[.036,.151,.129,-.007],[.052,.159,.138,-.008],[.1,.139,.123,-.018],[.152,.076,.069,-.034],[.158,0,0,-.04]],.024)
 for(let i=0;i<4;i++)wire(head,wrap,[[.14,.048+.015*i,0],[.05,.056+.016*i,.126],[-.13,.027+.02*i,.076]],.009)
 ell(head,wrap,-.08,.154,0,.063,.073,.069)
 if(id===0){
 for(let j=-4;j<=4;j++){
 let z=j*.021,r=.034-.002*abs(j),x=.026*sin(j*3.8)
 let tuft=group(head,0,0,z)
 form(tuft,mat(j%3?'#221c1b':'#392822',6),[[-.514+abs(z)*1.35,.003,.002,.299+x],[-.349+abs(z),r,r*.45,.247+x],[-.212,.059,.019,.158+x*.54],[-.13,.084,.019,.11],[-.066,.058,.017,.067]],.07,14)
 }
 for(let s of [-1,1]){
 wire(head,hair,[[.136,-.058,0],[.135,-.078,.059*s],[.147,-.194,.077*s]],.014)
 for(let i=0;i<5;i++)wire(head,hair,[[.095,-.066,.078*s],[.151,-.197,s*(.079+i*.005)],[.23,-.356,s*(.059+.016*sin(i))],[.29,-.455+i*.013,s*.039]],.005)
 }
 }else if(id===2){
 for(let j=0;j<18;j++)wire(head,hair,[[-.092,.17,0],[-.18,.257,rnd(-.048,.048)],[-.34,.201,rnd(-.063,.063)],[-.46,.063,rnd(-.043,.043)],[-.61,-.104+rnd(-.072,.046),rnd(-.042,.042)]],.011)
 rod(head,gold,[-.14,.16,-.17],[-.09,.21,.157],.006,.008)
 ell(head,red,-.09,.21,.148,.033,.033,.027)
 }else if(!boss&&foe!==24)form(head,wrap,[[-.197,.071,.074,.039],[-.101,.131,.126,.025],[-.03,.134,.112,.022]])
 if(!boss)for(let j of [-1,1])surface(head,wrap,19,3,(u,v)=>[-.098-.53*u,.083+.061*sin(u*6+j)+.028*j+.042*v,.11*u*j+.026*v])
 }else{
 ell(head,skin,.028,.002,0,.112,.139,.104)
 ell(head,hair,-.046,.014,0,.107,.154,.134)
 form(head,armor,[[-.145,.146,.151,-.042],[-.05,.146,.154,-.02],[.02,.135,.14],[.13,.094,.103],[.17,.005,.005]])
 for(let j=0;j<3;j++)form(head,j===2?gold:armor,[[-.16+j*.054,.161,.169,-.06],[-.122+j*.054,.151,.16,-.06]])
 ell(head,skin,.115,-.015,0,.042,.075,.093)
 ell(head,skin,.158,-.033,0,.017,.043,.017)
 form(head,skin,[[-.128,.04,.04,.089],[-.083,.059,.064,.088],[-.031,.064,.08,.08]])
 for(let s of [-1,1]){
 let cheek=ell(head,armor,.089,-.061,.098*s,.067,.1,.033,.28);cheek.rotation.y=-s*.36
 wire(head,gold,[[.15,.029,s*.1],[.14,-.04,s*.096],[.116,-.138,s*.077]],.007)
 ell(head,mat('#fff4d9',5),.154,.002,s*.042,.005,.006,.026)
 wire(head,black,[[.164,.013,.012*s],[.151,.021,.051*s],[.131,.022,.08*s]],.006)
 ell(head,black,.16,.002,s*.043,.005,.009,.008)
 wire(head,gold,[[.164,.019,0],[.156,.034,.067*s],[.119,.045,.122*s]],.008)
 }
 for(let s of [-1,1])for(let i=0;i<4;i++){
 let x=-.091+.043*i
 wire(head,rim,[[x,.05,s*.145],[x-.022,-.035,s*.16],[x-.044,-.14,s*.163]],.006)
 }
 form(head,id===0?silk:armor,[[.028,.173,.154],[.075,.151,.145],[.128,.127,.117],[.18,.056,.049],[.182,0,0]],.021)
 form(head,gold,[[.024,.177,.157],[.039,.174,.155]])
 ell(head,gold,.155,.072,0,.026,.059,.036)
 ell(head,red,.176,.072,0,.011,.028,.017)
 if(id===5||id===3){
 for(let i=-10;i<=10;i++){
 let z=i*.008;wire(head,hair,[[.15,-.054,z],[.156,-.13,z*1.16],[.21,-.252,z],[.24+rnd(-.018,.02),-.43+abs(z)*2.4+rnd(-.022,.04),z*.42]],.009)
 }
 }else if(id!==1&&id!==8){
 form(head,armor,[[-.135,.074,.054,.064],[-.09,.091,.088,.075],[-.032,.089,.099,.069]])
 wire(head,gold,[[.161,.02,0],[.18,-.055,0],[.16,-.098,0]],.009)
 for(let i=0;i<3;i++)wire(head,rim,[[.14,-.055-i*.022,-.072],[.17-i*.006,-.045-i*.025,0],[.14,-.055-i*.022,.072]],.004)
 }
 ell(head,gold,0,.18,0,.057,.045,.055)
 for(let i=0;i<17;i++){
 let d=id===1?.54:.435
 wire(head,id===0?hair:red,[[0,.18,0],[-.084,.27,rnd(-.031,.031)],[-d*.48,.30+rnd(-.03,.02),rnd(-.065,.065)],[-d*(1+.18*cos(i)),.31-i*.012-(id===2?.38:.05),.04*sin(i)],[-d*(1.14+.27*cos(i)),.16-i*.009,.048*sin(i)]],.005)
 }
 if(foe===26||foe===30){
 // Bamboo rain hat, tied brim.
 form(head,mat('#ab7543',3),[[.086,.303,.35],[.103,.302,.346],[.249,.045,.054]])
 for(let j=0;j<12;j++){
 let t=j*PI/6
 rod(head,leather,[0,.254,0],[.297*cos(t),.103,.34*sin(t)],.006)
 }
 }
 if(foe===17)for(let s of [-1,1]){
 let f=boss?1.27:id===1?.41:.26
 wire(head,gold,[[.084,.075,s*.116],[.019,.17,s*.168],[-f*.33,.185+f*.44,s*.223],[-f,.22+f*.2,s*.404]],.015)
 if(boss)for(let j=0;j<6;j++)wire(head,red,[[.02,.17,s*.168],[-.48,.68-j*.02,s*.22],[-1,.71-j*.017,s*.34],[-1.44,.45-j*.035,s*.43]],.014)
 }
 for(let j=0;j<10;j++){
 let a=j*PI/5
 wire(head,id===0?silk:gold,[[.035*sin(a),.179,.035*cos(a)],[.119*sin(a),.127,.112*cos(a)],[.166*sin(a),.047,.15*cos(a)]],.0045)
 }
 }
 if(boss){
 form(head,gold,[[.061,.157,.139],[.132,.135,.12],[.18,.062,.07]])
 form(head,hair,[[.11,.113,.107],[.173,.066,.061],[.266,.043,.047]])
 for(let side of [-1,1]){
 let o=surface(head,red,32,4,(u,v)=>[-.044-u*1.16,.12+.36*sin(u*2.96)+u*.14+(v-.5)*.103*(1-u**6),side*(.11+.21*u)])
 wire(head,gold,Array.from({length:13},(_,i)=>[-.044-i/12*1.16,.12+.36*sin(i/12*2.96)+i/12*.14,side*(.117+.21*i/12)]),.007)
 for(let i=0;i<10;i++)ell(head,hair,-.09-i*.104,.14+.36*sin((i+.5)/10*2.96)+i/10*.14,side*(.125+.021*i),.019,.013,.011)
 }
 }
 if(id===2){
 for(let s of [-1,1]){
 wire(head,hair,[[.079,.104,s*.089],[.049,.014,s*.1],[.074,-.1,s*.091],[.117,-.2,s*.113]],.011)
 ell(head,red,.009,-.071,s*.116,.011,.023,.008)
 }
 for(let j=0;j<3;j++)form(tor,j===1?red:silk,[[-.459+j*.08,.199-j*.013,.36-j*.028],[-.32+j*.08,.171-j*.012,.29-j*.013]],.07)
 }
 if(foe===24){
 form(head,black,[[.09,.111,.109],[.28,.108,.1],[.348,.078,.098]])
 for(let h of [.173,.27,.342])form(head,gold,[[h,.11,.116],[h+.013,.11,.116]])
 rod(head,gold,[-.03,.202,-.184],[-.05,.236,.184],.007)
 for(let s of [-1,1])wire(head,hair,[[.095,-.049,.056*s],[.129,-.1,.047*s],[.139,-.14,.059*s]],.012)
 form(tor,silk,[[-.59,.247,.387],[-.369,.204,.321],[.04,.154,.229]],.052)
 form(tor,gold,[[-.591,.254,.398],[-.563,.254,.391]],.052)
 }
 if(!bare&&!boss)ell(head,black,-.01,-.077,0,.135,.135,.129)
 // Shadow-theatre outlines: feather screens, shoulder defenses, signal flags.
 if([18,19,20,25,33].includes(foe)){
 const count=foe===19?13:9
 for(let j=0;j<count;j++){
 const a=(j/(count-1)-.42)*1.63,L=(foe===19?1.17:.89)*(.91+.09*cos(5*a))
 const path=u=>[-.16-L*u*cos(a),.36+L*u*sin(a)+.13*u*u,-.06+.06*cos(j)]
 const p=path(1)
 surface(tor,j%3?robe():gold,10,4,(u,v)=>{
 const [x,y,z]=path(u)
 return [x+.086*(v-.5)*sin(a)*sin(PI*u),y+.19*(v-.5)*cos(a)*(1-u**6)*u*1.7,z+.05*sin(PI*v)]
 })
 function robe(){return j%2?silk:red}
 rod(tor,rim,path(.12),p,.012,.004)
 ell(tor,gold,...path(.85),.036,.025,.012,-a)
 }
 form(head,black,[[.10,.15,.15],[.29,.115,.102],[.35,.09,.081]])
 rod(head,gold,[-.21,.25,0],[.21,.25,0],.012)
 }
 if([4,9,16,21,23,29,32].includes(foe)){
 const scale=foe===32?1.34:foe===9?1.18:1
 for(let side of [-1,1]){
 for(let j=0;j<4;j++){
 const r=scale*(.29-j*.014),y=.48-j*.064
 ell(tor,j===0?gold:armor,-.053,y,side*.276,r,.098,.197)
 ell(tor,rim,-.053,y-.051,side*.276,r*.98,.033,.194)
 }
 if(foe===4||foe===9||foe===32)for(let j=0;j<3;j++){
 const x=-.25+.124*j
 rod(tor,foe===4?black:gold,[x,.49,side*.32],[x-.2,.87-.073*j,side*.43],.077,.002)
 }
 }
 if(foe===16||foe===21||foe===29||foe===32){
 const x=-.34,r=foe===21?.69:.54
 for(let k=0;k<4;k++)ell(tor,[rim,armor,gold,leather][k],x,.19,-.2-k*.013,(r-k*.052)*.83,r-k*.052,.094)
 ell(tor,gold,x,.19,-.38,.1,.1,.047)
 for(let j=0;j<13;j++)ell(tor,gold,x+.68*r*cos(j*.483),.19+.83*r*sin(j*.483),-.311,.018,.018,.02)
 }
 }
 if([3,8,13,15,17,22,34].includes(foe)){
 for(let side of [-1,1]){
 const x=side===1?-.43:-.71,y=side===1?1.28:1.03,z=.18*side
 rod(tor,black,[-.16,.02,z],[x,y,z],.023)
 ell(tor,gold,x,y,z,.04,.064,.04)
 surface(tor,side===1?red:silk,15,6,(u,v)=>[x-u*(foe===15?.87:.54)+.12*v,y-.05-.32*v-.21*u+.092*sin(u*6),z+.11*sin(PI*u)])
 for(let k=0;k<4;k++)ell(tor,gold,x+.11-k*.13,y-.4-k*.033+.09*sin(k*1.12),z,.029,.043,.03)
 }
 }
 if(foe===26||foe===28||foe===30){
 for(let j=0;j<6;j++){
 let a=[-.16,.08,.15],b=[-.43-j*.056,.86-j*.033,.15]
 rod(tor,leather,a,b,.012);ell(tor,foe===28?red:steel,...b,.025,.1,.033,.4+j*.06)
 }
 }
 batch(head);batch(tor)
 for(let z of [-1,1]){
 let leg=group(root),calf=group(root),boot=group(root)
 form(leg,silk,[[-.055,.11,.114],[.085,.147,.13],[.24,.14,.128],[.37,.113,.117],[.46,.084,.085]],.067)
 form(calf,black,[[-.01,.063,.068],[.12,.078,.074],[.32,.119,.09],[.45,.088,.082]],.045)
 for(let j=0;j<5;j++){
 let y=.056+j*.07,r=.072+j*.012
 form(calf,j===0||j===4?gold:armor,[[y,r,r*.89],[y+.05,r+.006,r*.93]])
 }
 form(calf,armor,[[.299,.094,.088,.032],[.368,.116,.104,.032],[.419,.128,.106,.019],[.46,.103,.087,0]])
 for(let s of [-1,1])wire(calf,gold,[[.132,.322,0],[.123,.36,s*.069],[.104,.41,s*.096],[.025,.443,s*.093]],.008)
 form(boot,leather,[[0,.158,.079,.063],[.041,.178,.082,.075],[.09,.164,.084,.078],[.124,.114,.073,.018],[.2,.073,.075]])
 boot.scale.set(.765,.91,.92)
 for(let s of [-1,1]){
 wire(boot,leather,[[.023,.142,.074*s],[.124,.105,.069*s],[.21,.097,.059*s]],.007)
 wire(boot,rim,[[-.072,.046,.048*s],[.094,.041,.081*s],[.213,.038,.036*s]],.003)
 }
 form(boot,black,[[.002,.165,.083,.066],[.03,.189,.085,.074]])
 form(boot,armor,[[.11,.111,.08,.013],[.17,.085,.082,0]])
 form(boot,gold,[[.156,.094,.086,0],[.167,.09,.086,0]])
 legs.push({leg:batch(leg),calf:batch(calf),boot:batch(boot),z})
 let arm=group(body),fore=group(body),hand=group(body)
 ell(arm,silk,0,.295,0,.094,.092,.09)
 form(arm,silk,[[-.04,.093,.095],[.13,.126,.117],[.24,.106,.11],[.344,.078,.084]],.06)
 for(let j=0;j<([2,6].includes(id)?1:4);j++){
 let y=.016+j*.054,w=.136-.009*j
 form(arm,armor,[[y-.055,w*.87,w*.89],[y,w,w],[y+.055,w,w]])
 form(arm,gold,[[y+.05,w+.003,w+.003],[y+.056,w+.002,w+.002]])
 for(let k=0;k<9;k++)ell(arm,rim,w*sin(k*.7),y+.023,w*cos(k*.7),.009,.009,.009)
 }
 // Embossed bosses and tied shoulder lames
 if(![2,6].includes(id)){
 let crest=group(arm,0,.063,z*.138)
 crest.rotation.y=z<0?PI:0
 ell(crest,gold,0,0,0,.064,.078,.013)
 ell(crest,armor,0,0,.008,.058,.069,.014)
 for(let k=0;k<5;k++){
 let angle=k*2*PI/5
 ell(crest,rim,.033*cos(angle),.044*sin(angle),.016,.021,.011,.01,angle)
 }
 ell(crest,gold,0,0,.025,.017,.02,.012)
 for(let k of [-1,1]){
 wire(arm,leather,[[k*.092,-.012,z*.126],[k*.096,.064,z*.116],[k*.083,.188,z*.102]],.008)
 for(let j=0;j<3;j++)ell(arm,red,k*.092,j*.052,z*(.134-j*.011),.015,.008,.01)
 }
 }
 form(fore,leather,[[-.026,.085,.083],[.07,.091,.084],[.285,.059,.056],[.32,.049,.05]])
 for(let j=0;j<4;j++){
 let y=.045+j*.063,r=.095-j*.009
 form(fore,armor,[[y,r,r],[y+.058,r-.005,r-.005]])
 form(fore,gold,[[y,r+.002,r+.002],[y+.012,r+.002,r+.002]])
 }
 for(let k=0;k<5;k++){
 let v=k*PI*.4
 wire(fore,rim,[[.093*cos(v),.057,.093*sin(v)],[.071*cos(v),.197,.071*sin(v)],[.064*cos(v),.267,.064*sin(v)]],.005)
 }
 ell(hand,leather,-.012,0,-.013*z,.061,.07,.049)
 for(let j=-2;j<2;j++){
 let v=.029*j+.014
 wire(hand,leather,[[-.039,v,z*.019],[-.02,v,z*.044],[.024,v,z*.046],[.046,v,z*.016],[.039,v,z*(-.015)]],.015,7)
 ell(hand,rim,.007,v,z*.052,.019,.013,.012)
 }
 ell(hand,leather,.026,.044,-.034*z,.036,.018,.023,-.53)
 arms.push({arm:batch(arm),fore:batch(fore),hand:batch(hand),z})
 }
 blade(weapon,type,gold,armor,red,steel)
 if(foe===24){rod(weapon,gold,[0,-.36,0],[0,.18,0],.022);wire(weapon,gold,[[.1,.13,0],[0,.17,0],[-.1,.13,0]],.015)}
 if(boss)for(let s of [-1,1]){
 wire(weapon,gold,[[0,1.13,0],[.16*s,1.07,0],[.182*s,1.26,0],[.14*s,1.44,0]],.023)
 wire(weapon,steel,[[0,1.07,0],[.138*s,1.01,0],[.21*s,1.24,0],[.14*s,1.45,0]],.019)
 }
 batch(weapon)
 const cape=group(body),cloths=[];cape.visible=foe===24||!(id===4||id===6)
 for(let j=0;j<1;j++){
 let m=(j===0?(id===0?red:silk):j===1?(id===0?silk:red):gold).clone();m.side=T.DoubleSide
 const ink=canvas(512,512,c=>{
 c.fillStyle=id===0?c2:c1;c.fillRect(0,0,512,512)
 c.strokeStyle='#e8b96a'
 for(let j of [8,18,46]){c.lineWidth=j===18?5:2;c.strokeRect(j,j,512-2*j,512-2*j)}
 c.lineWidth=4
 for(let n=0;n<18;n++){
 let x=n*25+41
 c.beginPath();c.moveTo(x,24);c.lineTo(x+8,33);c.lineTo(x,42);c.lineTo(x-8,33);c.closePath();c.stroke()
 }
 c.fillStyle='#1f141212'
 for(let k=0;k<2400;k++)c.fillRect(rnd(0,512),rnd(0,512),rnd(1,3),rnd(1,21))
 })
 m.map=ink;m.color.set(0xffffff);m.roughness=.99;m.metalness=0
 let o=surface(cape,m,34,30,()=>[0,0,0])
 o.frustumCulled=false;cloths.push(o)
 }
 // A pinned collar, then a strip of ribs. Delayed gust propagates to the hem.
 const ribs=new Float32Array(9)
 let lastCloth=-1
 function swing(t,wind,lean,height){
 const dt=Math.min(.06,Math.max(0,t-lastCloth))
 if(lastCloth<0||t-lastCloth>.75)ribs.fill(wind)
 lastCloth=t
 for(let j=0;j<4;j++)for(let k=8;k>=0;k--)ribs[k]+=((k?ribs[k-1]:wind)-ribs[k])*(1-Math.exp(-dt*6))
 for(const o of cloths){
 let a=o.geometry.attributes,p=a.position
 for(let i=0;i<p.count;i++){
 let v=1-a.uv.getY(i),u=a.uv.getX(i),e=u*2-1
 const u0=Math.min(7,Math.floor(8*v)),r=ribs[u0]+(8*v-u0)*(ribs[u0+1]-ribs[u0])
 let fold=sin(u*19+v*2.3-t*1.6*v),billow=sin(3.1*t-6.3*v+e)
 let len=v*((id===1?1.29:1.39)-.09*e*e+.022*fold)
 let tilt=.72+r*.154+.10*billow*v-.13*(1-v)
 // Counter body pitch below the shoulder. Keep the hem behind both heels.
 let width=e*(.201+.22*v),x=-len*sin(tilt)-.16*(1-Math.exp(-6*v))+.026*fold*v
 let y=-len*cos(tilt)-.09*v+v*(.078*billow+.039*fold)+width*(.12+.84*v)
 y=max(y,.07-height-.45*cos(lean)+.11*sin(lean))
 let ang=-lean*Math.min(1,v*4)
 p.setXYZ(i,-.096+x*cos(ang)-y*sin(ang),.455+x*sin(ang)+y*cos(ang),width+len*(.08+.095*sin(t*2-v*4)))
 }
 p.needsUpdate=true;o.geometry.computeVertexNormals()
 }
 }
 function link(o,a,b,len){let d=b.clone().sub(a);o.position.copy(a);o.scale.y=d.length()/len;o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}
 function pose(t,x,z,motion={}){
 let {lunge=0,hit=0,fall=0,attack=0,prep=0,guard=0,heavy=0,variant=0,back=false,rest=0}=motion
 const {level=-1,finish=level,mix=0,slice=0}=motion
 const blend=(values,fallback)=>{let a=values[level]??fallback;return a+((values[finish]??fallback)-a)*mix}
 // Rush leans over the lead knee, crush draws back. A broken guard folds at the waist.
 const {tell=0,stagger=0}=motion
 const settle=blend([1,0,-1],0)*(1-attack)*(1-prep)
 let b=sin(t*2.7+id)*.017,spread=-rest*.049+[.39,.35,.29,.44,.31,.43,.291,.47,.386][id]+lunge*.11
 root.position.set(x,0,z);let size=foe===32?1.17:foe===15?1.112:foe===19?1.075:foe>=26&&foe<=31?.924:foe===24?1.1:boss?1.135:brute?1.078:id===2?.951:raider?.93:id===6?.946:1;root.scale.set(size*(id===2?.773:brute?1.13:raider?.89:1),size,size)
 let y=(id===3?.816:brute?.807:raider?.824:id===2?.902:.894)+b+.054*settle-lunge*[.111,.052,.18][variant]-hit*[.082,.132,.045][variant]-guard*.062-fall*.57-.058*prep-.028*sin(PI*lunge)
 y-=.114*stagger+.054*max(0,tell)+.061*guard
 body.position.set(lunge*.112-hit*.08+.073*tell+.06*stagger,y,0)
 body.rotation.order='ZXY';body.rotation.z=-(id===2?-.041:id===3?.235:id===1?.131:.063)-[.186,.127,.387][variant]*lunge+.065*settle-.167*tell-.28*stagger+.18*prep+[.33,.47,.29][variant]*hit+1.38*fall
 body.rotation.y=(variant===0?.145:variant===2?-.16:0)*(attack-hit)+(hostile?.24:-.24)*(1-attack)+.61*prep+.026*sin(t*2.6)+.108*sin(PI*lunge)*(back?-1:1)+(motion.twist||0)
 body.scale.z=slim;head.rotation.z=-body.rotation.z*.52+sin(t*2)*.02-.076*(1-hit)+hit*.132;head.rotation.y=-body.rotation.y*.59-(id===2?.61:hostile?-.12:.2)*(1-attack)
 for(let {z:s,leg,calf,boot} of legs){
 let a=V((hostile?s:-s)*spread,.135,s*.184),c=V(body.position.x,y+.03,s*.126)
 let front=a.x>0
 let dash=sin(PI*lunge),stride=front?1:-1
 // Bend into the launch and absorb the landing before the trailing ankle catches up.
 let walk=motion.stepIn||0
 // Lead foot lands before the trailing foot catches up. Reverse the steps on recovery.
 let phase=front?min(1,lunge*1.36):max(0,(lunge-.26)/.74)
 let lift=sin(PI*phase)*(front?.18:.125)+(front?hit*.17:0)+Math.abs(walk)*(front?.23:.13)
 a.x+=max(-.36,min(.36,1.86*(phase-lunge)))+stride*(dash*.031+Math.abs(walk)*.17)
 if(front)a.x-=prep*.12
 // Pull the unweighted foot away from the impact, then plant it.
 if(front&&hit){a.x-=.16*hit;a.y+=.05*hit;lift+=.05*hit}
 a.y+=lift
 a.x+=fall*.23+(a.x<0?-hit*.22:hit*.13);a.z+=s*fall*.2
 const axis=c.clone().sub(a),length=axis.length();axis.normalize()
 const bend=V(1,0,s*.23);bend.addScaledVector(axis,-bend.dot(axis)).normalize()
 const knee=Math.sqrt(max(.009,.457**2-(length*.5)**2))
 let k=a.clone().lerp(c,.49).addScaledVector(bend,knee)
 link(leg,c,k,.44);link(calf,a,k,.41)
 if(id===2){for(let part of [leg,calf])part.scale.x=part.scale.z=.813}
 boot.position.set(a.x,lift,a.z);boot.rotation.y=-s*.27;boot.rotation.z=lift*(front?1.23:-2.1)
 }
 const neutral=(foe===11?1.45:foe===6?.83:foe===2?1.24:[1.16,.91,.71,1.22,1.05,1.06,1.26,1.07,1.18][id])-.37*rest-(type===2?.21:0)
 // 对手把刀拉得更开:上路举过头,下路拖到地
 const loom=motion.loom||0,angles=[.93-.5*loom,1.49,1.96+.16*loom].map(angle=>angle+body.rotation.z)
 let rot=blend(angles,neutral)+.024*sin(2*t+id)-guard*.58+.073*tell
 rot+=(1.61-rot)*stagger
 // Sweep from below, drive straight through, or cut down from above.
 rot+=([1.99,1.32,.65-.25*heavy][variant]-rot)*prep
 rot+=([1.17,1.31,1.19][variant]+slice*[ -.41,.04,.58][variant]-rot)*attack
 const grip=V(.39-rest*.075+.074*tell-.068*stagger+attack*.245-prep*(heavy?.25:.19),
 .229+b+(id===3?.093:id===1?.039:id===2?-.066:0)+.104*settle-.082*stagger-.058*tell+
 loom*(1-attack)*(1-prep)*blend([.17,.02,-.06],0)+[-.105,.064,.18][variant]*prep+.18*guard+[.155,.102,.205][variant]*attack,
 .17-attack*.145)
 weapon.position.copy(grip);weapon.rotation.order='YZX'
 weapon.rotation.set(.29*(1-attack),(.17+.17*+hostile)*(1-attack)+.42*slice*attack,-rot)
 for(let {arm,fore,hand,z:s} of arms){
 // Keep both palms pinned to the shaft and solve the elbow on a bend plane.
 let a=V(.085*attack,.387,(id===2?.192:.228)*s)
 let free=type===2&&s<0
 let d=free?V(.14+.16*guard-.31*attack,.23+.17*guard+.09*prep,-.36):
 V(0,s>0?0:-.375,0).applyQuaternion(weapon.quaternion).add(grip)
 let axis=d.clone().sub(a),len=axis.length();axis.normalize()
 let pole=V(-.47,-1,.66*s);pole.addScaledVector(axis,-pole.dot(axis)).normalize()
 let k=a.clone().lerp(d,.48).addScaledVector(pole,Math.sqrt(max(.003,.326**2-(len*.5)**2)))
 link(arm,a,k,.33);link(fore,k,d,.33)
 if(id===2)for(let part of [arm,fore,hand])part.scale.x=part.scale.z=.796
 hand.position.copy(d)
 if(free)hand.rotation.set(0,.55,.6+attack)
 else hand.quaternion.copy(weapon.quaternion)
 }
 swing(t,.33+.19*sin(t*1.7)+lunge*1.34+heavy*.34*attack-hit*.61,body.rotation.z,y)
 }
 return {root,pose,type,feet:legs.map(l=>l.boot),tip:(f=1)=>weapon.localToWorld(V(0,[1.49,1.65,1.18,1.41][type]*f,0))}
}
