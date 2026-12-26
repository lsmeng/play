import{M as S,S as q,a as T,oa as w,pa as C,ra as D,ta as E,wa as A,z as P}from"./EHBD6WNU.js";import{e as I}from"./DI4FUCT5.js";var V={HULL:120,DECK:121,SAIL:122,WOOD:123,ROPE:124,THATCH:125,WALL:126,STRAW:127,EARTH:128,REED:129,PLUME:130,FEATH:131,MAT:132,STONE:133,CLOTH:134,BAMB:135,HOLE:136,HIDE:137,NET:138,TILE:139,LEAF:140,BARK:141,BAG:142,BRUSH:143,CROP:144,DYE:145,WALLW:146,LAND:147,POND:148,BRONZE:149,GONG:150},k={value:null},Z=8,Y=256,j={SAIL:1,SAIL2:8,FLAG:2,REED:3,WING:4,HANG:5,TURN:6,SWAY:7},M=l=>w+C+l+`
uniform mat4 viewMatrix,projectionMatrix; in vec3 position; in vec4 aN; in vec2 aUv; in vec4 aC; in float aT; in vec4 aX; in vec4 aI; in vec4 aJ; in vec4 aK; in vec4 aL;
#ifndef SHADOW
out vec3 vP; out vec3 vN; out vec2 vU; out vec4 vC; flat out vec4 vI; flat out float vT; out vec2 vZ; out vec3 vL; flat out vec3 vD; flat out vec4 vS;
#endif
float gust(vec2 p){ return .5+.5*sin(uTime*.55-p.x*.021+p.y*.013+1.6*sin(uTime*.13+p.y*.006)); }   // 一阵阵风，成片推过去
void main(){ float gr=aJ.w; if(gr<=.004||aI.w<=0.){gl_Position=vec4(2.,2.,2.,1.);
#ifndef SHADOW
 vP=vec3(0.);vN=vec3(0.,1.,0.);vU=vec2(0.);vC=vec4(0.);vI=vec4(0.);vT=0.;vZ=vec2(0.);vL=vec3(0.);vD=vec3(0.);vS=vec4(0.);
#endif
 return;}
 vec3 q=position,n=normalize(aN.xyz); int m=int(aX.x+.5); float t=uTime,sd=aK.x;
 if(m==1||m==8){ // 硬帆：aX=(1 主帆|8 其余, 高度比, 帆脚高, 两道竹条之间 0..1)；状态 x=主帆升起多少 y=其余
  float r=clamp(m==1?aL.x:aL.y,0.,1.),k=mix(.085,1.,r),b=sin(aX.w*PI); q.y=aX.z+(q.y-aX.z)*k; q+=n*b*(.05+.22*(1.-r)*(mod(floor(aX.y*40.),2.)<.5?1.:-.7)); q+=n*b*.035*sin(t*2.3+aX.y*9.+sd*7.)*r; q.y-=b*.16*(1.-r); }
 else if(m==2){ float d=aX.y,w=t*5.2+sd*9.-d*3.4; q+=(n*(.17*sin(w)+.05*sin(w*2.1+1.))+vec3(0.,-.06*d+.03*sin(w*.7),0.))*d; n=normalize(n+vec3(n.z,0.,-n.x)*cos(w)*.5*min(1.,d)); }
 else if(m==5){ float d=aX.y; q+=vec3(0.,0.,1.)*d*(.10*sin(t*1.7+position.x*.9+sd*8.)+.10*gust(aI.xy)); }
 else if(m==6){ float a=aL.x; vec2 c=aX.yz; vec2 v=q.yz-c; q.yz=c+vec2(cos(a)*v.x-sin(a)*v.y,sin(a)*v.x+cos(a)*v.y); n.yz=vec2(cos(a)*n.y-sin(a)*n.z,sin(a)*n.y+cos(a)*n.z); }
 else if(m==4){ // 鸟：aX=(4, 离肩多远, 1 翅 2 脖头 3 腿, 0)；状态 x=飞 0..1  y=扇动相位
  float f=aL.x,s=sign(q.x); if(aX.z<1.5){ float d=aX.y; float a=mix(1.35,.75*sin(aL.y-d*.9),f),dr=d*mix(.42,1.,f); float a2=a-(1.-f)*.2; q.x=s*(.055+cos(a2)*dr); q.y=position.y-(1.-f)*sin(a2)*dr*.55+f*sin(a2)*dr; q.z=position.z-(1.-f)*d*.55; n=normalize(vec3(-sin(a2)*s*sign(f-.5),cos(a2),0.)); }
  else if(aX.z<2.5){ float d=aX.y; q.y=mix(q.y,.34+.05*sin(d*6.),f*smoothstep(0.,.15,d)); q.z=mix(q.z,.24+d*.42,f*smoothstep(0.,.15,d)); if(f<.5){ float pk=smoothstep(.75,.95,sin(t*.7+sd*40.)); q.y-=pk*d*.95; q.z+=pk*d*.55; } }
  else { float d=aX.y; q.y=mix(q.y,.30-.02*d,f); q.z=mix(q.z,-.18-d*.75,f); } }
 q*=aI.w; float g=gr; if(g<1.){g=g*g*(3.-2.*g)+.06*sin(g*PI);q.y*=g;q.xz*=.55+.45*g;}
 float ro=aJ.z,pi=aJ.y; if(aK.z>0.){ float ph=sd*6.28+t*(5./(3.+sqrt(aK.z))),am=.7/(4.+aK.z*.5); ro+=sin(ph)*am; pi+=sin(ph*.77+1.)*am*.35; q.y+=sin(ph*.61)*.07; }
 float cy=cos(aJ.x),sy=sin(aJ.x),cp=cos(pi),sp=sin(pi),cr=cos(ro),sr=sin(ro);
 mat3 R=mat3(cy,0.,-sy,0.,1.,0.,sy,0.,cy)*mat3(1.,0.,0.,0.,cp,sp,0.,-sp,cp)*mat3(cr,sr,0.,-sr,cr,0.,0.,0.,1.);
 vec3 r=R*q,wn=normalize(R*n); vec3 p=vec3(aI.x+r.x,aI.z+r.y,aI.y+r.z);
 if(m==3){ // 芦苇：aX=(3, 高度比, 叶片号, 粗细)；状态 x=倒伏 0..1  y=倒向  z=漂走的距离
  float h=aX.y,y=max(q.y,0.); float gu=gust(p.xz),w=h*h*y*(.10+.20*gu); float s1=sin(t*1.9+p.x*.33+p.z*.21+aX.z*2.),s2=sin(t*3.7+aX.z*11.+sd*17.); vec2 dir=normalize(vec2(1.,.35)); p.xz+=dir*w*(1.+.45*s1+.16*s2)+vec2(-dir.y,dir.x)*w*.22*s2; p.y-=w*w*.35/max(y,.3);
  if(aL.x>0.){ float f=clamp(aL.x,0.,1.),a=f*1.45,h2=p.y-aI.z; vec2 fd=vec2(sin(aL.y+aX.z*.7-.35),-cos(aL.y+aX.z*.7-.35)); p.xz+=fd*h2*sin(a); p.y=aI.z+h2*cos(a)+.03*aX.z; p.xz+=vec2(sin(aL.y),-cos(aL.y))*aL.z; }
  float d=length(uCam-p); p+=normalize(cross(vec3(0.,1.,0.),uCam-p))*sign(aX.w)*max(0.,d*uPxA*.42-abs(aX.w))*step(.001,abs(aX.w)); wn=normalize(wn+vec3(0.,1.1,0.)); }
 else if(m==7){ float w=max(position.y,0.)*aX.y; float a=w*(.05+.10*gust(p.xz)); p.x+=a*(1.+.5*sin(t*1.5+p.z*.3+aX.z*5.)); p.z+=a*.35*sin(t*1.9+aX.z*7.); }
 if(aT>123.5&&aT<124.5||aT>134.5&&aT<135.5){ float d=length(uCam-p); p+=wn*max(0.,d*uPxA*.40-.02); }
 vec4 v=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v;
#ifndef SHADOW
 float k=aK.w; vP=p;vN=wn;vU=aUv;vC=aC;vI=vec4(sd,aJ.x,g,aX.y);vT=aT;vZ=vec2(-v.z,q.y);vL=position;vD=vec3(mod(floor(k/65536.),256.),mod(floor(k/256.),256.),mod(k,256.))/255.;vS=aL;
#endif
}`,K=w+C+D+E+`
uniform sampler2D tLand; in vec3 vP; in vec3 vN; in vec2 vU; in vec4 vC; flat in vec4 vI; flat in float vT; in vec2 vZ; in vec3 vL; flat in vec3 vD; flat in vec4 vS; out vec4 o;
float N_(vec2 p){return texture(tNoise,p).g;} float N1_(vec2 p){return texture(tNoise,p).r;}
float gustF(vec2 p){ return .5+.5*sin(uTime*.55-p.x*.021+p.y*.013+1.6*sin(uTime*.13+p.y*.006)); }
float fd(float size,float f){return 1.-smoothstep(.30,.80,f/size);}
void main(){ vec3 N=normalize(vN),V=uCam-vP; float dist=length(V); V/=dist; if(dot(N,V)<0.&&!gl_FrontFacing)N=-N; vec2 fw=vec2(length(vec2(dFdx(vU.x),dFdy(vU.x))),length(vec2(dFdx(vU.y),dFdy(vU.y)))); float px=dist*uPxA; vec2 f=clamp(fw,vec2(px*.35),vec2(px*3.5+1e-3)),uv=vU; float fm=max(f.x,f.y),sd=vI.x,r1=hash11(sd*91.7+.3),r2=hash11(sd*57.1+4.),y=vZ.y; int t=int(vT+.5);
 Surf s; s.alb=vec3(.4);s.rough=.92;s.metal=0.;s.dn=vec2(0.);s.emi=vec3(0.);s.ao=vC.a; vec3 c=vec3(.4); float tr=0.; bool dye=vD.x+vD.y+vD.z>.01;
 vec3 mud=vec3(.118,.092,.060);
 if(t==120){ // 船壳：一道道列板往两头收，桐油灰缝发白，锔钉和锈水，吃水线以下挂泥
  float st=uv.y/.25,id=floor(st),fy=fract(st),n=fd(.25,f.y); float x=uv.x+hash11(id*7.3)*6.,bi=floor(x/5.6),h=hash21(vec2(id,bi)+sd*3.); float g=N_(vec2(uv.x*.055,uv.y*.95)+h),g2=N1_(uv*vec2(.022,.11)+sd);
  c=mix(vec3(.128,.078,.046),vec3(.225,.158,.100),mix(.5,h,n))*(.62+.75*g); c=mix(c,vec3(.265,.235,.190)*(.6+.7*g),smoothstep(.42,.80,g2)*.55*smoothstep(.2,1.4,y));
  float se=bx(abs(fy-.5)*.25,.108,.2,f.y),bu=bx(fract(x/5.6)*5.6,0.,.03,f.x); c=mix(c,vec3(.36,.325,.265)*(.55+.6*N_(uv*.7)),max(se,bu)*n*.62); s.dn.y+=(smoothstep(.40,.5,fy)-smoothstep(.10,.0,fy))*.55*n;
  float nx=fract(uv.x/.42),nl=smoothstep(.055,.03,length(vec2((nx-.5)*.42,(fy-.86)*.25))/1.)*fd(.10,fm); c=mix(c,vec3(.045,.032,.026),nl*.9); float rs=smoothstep(.10,.0,abs(nx-.5)*.42)*smoothstep(.0,.86,fy)*step(fy,.86)*step(.6,hash21(vec2(floor(uv.x/.42),id))); c=mix(c,vec3(.17,.075,.035),rs*.35*fd(.10,fm));
  float dr=smoothstep(.55,.85,N_(vec2(uv.x*.33,y*.03+sd))); c*=1.-.35*dr*smoothstep(1.9,.4,y); float wl=smoothstep(.55,.0,y+.35*(g2-.5)); c*=mix(1.,.55,wl); s.rough=mix(.86,.42,wl*.7); c=mix(c,mud*(.75+.6*g),smoothstep(.10,-.45,y+.3*(N_(uv*vec2(.09,.3))-.5))*.85); c=mix(c,vec3(.050,.062,.028),smoothstep(.16,.0,abs(y-.05))*.35*g2*1.6); c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.80)*.66; c*=vC.rgb; }
 else if(t==121||t==123){ // 甲板和木料
  float w=t==121?.21:.16,id=floor(uv.x/w),fx=fract(uv.x/w),n=fd(w,f.x),h=hash21(vec2(id,floor((uv.y+hash11(id*3.1)*4.)/4.2))+sd); float g=N_(vec2(uv.x*.9,uv.y*.05)+h),g2=N1_(uv*.045+sd*3.); c=t==121?mix(vec3(.215,.165,.112),vec3(.315,.262,.190),mix(.5,h,n))*(.62+.72*g):mix(vec3(.150,.100,.062),vec3(.235,.170,.112),r1)*(.60+.78*g);
  if(t==121){ c*=1.-.62*n*bx(abs(fx-.5)*w,w*.5-.016,1.,f.x); float bt=fract((uv.y+hash11(id*3.1)*4.)/4.2)*4.2; c*=1.-.5*n*bx(bt,0.,.03,f.y); float we=smoothstep(.55,.72,g2+.12*g); c*=1.-.42*we; s.rough=mix(.9,.38,we); c=mix(c,mud*1.1,smoothstep(.62,.80,N_(uv*.13+4.))*.45); }
  else { c*=1.-.35*smoothstep(.62,.8,N_(vec2(uv.x*2.,uv.y*.02+3.))); c=mix(c,vec3(.27,.25,.215)*(.7+.5*g),smoothstep(.45,.75,g2)*.4); } c*=vC.rgb; }
 else if(t==122){ // 硬帆：一幅幅拼起来，竹条压出的印子，补丁，雨水印
  vec3 b=dye?lin(vD):vec3(.45,.35,.215); float P=uv.y,pan=floor(P),fy=fract(P),wv=fd(.62,f.x),h=hash21(vec2(floor(uv.x/.62),pan)+sd*7.); float g=N_(uv*vec2(.13,.17)+sd),g2=N1_(uv*vec2(.04,.05)+sd*5.); c=b*(.66+.42*g)*(.80+.40*g2)*(1.+(h-.5)*.20*wv); c*=1.-.24*wv*bx(fract(uv.x/.62)*.62,0.,.03,f.x);
  float nb=min(fy,1.-fy); c*=1.-.30*smoothstep(.16,.0,nb)*fd(.5,f.y); c=mix(c,vec3(.19,.135,.070),smoothstep(.045,.02,nb)*fd(.12,f.y)*.9); float pc=step(.90,hash21(floor(uv*vec2(.9,2.))+sd*13.)); c=mix(c,b*vec3(1.25,1.2,1.1)*(.7+.4*g),pc*.5*fd(.6,fm)); c*=1.-.30*smoothstep(.5,.85,N_(vec2(uv.x*.35,uv.y*.02)+sd*2.)); tr=.30; s.rough=1.; c*=vC.rgb; }
 else if(t==124){ float fr=smoothstep(.015,.055,px); c=vec3(.27,.215,.135)*mix(.75+.4*step(.5,fract(uv.y*9.)),.95,smoothstep(.02,.05,f.y))*mix(1.,.60,fr)*vC.rgb; N=normalize(mix(N,normalize(V+vec3(0.,.8,0.)),fr*.92)); }
 else if(t==125||t==127){ // 稻草：一把把的草，檐口齐，日晒发灰，背阴处长青苔
  float a1=N_(vec2(uv.x*1.15+sd*5.,uv.y*.11)),a2=N_(vec2(uv.x*3.6,uv.y*.30+sd*3.)),g=N1_(uv*vec2(.05,.06)+sd*7.); vec3 b=t==127?mix(vec3(.36,.275,.135),vec3(.45,.36,.19),r1):mix(vec3(.225,.180,.108),vec3(.330,.262,.150),r1*.7+.3*g); b=mix(b,vec3(.215,.198,.165),(t==125?.62:.2)*smoothstep(.35,.7,g)); c=b*(.40+.60*a1+.62*a2*fd(.12,f.x)); if(t==125){ float ly=fract(uv.y/.50+.22*a1),n=fd(.5,f.y); c*=1.-.42*n*smoothstep(.24,.0,ly); c=mix(c,vec3(.062,.078,.032),smoothstep(.55,.80,N_(uv*.075+sd*11.))*.55); } s.dn=vec2((a2-.5)*1.4*fd(.14,f.x),(a1-.5)*.5); s.rough=1.; c*=vC.rgb; }
 else if(t==126||t==146){ // 夯土、竹泥墙：干裂、水渍、墙脚返潮，露出里面的草筋
  float g=N1_(uv*.07+sd*3.),g2=N_(uv*.21+sd*9.); vec3 b=mix(vec3(.300,.232,.150),vec3(.235,.175,.108),r1); b=mix(b,vec3(.42,.39,.33),step(.72,r2)*.7); if(t==146)b=mix(vec3(.47,.455,.415),vec3(.40,.385,.345),r1); c=b*(.60+.42*g+.36*g2); float ly=fract(uv.y/.42+.10*g2); c*=1.-.22*smoothstep(.10,.0,min(ly,1.-ly))*fd(.4,f.y)*step(r2,.72)*(t==146?0.:1.); c*=mix(.50,1.,smoothstep(-.05,.75,uv.y+.5*(g2-.5))); c=mix(c,vec3(.062,.074,.036),smoothstep(.5,.0,uv.y)*smoothstep(.45,.7,g)*.5); float cr=smoothstep(.035,.0,abs(N_(uv*.33+sd)-.5)); c*=1.-(t==146?.12:.35)*cr*fd(.25,fm); c=mix(c,t==146?vec3(.21,.165,.115):b*.55,smoothstep(.78,.84,N_(uv*.42+21.))*(t==146?.8:.5)*fd(.3,fm)); s.dn=vec2(g2-.5,g-.5)*.6*fd(.6,fm); c*=vC.rgb; }
 else if(t==128){ // 土：翻出来的湿泥到干了长草
  float g=N1_(vP.xz*.06),g2=N_(vP.xz*.23),g3=N_(vP.xz*.71+vP.y); c=mix(vec3(.128,.094,.058),vec3(.215,.165,.105),g*.6+.4*g2)*(.66+.6*g3); float gs=vC.r; c=mix(c,mix(vec3(.105,.118,.045),vec3(.205,.185,.085),g2)*(.6+.7*g3),smoothstep(.35,.75,gs*(.55+.9*g))*step(.05,gs)); s.dn=vec2(g3-.5,g2-.5)*1.3*fd(1.,px); c*=mix(.62,1.,vC.g); }
 else if(t==129||t==130||t==144){ // 芦苇：冬天枯黄，根上带绿；穗灰白；菜畦
  float h=vI.w,hh=vL.y,fx=smoothstep(.08,.42,px),G=mix(vC.g,.5,fx*.80),pt=N_(vP.xz*.0125+.2)*.6+N_(vP.xz*.031+.6)*.4; if(t==129){ vec3 b=mix(vec3(.262,.212,.118),vec3(.200,.172,.098),r1); b=mix(b,vec3(.150,.150,.072),smoothstep(.50,.72,N1_(vP.xz*.0031+.3))*.75); vec3 lo=mix(vec3(.108,.132,.045),vec3(.205,.185,.080),r2); float k=vC.r; lo=mix(lo,b*vec3(.86,.88,.90),fx*.75); c=mix(lo,b,smoothstep(.05,.75,k+.25*(G-.5)))*(.50+.70*G); c*=mix(mix(.42,.86,fx),1.05,smoothstep(.0,.55,k)); float vn=abs(uv.x-.5); c*=1.+.25*smoothstep(.16,.0,vn)*fd(.03,px); c*=.84+.34*gustF(vP.xz); tr=.55; }
  else if(t==130){ c=mix(vec3(.225,.180,.120),vec3(.330,.278,.205),G)*(.62+.6*mix(N_(uv*vec2(3.,.8)+sd),.5,fx))*(.86+.26*gustF(vP.xz)); float ed=abs(uv.x-.5)*2.,nn=N_(vec2(uv.x*2.6+sd,uv.y*1.7+sd*3.)); if(ed>.35+.8*nn&&px<.05)discard; tr=.6; }
  else { vec3 b=mix(vec3(.075,.135,.032),vec3(.135,.175,.050),vC.g); c=b*(.6+.6*N_(uv*2.+sd))*vC.rgb; tr=.3; } if(t<140){ if(t==130)c=mix(c,vec3(.222,.186,.122),fx*.7); c=mix(c,c*vec3(.70,.70,.70)*mix(.74,1.20,smoothstep(.36,.64,pt)),fx); tr*=1.-.7*fx; N=normalize(mix(N,vec3(0.,1.,0.),fx*.86)); } s.rough=.85; }
 else if(t==131){ c=vec3(.80,.79,.75)*vC.rgb*(.88+.16*N_(uv*2.)); tr=.35; s.rough=.8; }
 else if(t==132){ vec2 q=uv/.075; float ck=mod(floor(q.x)+floor(q.y),2.),n=fd(.075,fm); c=mix(vec3(.265,.205,.112),vec3(.185,.150,.092),r1)*(.70+.5*N_(uv*.19+sd))*(1.+(ck-.5)*.34*n); c*=1.-.30*bx(fract(uv.y/.92)*.92,0.,.05,f.y); c*=vC.rgb; }
 else if(t==133){ float g=N_(uv*.4+sd),g2=N1_(uv*.13+sd*3.); c=vec3(.295,.288,.265)*(.55+.55*g+.25*g2); c=mix(c,vec3(.085,.098,.052),smoothstep(.45,.75,g2+.25*(1.-uv.y))*.65); float in_=step(.12,abs(uv.x))*0.+bx(abs(uv.x),-1.,.13,f.x)*bx(uv.y,.28,.98,f.y); c*=1.-.35*in_*step(.48,N_(uv*vec2(3.3,2.6)))*fd(.08,fm); c*=vC.rgb; }
 else if(t==134||t==142||t==145){ float g=N_(uv*.45+sd*3.),g2=N_(uv*1.9+sd); c=(dye&&t==145?lin(vD):vec3(1.))*vC.rgb*(.68+.40*g+.16*g2); if(t==142){ float wv=.5+.5*sin(uv.x*70.)*sin(uv.y*70.); c*=1.-.25*wv*fd(.05,fm); c*=1.-.35*bx(abs(uv.y),-1.,.02,f.y); c=mix(c,mud,smoothstep(.55,.8,N_(uv*.3+9.))*.4); } else tr=.45; }
 else if(t==135){ float nd=bx(fract(uv.y/.36)*.36,0.,.025,f.y); c=mix(vec3(.30,.245,.115),vec3(.205,.195,.085),r1)*(.7+.5*N_(vec2(uv.x,uv.y*.2)))*(1.-.45*nd)*vC.rgb; s.rough=.6; }
 else if(t==136){ c=vec3(.016,.013,.011); s.ao=.5; }
 else if(t==137){ float g=N_(vL.xy*1.3+vL.z); c=vec3(.072,.064,.060)*(.65+.8*g)*vC.rgb; c=mix(c,mud*.9,smoothstep(.75,.2,vL.y)*.55); s.rough=.62; }
 else if(t==138){ vec2 q=abs(fract(uv/.09)-.5); float l=step(.40,max(q.x,q.y)),n=fd(.06,fm); float cv=mix(.42,l,n); if(cv<.3+.4*hash21(gl_FragCoord.xy)*(1.-n))discard; c=vec3(.215,.185,.135)*(.7+.5*N_(uv*.3)); tr=.4; }
 else if(t==139){ // 小青瓦
  float a=uv.x/.21,n=fd(.21,f.x),x=fract(a)-.5,co=.5+.5*cos(x*6.283),rw=fract(uv.y/.15+hash11(floor(a)*3.)),n2=fd(.15,f.y); float g=N1_(uv*.05+sd),h=hash21(vec2(floor(a),floor(uv.y/.15))); c=mix(vec3(.066,.070,.074),vec3(.125,.120,.112),g)*(.75+.45*N_(uv*vec2(.5,.12)+sd)); c*=1.+(h-.5)*.45*n*n2; c*=mix(.86,.45+.75*co,n); c*=1.-.35*n2*smoothstep(.25,0.,rw); c=mix(c,vec3(.060,.072,.034),smoothstep(.55,.8,N_(uv*.11+sd*7.))*.45); s.dn=vec2(sin(x*6.283)*-.7*n,-.15*n2); }
 else if(t==140){ float g=N_(uv*.35+sd*3.),h=N_(uv*1.5+sd*5.+vec2(uv.y*.4,0.)); if(h<.44*fd(.30,px)+.0&&px<.12)discard; vec3 b=mix(vec3(.070,.095,.028),vec3(.150,.150,.050),g); if(dye)b=lin(vD)*(.6+.8*g); c=b*(.55+.75*h)*vC.rgb*1.15; tr=.55; }
 else if(t==141){ float g=N_(vec2(uv.x*2.2,uv.y*.35)+sd); c=mix(vec3(.080,.064,.048),vec3(.165,.140,.108),g)*vC.rgb; }
 else if(t==147){ // 村里的地：草、踩实的路、翻过的菜地；边上碎碎地没进草滩
   if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.||vP.y<vS.y-.5)discard; vec4 K=texture(tLand,vec2((clamp(uv.x,.003,.997)+vS.x)*.125,uv.y)); vec2 w=vP.xz;
   float a1=N1_(w*.031+3.),a2=N_(w*.11),a3=N_(w*.43+7.),a4=N_(w*1.6),nd=(a2-.5)*.9+(a3-.5)*.7; if(K.a+nd*.42<.5)discard;
   c=mix(vec3(.118,.098,.056),vec3(.180,.150,.090),a1*.5+a2*.5)*(.70+.6*a3);
   float gr=smoothstep(.46,.92,K.r+nd*.80),bl=N_(vec2(w.x*3.1+a3*2.,w.y*1.1)),dry=smoothstep(.40,.78,a2*.55+a1*.5); float ed=1.-smoothstep(.5,.98,K.a); dry=clamp(max(dry,ed*.9)*.75+.32,0.,1.); vec3 gc=mix(vec3(.060,.070,.032),vec3(.128,.110,.064),dry)*(.46+.54*a4+.46*bl)*mix(.84,1.08,a1); c=mix(c,gc,gr*.95);
   float pa=smoothstep(.34,.62,K.g+nd*.30); c=mix(c,mix(vec3(.190,.150,.099),vec3(.275,.224,.152),a3)*(.80+.32*a4),pa); float pu=smoothstep(.60,.66,a2*.62+a3*.30+.06*K.g)*pa; c*=1.-.45*pu; s.rough=mix(.95,.34,pu);
   float ti=smoothstep(.42,.58,K.b+nd*.12),rw=.5+.5*sin(w.x*10.13+(a2-.5)*2.); c=mix(c,vec3(.108,.077,.047)*(.55+.55*a4)*mix(.85,.45+.8*rw,fd(.62,px)),ti);
   s.dn=vec2(a3-.5,a4-.5)*(.7+1.1*gr)*(1.-pu)*fd(1.2,px); s.ao=1.; tr=.15*gr; }
 else if(t==148){ // 塘水：暗绿，映着天，漂几片浮萍
   vec2 w=vP.xz; float a=N_(w*.21+uTime*.010),b=N_(w*1.3+uTime*.045),d=N1_(w*.16+sd*3.)*.6+N_(w*.9)*.4,wd=smoothstep(.57,.63,d); s.dn=vec2(a-.5,b-.5)*.09; c=mix(vec3(.030,.040,.027),vec3(.080,.118,.028)*(.6+.8*b),wd); s.rough=mix(.05,.85,wd); s.ao=1.; }
 else if(t==149){ c=mix(vec3(.46,.30,.10),vec3(.20,.13,.06),smoothstep(.4,.8,N_(uv*2.+sd)))*vC.rgb; s.rough=.34; s.metal=.75; }
 else if(t==150){ // 大锣：uv 是离中心几成半径。发暗的铜、车出来的细圈、锤痕、敲亮的中心、翻边
   float r=length(uv),h1=N_(uv*7.+sd),h2=N_(uv*19.+3.),rim=smoothstep(.915,.935,r),worn=smoothstep(.40,.06,r),gr=.5+.5*sin(r*96.); c=mix(vec3(.170,.106,.042),vec3(.078,.056,.032),smoothstep(.38,.72,N_(uv*1.7+sd)*.7+h2*.3)); c=mix(c,vec3(.34,.225,.085),max(worn*.75,rim*.55)); c*=mix(1.,.80+.34*gr,fd(.045,px)*(1.-rim)); c*=1.-.60*smoothstep(.030,.004,abs(r-.918))-.55*smoothstep(.028,.004,abs(r-.235)); s.dn=vec2(h1-.5+(h2-.5)*.6,h2-.5)*.55; s.rough=.30; s.metal=.85; c*=vC.rgb; }
 else if(t==143){ float a=N_(vec2(uv.x*.7,uv.y*4.)+sd),b=N_(vec2(uv.x*.25+3.,uv.y*8.)); c=mix(vec3(.10,.072,.045),vec3(.245,.185,.118),a)*(.45+.85*b)*vC.rgb; s.dn=vec2(0.,(b-.5)*2.); }
 vec3 TT=abs(N.y)>.97?vec3(cos(vI.y),0.,-sin(vI.y)):normalize(cross(vec3(0.,1.,0.),N)),B=cross(N,TT); N=normalize(N-TT*s.dn.x-B*s.dn.y); s.alb=c; float sh=shadowAt(vP,N,vZ.x)*cloudSh(vP.xz);
 vec4 L=lit(vP,N,V,s,sh); if(tr>0.)L.rgb+=c*uSunCol*tr*max(dot(-N,uSunDir),0.)*mix(.35,1.,sh)*vec3(1.05,.95,.72); o=enc(L); }`,X=null,U=null;function O(l){if(X&&U===l)return X;U=l;let n={...l.F.U,tLand:k};return X={main:A({uniforms:n,vertexShader:M(""),fragmentShader:K,side:T}),shadow:A({uniforms:n,vertexShader:M(`#define SHADOW
`),fragmentShader:w+"out vec4 o; void main(){o=vec4(1.);}",side:T})}}var H=class extends I{constructor(){super(),this.Xv=[],this.dx=null,this.a=1}poly(n,i,c,r={}){let v=this.n;super.poly(n,i,c,{...r,a:Math.round(255*(r.a??this.a))});let s=this.dx;for(let m=v;m<this.n;m++){let d=i[m-v];if(s)for(let e=0;e<4;e++)this.Xv.push(typeof s[e]=="function"?s[e](d,c[m-v],m-v):s[e]||0);else this.Xv.push(0,0,0,0)}return this}def(n,i){let c=this.dx;return this.dx=n,i(this),this.dx=c,this}net(n,i,c,r,v={}){let s=[];for(let e=0;e<=i;e++){s.push([]);for(let t=0;t<=c;t++)s[e].push(r(e/i,t/c,e,t))}let m=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],d=(e,t)=>{let o=m(s[e][Math.min(t+1,c)][0],s[e][Math.max(t-1,0)][0]),a=m(s[Math.min(e+1,i)][t][0],s[Math.max(e-1,0)][t][0]),x=[o[1]*a[2]-o[2]*a[1],o[2]*a[0]-o[0]*a[2],o[0]*a[1]-o[1]*a[0]];return Math.hypot(...x)>1e-9?x:[0,1,0]};for(let e=0;e<i;e++)for(let t=0;t<c;t++){let o=[[e,t],[e,t+1],[e+1,t+1],[e+1,t]];this.poly(n,o.map(([a,x])=>s[a][x][0]),o.map(([a,x])=>s[a][x][1]),{n:v.hard?void 0:o.map(([a,x])=>d(a,x)),c:v.c?o.map(([a,x])=>v.c(a/i,x/c)):void 0,a:v.a})}return this}rod(n,i,c,r,v=r,s=5,m={}){let d=[c[0]-i[0],c[1]-i[1],c[2]-i[2]],e=Math.hypot(...d)||1,t=d.map(f=>f/e),o=Math.abs(t[1])>.9?[1,0,0]:[0,1,0],a=[o[1]*t[2]-o[2]*t[1],o[2]*t[0]-o[0]*t[2],o[0]*t[1]-o[1]*t[0]],x=Math.hypot(...a);a=a.map(f=>f/x);let u=[t[1]*a[2]-t[2]*a[1],t[2]*a[0]-t[0]*a[2],t[0]*a[1]-t[1]*a[0]];for(let f=0;f<s;f++){let z=f/s*6.28318,p=(f+1)/s*6.28318,y=N=>a.map((_,L)=>_*Math.cos(N)+u[L]*Math.sin(N)),h=y(z),g=y(p),b=(N,_,L)=>N.map((R,F)=>R+_[F]*L);this.poly(n,[b(i,h,r),b(i,g,r),b(c,g,v),b(c,h,v)],[[f/s*r*6.3,0],[(f+1)/s*r*6.3,0],[(f+1)/s*r*6.3,e],[f/s*r*6.3,e]],{n:m.hard?void 0:[h,g,g,h],...m})}return m.cap&&this.poly(n,Array.from({length:s},(f,z)=>{let p=z/s*6.28318;return a.map((y,h)=>c[h]+(y*Math.cos(p)+u[h]*Math.sin(p))*v)}),Array.from({length:s},()=>[0,0]),m),this}done(){let n=super.done();return n.aX=new Float32Array(this.Xv),n}};function Q(l,n,i,c={}){let r=O(l.W),v=l.inst(n,i,c);v.geo.setAttribute("aX",new S(n.aX,4));let s=new q(new Float32Array(i*4),4);s.setUsage(P),v.geo.setAttribute("aL",s),v.L=s,v.e.main=r.main,v.e.mesh.material=r.main,c.shadow!==!1&&(v.e.shadow=r.shadow),c.refl&&(v.e.refl=r.main);let m=v.set,d=v.commit;return v.set=(e,t)=>{m(e,t),t.st&&e<i&&s.array.set(t.st,e*4)},v.st=(e,t,o,a,x)=>{let u=e*4,f=s.array;t!=null&&(f[u]=t),o!=null&&(f[u+1]=o),a!=null&&(f[u+2]=a),x!=null&&(f[u+3]=x),v.dirty=!0},v.commit=()=>{d(),s.clearUpdateRanges?.(),s.addUpdateRange?.(0,v.geo.instanceCount*4),s.needsUpdate=!0},v}export{V as a,k as b,Z as c,Y as d,j as e,O as f,H as g,Q as h};
