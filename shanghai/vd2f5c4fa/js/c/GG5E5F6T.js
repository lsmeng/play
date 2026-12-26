import{a as e}from"./F6RJKWCV.js";var s=v=>"vec3("+[16,8,0].map(c=>{let t=(parseInt(v,16)>>c&255)/255;return(t<=.04045?t/12.92:((t+.055)/1.055)**2.4).toFixed(4)}).join(",")+")",a=(v,c)=>`const vec3 aP_${v}[${c.length}]=vec3[${c.length}](${c.map(s).join(",")});
vec3 aQ_${v}(float r){return aP_${v}[int(min(r,.9999)*${c.length}.)];}
`,f=`
// 过滤过的周期矩形：周期 w，[a,b] 为 1，f = 滤波宽（米）
float aPt(float x,float w,float a,float b,float f){x/=w;f=max(f/w,1e-3);a/=w;b/=w;float x0=x-f*.5,x1=x+f*.5,d=b-a;
 float i1=floor(x1)*d+clamp(fract(x1)-a,0.,d),i0=floor(x0)*d+clamp(fract(x0)-a,0.,d);return clamp((i1-i0)/f,0.,1.);}
float aBx(float x,float a,float b,float f){f=max(f,1e-4);return clamp((min(x+f*.5,b)-max(x-f*.5,a))/f,0.,1.);}
float aF(float size,float f){return 1.-smoothstep(.28,.75,f/size);}   // 近处 1，花纹比 2 像素细时 0
float aS(float x){return clamp(x,0.,1.);}
float aL(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
float aR(float seed,float k){return hash11(seed*173.3+k*7.31+.37);}
`,o=f+a("pla",["cdc8bb","c4bfb0","bcb7a9","b2ada1","c9c0a8","a8a59c","bfbcb4","9d988b"])+a("grey",["8b8f90","7c8182","969790","84807a","71777a","a09c92"])+a("red",["86594c","75493f","92685a","805344","67453d","8b6151"])+a("tile",["4c5054","5a5c5c","43484d","66655f","53565a","5e5a54","494a48"])+a("rtile",["7a4b40","6a4038","85574a","5f3b33","8c6252","745248"])+a("mud",["a8906c","b59c78","94805f","c0ab88","9e8a70","b8a68c"])+a("thatch",["9a855a","85734f","aa9565","75694c","8f8260","6d6450"])+a("wood",["5a3f2c","6b4a33","4a372a","7a5a40","5e4636","70523c"])+a("door",["3a2a22","5a2a20","2a2c2c","4a3426","33403a","6a3324"])+a("stone",["d8ceb8","c4bba8","b3ada0","cfc6b4","a9a498","dfd8c8","bfae92","c9b79c"])+a("stucco",["e6ddc6","dccba4","cfc0a0","e8e2d2","c9c2b2","d9b98c","c7a27e","d6d2c6"])+a("xc",["e2d3a6","d8cba8","cfcabb","dcc48e","c2bfb4","d9b9a0","c8c6b0","e6dfca"])+a("xc6",["cfcdc4","d8cdb0","c4c8c4","ddd2bc","bcc2c4","d6bfa8","c9c3b2","dad9d2"])+a("ind",["8a5a48","7c7a72","96694f","a8a296","84827c","9c7a62","b0aa9c"])+a("roof",["8f8e88","6d6f70","a39d90","7b776e","5c5f61","96897a","857f78","aaa59b"])+a("trim",["ddd7c8","cfc9ba","c0bbae","e4dfd2","b4b0a6","d5cbb6"])+a("cloth",["3f5877","d9d2bf","c09a55","a5553f","6f8a72","8a8f98","b98a6c","e6e0d0"])+a("laun",["d8d4ca","5a7ea6","b5564c","e2c36c","86a98c","c9a0a0","4d5a72","efece4"])+a("sign",["8c2f26","23303c","c9a24a","2f5a4a","a8432e","e4dcc8"])+a("glass",["36414c","3e4852","2f3a44","4a525a","2c3a40","43505a"])+a("cbd",["6f93ad","86a4b8","7f9c96","5f7d96","9aa9b4","5a8290"])+a("cst",["c9c6be","b8bcc0","d4cdbd","a9adb0","bfae98","8f979c"])+a("goods",["9a7b52","b39a6e","7a5a3c","c2b28e","6b6f66","a8623f"])+`
// 一格窗：P 周期，r=(x0,y0,x1,y1)，fr 框宽，n 分格，mw 棂宽。返回 x 洞口、y 框和棂、z 玻璃
vec3 aWin(vec2 uv,vec2 P,vec4 r,float fr,vec2 n,float mw,vec2 f){
 float o=aPt(uv.x,P.x,r.x,r.z,f.x)*aPt(uv.y,P.y,r.y,r.w,f.y);
 float g=aPt(uv.x,P.x,r.x+fr,r.z-fr,f.x)*aPt(uv.y,P.y,r.y+fr,r.w-fr,f.y);
 vec2 q=vec2(uv.x-floor(uv.x/P.x)*P.x,uv.y-floor(uv.y/P.y)*P.y)-r.xy-fr, c=(r.zw-r.xy-2.*fr)/n;
 float mx=n.x>1.5?aPt(q.x+mw*.5,c.x,0.,mw,f.x):0., my=n.y>1.5?aPt(q.y+mw*.5,c.y,0.,mw,f.y):0.;
 float gl=g*(1.-mx)*(1.-my); return vec3(o,max(o-gl,0.),gl);}
// 圆拱窗洞（顶上半圆）；返回洞口覆盖
float aArch(vec2 uv,vec2 P,vec4 r,vec2 f){ float o=aPt(uv.x,P.x,r.x,r.z,f.x)*aPt(uv.y,P.y,r.y,r.w,f.y); vec2 q=vec2(uv.x-floor(uv.x/P.x)*P.x,uv.y-floor(uv.y/P.y)*P.y); float R=(r.z-r.x)*.5; vec2 d=q-vec2((r.x+r.z)*.5,r.w-R); float e=max(f.x,f.y); float k=1.-smoothstep(R-e*.6,R+e*.6,length(d)); return mix(o,o*mix(1.,k,step(0.,d.y)),aF(R,e)); }
// 窗格编号的随机数；格子小于两像素时回到平均
float aId(vec2 uv,vec2 P,float seed,float k,vec2 f){return mix(.5,hash21(floor(uv/P)+vec2(seed*61.+k,seed*19.+k*3.)),aF(min(P.x,P.y),max(f.x,f.y)));}
// 玻璃：白天暗、带点天光；窗帘；夜里亮灯。g 覆盖率 r1 r2 随机 warm 灯色 pr 亮灯比例
void aGlass(inout Surf s,float g,float r1,float r2,vec3 warm,float pr,float pw,float night,float k){
 vec3 gl=mix(vec3(.018,.023,.028),vec3(.055,.068,.078),r1); gl=mix(gl,vec3(.34,.31,.25)*(.6+.5*r2),step(.72,r2)*.55);
 s.alb=mix(s.alb,gl,g); s.rough=mix(s.rough,.16,g*.9);
 float on=mix(pr,step(1.-pr,fract(r1*7.13+r2*3.7)),k); s.emi+=night*g*warm*on*pw*(.45+.9*r2); }
// 砖：灰缝 + 单块色差，远处变成大块的深浅
vec3 aBrick(vec3 c,vec2 uv,float seed,vec2 f){ float r=floor(uv.y/.075),n=aF(.075,f.y)*aF(.25,f.x); float x=uv.x+.125*mod(r,2.); float h=hash21(vec2(floor(x/.25),r)+seed*31.);
 float m=max(aPt(uv.y,.075,0.,.012,f.y),aPt(x,.25,0.,.012,f.x)); c*=1.+(h-.5)*.42*n; c=mix(c,vec3(aL(c))*1.35+.05,m*.55*max(n,.35)); 
 float b=vnoise(uv*vec2(.9,1.6)+seed*43.); float cr=vnoise(vec2(uv.x*.25+seed*5.,uv.y*3.1)); return c*(.80+.26*b+.14*cr); }
// 墙面老化：斑驳、雨痕、墙脚返潮、补过的地方。k 力度，foot 墙脚高
void aAge(inout vec3 c,vec2 uv,float seed,float k,float foot,vec2 f){
 float b=fbm(uv*.42+seed*37.); c*=1.+k*(b-.5)*.62;
 float st=vnoise(vec2(uv.x*2.4+seed*91.,uv.y*.13+seed*7.)),st2=vnoise(vec2(uv.x*.7+seed*23.,uv.y*.09+3.)); c*=1.-k*.34*smoothstep(.55,.92,st)*aF(.42,f.x)-k*.24*smoothstep(.55,.9,st2);
 float w=vnoise(vec2(uv.x*.9+seed*17.,seed*9.)); float ft=smoothstep(foot*(.6+w),0.,uv.y); c=mix(c,c*vec3(.56,.58,.50),ft*k*.85);
 vec2 q=vec2(uv.x/2.3+seed*13.,uv.y/1.5+seed*3.); vec2 i=floor(q); i.x+=floor(hash11(i.y)*3.); float p=step(.88,hash21(i+7.)); c=mix(c,c*mix(vec3(.80,.79,.77),vec3(1.16,1.15,1.12),step(.5,hash21(i+2.))),p*k*.55); }

// —— 屋面底色 ——
vec3 aRoofBase(int t,float seed){ float r=aR(seed,1.),q=aR(seed,2.);
 if(t==${e.RLI}){return q<.60?aQ_tile(r)*1.12:aQ_rtile(r);}
 if(t==${e.RXC}){return q<.52?aQ_rtile(r)*vec3(1.,.96,.92):q<.80?aQ_tile(r)*vec3(1.35,1.28,1.2):vec3(.21,.15,.115)*(.8+.5*r);}
 if(t==${e.RIN}){return q<.34?aQ_rtile(r)*.95:q<.62?vec3(.21,.215,.215)*(.75+.6*r):q<.82?vec3(.16,.185,.19)*(.8+.5*r):vec3(.235,.17,.125)*(.8+.5*r);}
 if(t==${e.RWS}){return q<.55?aQ_rtile(r)*1.05:q<.78?vec3(.115,.12,.13)*(.8+.6*r):vec3(.10,.145,.11)*(.9+.5*r);}
 if(t==${e.RVI}){return q<.52?aQ_thatch(r):aQ_tile(r);}
 if(t==${e.RR})return aQ_rtile(r); if(t==${e.RTH})return aQ_thatch(r); if(t==${e.RSL})return vec3(.115,.125,.14)*(.75+.7*r); if(t==${e.RCU})return mix(vec3(.17,.32,.26),vec3(.12,.20,.17),r);
 if(t==${e.RM})return r<.4?vec3(.27,.28,.285):r<.7?vec3(.20,.125,.085):vec3(.17,.215,.23); return aQ_tile(r); }
// 瓦：per 垄距，row 叠距，cv 起伏
void aTile(inout Surf s,vec2 uv,vec3 b,float seed,float per,float row,float cv,vec2 f,float unit){
 float n=aF(per,f.x),m=aF(row,f.y),c=floor(uv.x/per),hc=hash21(vec2(c,seed*131.)),v=uv.y+hc*row,r=floor(v/row),h=hash21(vec2(c,r)+seed*17.);
 float x=fract(uv.x/per)-.5,p=.5+.5*cos(x*6.2832);
 // 整片的深浅：顺坡水痕、换过的瓦、青苔、每家不一样
 float g=fbm(vec2(uv.x*.55+seed*57.,uv.y*.26+seed*11.)),st=vnoise(vec2(uv.x*1.9+seed*71.,uv.y*.20)); vec3 a=b*(.62+.74*g)*(.86+.28*st);
 vec2 q=vec2(uv.x/1.9+seed*29.,uv.y/1.25+seed*7.),i=floor(q); i.x+=floor(hash11(i.y+3.)*4.); vec2 e=fract(q); float z=hash21(i+seed*3.); float pa=step(.86,z)*aF(.6,max(f.x,f.y)); a=mix(a,a*mix(vec3(1.42,1.36,1.28),vec3(.62,.63,.66),step(.94,z)),pa*.75);
 float mo=smoothstep(.56,.80,fbm(uv*.8+seed*83.+9.))*smoothstep(3.2,.0,uv.y); a=mix(a,vec3(.075,.092,.045),mo*.42*aR(seed,9.));
 a*=1.+(hc-.5)*.30*n+(h-.5)*.40*n*m; if(unit>0.){float w=hash11(floor(unit)*3.7+seed*97.);a*=.84+.34*w;}
 a*=mix(.86,.52+.62*p,n*cv); a*=1.-.34*m*aPt(v,row,0.,row*.24,f.y)*cv; a*=1.-.10*(1.-n)*aPt(uv.x,per*4.,0.,per*2.,f.x);
 s.alb=a; s.dn=vec2(sin(x*6.2832)*-.75*n*cv,-.22*m*cv*(1.-fract(v/row))); s.rough=.88; }

void aRoof(int t,vec2 uv,float seed,vec4 col,vec2 f,inout Surf s){
 vec3 b=aRoofBase(t,seed); float q=aR(seed,2.);
 if(t==${e.RT}||t==${e.RLI}&&q<.60||t==${e.RVI}&&q>=.52){aTile(s,uv,b,seed,.24,.17,1.,f,t==${e.RLI}?(uv.x-50.)/4.2+40.:0.);return;}
 if(t==${e.RR}||t==${e.RLI}||t==${e.RXC}||t==${e.RWS}&&q<.55||t==${e.RIN}&&q<.34){aTile(s,uv,b,seed,.33,.36,.75,f,t==${e.RLI}?(uv.x-50.)/4.2+40.:t==${e.RXC}?(uv.x-50.)/12.+20.:0.);return;}
 if(t==${e.RSL}||t==${e.RWS}){ // 石板、平瓦
  float r=floor(uv.y/.28),x=uv.x+.15*mod(r,2.),h=hash21(vec2(floor(x/.3),r)+seed*9.),n=aF(.28,max(f.x,f.y)); vec3 a=b*(.74+.52*fbm(uv*vec2(.6,.35)+seed*31.)); a*=1.+(h-.5)*.55*n; a*=1.-.4*aPt(uv.y,.28,0.,.05,f.y)*n; a=mix(a,a*vec3(1.2,1.1,.95),step(.9,h)*n); s.alb=a;s.dn=vec2(0.,-.12*n);s.rough=.62;return;}
 if(t==${e.RTH}||t==${e.RVI}){ // 茅草
  float a1=vnoise(vec2(uv.x*9.+seed*40.,uv.y*1.4)),a2=vnoise(vec2(uv.x*31.,uv.y*3.+seed*9.)),n=aF(.11,f.x); float g=fbm(uv*vec2(.8,.5)+seed*23.); vec3 a=b*(.58+.62*g)*(.82+.36*a1)*mix(1.,.72+.56*a2,n); a*=1.-.35*aPt(uv.y+.12*vnoise(vec2(uv.x*2.,1.)),.62,0.,.10,f.y)*aF(.5,f.y); a=mix(a,vec3(.085,.10,.05),smoothstep(.55,.78,fbm(uv*.7+seed*61.))*.5); s.alb=a;s.rough=1.;s.dn=vec2((a2-.5)*.5*n,-.1);return;}
 if(t==${e.RM}||t==${e.RIN}){ // 波纹铁皮、石棉瓦
  float n=aF(.15,f.x),x=fract(uv.x/.15)-.5,sh=floor(uv.x/.9),h=hash21(vec2(sh+floor(uv.y/2.4)*7.,floor(uv.y/2.4)+seed*77.)),g=fbm(uv*vec2(.5,.22)+seed*13.); vec3 a=b*(.72+.5*g)*(.86+.28*mix(.5,h,aF(.9,f.x))); float ru=smoothstep(.52,.78,fbm(uv*vec2(1.1,.32)+seed*47.)); a=mix(a,vec3(.20,.095,.05)*(.7+.6*g),ru*.62*(.35+.65*aR(seed,4.))); a*=1.-.35*aPt(uv.y,2.4,0.,.06,f.y)-.12*aPt(uv.x,.9,0.,.05,f.x); a*=mix(1.,.78+.40*(.5+.5*cos(x*6.2832)),n); s.alb=a;s.dn=vec2(sin(x*6.2832)*-.55*n,0.);s.rough=.55;s.metal=.12;return;}
 if(t==${e.RCU}){float g=fbm(uv*vec2(1.2,.5)+seed*31.); s.alb=b*(.7+.6*g)*(1.-.3*aPt(uv.x,.6,0.,.05,f.x)); s.rough=.55;return;}
 if(t==${e.RG}||t==${e.RGLZ}){ // 玻璃天窗：框格、积灰
  vec2 P=t==${e.RG}?vec2(1.1,1.4):vec2(.62,1.15); float m=max(aPt(uv.x,P.x,0.,.09,f.x),aPt(uv.y,P.y,0.,.08,f.y)); float g=fbm(uv*.9+seed*21.),h=aId(uv,P,seed,3.,f); vec3 a=mix(vec3(.085,.115,.125),vec3(.20,.225,.22),g*.8+h*.25); s.alb=mix(a,vec3(.30,.31,.30),m*.8); s.rough=mix(.22,.6,g*.7); s.metal=.0; s.emi=vec3(0.);return;}
 // 平屋面：油毡、水泥、砾石、方砖；补丁、水渍、分缝
 float r=aR(seed+col.a*3.1,3.),k=aR(seed+col.a*1.7,5.); vec3 a=aQ_roof(r); if(t==${e.RTE})a=mix(vec3(.36,.335,.29),aQ_rtile(k)*1.25,step(.55,r)); if(t==${e.RGR})a=mix(vec3(.30,.30,.285),vec3(.40,.37,.32),k);
 float g=fbm(uv*.16+seed*41.),g2=fbm(uv*.7+seed*11.); a*=(.72+.52*g)*(.86+.28*g2);
 if(t==${e.RTE}){float m=max(aPt(uv.x,.4,0.,.03,f.x),aPt(uv.y,.4,0.,.03,f.y)); a*=1.-.35*m; a*=.85+.3*aId(uv,vec2(.4),seed,1.,f);}
 else if(k<.5){ float rl=floor(uv.x/1.0); a*=.90+.20*mix(.5,hash21(vec2(rl,seed*77.)),aF(1.,f.x)); a*=1.-.30*aPt(uv.x,1.,0.,.07,f.x); }
 else { a*=1.-.34*max(aPt(uv.x,4.,0.,.07,f.x),aPt(uv.y,4.,0.,.07,f.y)); a*=.90+.2*aId(uv,vec2(4.),seed,2.,f); }
 vec2 i=floor(uv/vec2(3.1,2.3)+seed*17.); float z=hash21(i+seed*5.); vec2 e=fract(uv/vec2(3.1,2.3)+seed*17.); float bx=step(.12,e.x)*step(e.x,.12+.7*hash21(i+1.))*step(.15,e.y)*step(e.y,.15+.7*hash21(i+2.)); a=mix(a,a*mix(vec3(.58),vec3(1.42,1.40,1.36),step(.90,z)),bx*step(.74,z)*.7*aF(1.2,max(f.x,f.y)));
 float po=smoothstep(.60,.72,fbm(uv*.24+seed*67.+5.)); a*=1.-.30*po; s.rough=mix(.92,.55,po);
 if(t==${e.RGR}){ // 屋顶绿化：草坪块、花坛、铺地
  vec2 P=vec2(7.5,6.); vec2 j=floor(uv/P+.3),d=fract(uv/P+.3); float gr=step(.42,hash21(j+seed*9.))*step(.12,d.x)*step(.14,d.y); vec3 gc=mix(vec3(.065,.115,.030),vec3(.11,.155,.05),g2); gc*=.7+.6*vnoise(uv*1.4+seed*5.); a=mix(a,gc,gr); s.rough=.95; }
 s.alb=a; }

// —— 墙 ——
void surface(int type,vec2 uv,float seed,vec4 col,float px,float night,inout Surf s){
 vec2 fw=vec2(length(vec2(dFdx(uv.x),dFdy(uv.x))),length(vec2(dFdx(uv.y),dFdy(uv.y)))); vec2 f=clamp(fw,vec2(px*.35),vec2(px*3.+1e-3)); float fm=max(f.x,f.y);
 int A=int(col.a*255.+.5); s.rough=.9; s.metal=0.; s.dn=vec2(0.); s.emi=vec3(0.); s.ao=1.; s.alb=vec3(.5);
 float r1=aR(seed,1.),r2=aR(seed,2.),r3=aR(seed,3.),r4=aR(seed,4.); vec3 warm=vec3(1.,.60,.26),oil=vec3(1.,.50,.18),cool=vec3(.80,.90,1.);
 if(type>=100&&type<=${e.RDL}&&type!=${e.RDG}){aRoof(type,uv,seed,vec4(col.rgb,float(A)),f,s);s.alb*=col.rgb;return;}
 vec3 c=vec3(.5);

 // 粉墙、土墙、板壁 —— 农舍和江南房子
 if(type==${e.PLA}||type==${e.PLAW}||type==${e.MUD}||type==${e.PLK}||type==${e.STB}){
  c=type==${e.MUD}?mix(aQ_mud(r1),aQ_pla(r2),step(.62,r3)*.85):type==${e.PLK}?aQ_wood(r1)*1.25:type==${e.STB}?mix(vec3(.30,.285,.26),vec3(.24,.235,.23),r2):aQ_pla(r1);
  if(type==${e.PLK}){float h=hash21(vec2(floor(uv.x/.22),seed*51.));c*=(.72+.5*mix(.5,h,aF(.22,f.x)))*(1.-.5*aPt(uv.x,.22,0.,.025,f.x))*(.8+.4*vnoise(vec2(uv.x*5.,uv.y*.6)));aAge(c,uv,seed,.6,.8,f);}
  else if(type==${e.STB}){c*=1.-.35*max(aPt(uv.y,.3,0.,.03,f.y),aPt(uv.x+.35*mod(floor(uv.y/.3),2.),.9,0.,.03,f.x));aAge(c,uv,seed,.5,.5,f);}
  else {aAge(c,uv,seed,type==${e.MUD}?1.:.95,1.5,f); if(type!=${e.MUD}){float pe=smoothstep(.62,.70,fbm(uv*.62+seed*19.+2.))*smoothstep(3.4,.4,uv.y)*step(.35,r4);c=mix(c,aBrick(vec3(.235,.235,.225),uv,seed,f),pe*.85);}}
  s.alb=c;
  if(type==${e.PLAW}||type==${e.MUD}&&A>0){ vec2 P=vec2(3.3,3.1); vec2 w=vec2(uv.x,uv.y+(type==${e.MUD}?.0:.0)); float id=hash21(floor(w/P)+seed*53.),up=step(3.1,uv.y);
   float has=up>.5?step(.16,id):step(.42,id); vec4 R=up>.5?vec4(1.05,.95,2.25,2.05):vec4(1.15,1.25,2.15,2.25); if(type==${e.MUD})R=vec4(1.2,1.0,2.0,1.75); vec3 W=aWin(w,P,R,.09,vec2(2.,3.),.05,f)*has;
   // 门：正面隔一间有一樘
   float dr=(A==1&&up<.5&&id<=.42)?1.:0.; vec3 D=aWin(w,P,vec4(.95,-.4,2.35,2.25),.10,vec2(2.,1.),.05,f)*dr; float lid=aPt(w.x,P.x,R.x-.18,R.z+.18,f.x)*aPt(w.y,P.y,R.w+.02,R.w+.16,f.y)*has;
   s.alb=mix(s.alb,vec3(.085,.085,.085),lid*.85); s.alb*=1.-.30*aPt(w.x,P.x,R.x-.1,R.z+.25,f.x)*aPt(w.y,P.y,R.y-.55,R.y,f.y)*has*.6;
   vec3 wd=aQ_door(r3)*1.15; s.alb=mix(s.alb,wd,max(W.y,D.x)); aGlass(s,W.z,id,fract(id*17.),oil,.45,.55,night,aF(1.2,fm)); s.alb=mix(s.alb,wd*.8,D.z); s.alb*=1.-.45*aPt(w.y,P.y,R.w-.22,R.w,f.y)*W.x; s.emi+=night*oil*D.z*step(.6,fract(id*9.))*.10; }
  s.alb*=col.rgb; return; }

 // 木构立面：0 住家门窗，1 铺面排门板，2 楼上花格窗，3 厅堂隔扇，4 老虎窗
 if(type==${e.TIM}){ vec3 wd=aQ_wood(r1)*mix(vec3(1.),vec3(1.10,.80,.70),step(.62,r2)); wd*=.8+.4*vnoise(vec2(uv.x*3.,uv.y*.7)+seed*9.); s.alb=wd; s.rough=.8; vec2 P=vec2(3.5,99.);
  if(A==4){ vec3 W=aWin(uv,P,vec4(.45,.22,3.05,1.02),.10,vec2(3.,2.),.09,f); s.alb=mix(aQ_trim(r3)*.95,wd*1.2,.5); s.alb=mix(s.alb,vec3(.62,.58,.50),W.y*.7); aGlass(s,W.z,r2,r3,warm,.5,.8,night,1.); s.alb*=col.rgb; return; }
  float po=aPt(uv.x+.11,3.5,0.,.22,f.x); float id=hash21(vec2(floor(uv.x/3.5),seed*41.)); 
  if(A==1){ // 有的开着（黑洞洞的铺子、有货），有的上着门板
   float op=step(.36,id); float bd=floor(uv.x/.35),hb=hash21(vec2(bd,seed*9.)); vec3 pl=wd*(.75+.5*mix(.5,hb,aF(.35,f.x)))*(1.-.5*aPt(uv.x,.35,0.,.03,f.x)); vec3 inn=vec3(.022,.018,.014)+vec3(.05,.035,.02)*smoothstep(1.6,.6,uv.y); float ct=aBx(uv.y,.1,.95,f.y); vec3 cn=wd*.9; float gd=vnoise(vec2(uv.x*2.6,uv.y*3.)+seed*31.); inn=mix(inn,mix(aQ_goods(gd),aQ_cloth(fract(gd*5.)),.4)*.38,aBx(uv.y,.95,2.0,f.y)*smoothstep(.45,.7,gd)); inn=mix(inn,cn,ct*.8);
   s.alb=mix(pl,inn,op); s.emi+=night*oil*op*(.20+.35*gd)*smoothstep(.2,1.2,uv.y)*.55; s.alb=mix(s.alb,wd*1.15,max(po,aBx(uv.y,2.55,2.95,f.y))); }
  else if(A==2){ float lo=aBx(uv.y,3.1,3.95,f.y),ey=aBx(uv.y,5.15,9.,f.y); vec3 W=aWin(vec2(uv.x,uv.y-3.95),vec2(.875,99.),vec4(.05,.04,.825,1.22),.07,vec2(3.,4.),.035,f); s.alb=mix(s.alb,wd*.7,lo*aPt(uv.x,.875,.1,.775,f.x)*.6); float in2=1.-lo-ey; float g=W.z*in2; aGlass(s,g*.9,hash21(vec2(floor(uv.x/.875),seed*7.)),id,oil,.4,.42,night,aF(.875,f.x)); s.alb=mix(s.alb,vec3(.42,.36,.27),g*.28); s.alb=mix(s.alb,wd*1.2,max(po,max(aBx(uv.y,3.9,4.02,f.y),aBx(uv.y,5.1,5.25,f.y)))); }
  else { float pn=aPt(uv.x,.875,.04,.835,f.x); float yy=uv.y>3.05?uv.y-2.95:uv.y; float lt=aBx(yy,1.25,2.55,f.y)*pn,pl=aBx(yy,.45,1.1,f.y)*pn; float lx=max(aPt(uv.x,.16,0.,.05,f.x),aPt(uv.y,.16,0.,.05,f.y)); lx=mix(.55,lx,aF(.16,fm)); s.alb*=1.-.45*pl; s.alb=mix(s.alb,vec3(.05,.045,.04),lt*(1.-lx)); s.emi+=night*oil*lt*(1.-lx)*.26*step(.35,id); s.alb=mix(s.alb,wd*1.25,po); float fr=aBx(uv.y,2.7,3.05,f.y); s.alb*=1.-.35*fr; if(A==3){s.alb*=vec3(.74,.60,.53);} }
  s.alb*=col.rgb; return; }

 // 里弄 —— 砖墙为主，七成青砖三成红砖，可有白粉
 if(type>=${e.LIF}&&type<=${e.LISH}){ float red=step(.66,r2),un=floor(uv.x/4.2),hu=hash21(vec2(un,seed*37.)); vec3 b=mix(aQ_grey(r1),aQ_red(r1),red); b*=.90+.2*hu; c=aBrick(b,uv,seed,f); vec3 rb=aQ_red(r3)*.95; vec3 tr=mix(aQ_trim(r4),b*1.3,.25);
  // 砖带（青砖墙夹红砖）
  float bd=(1.-red)*(aBx(uv.y,3.62,3.92,f.y)+aBx(uv.y,6.55,6.85,f.y)+aBx(uv.y,9.9,10.2,f.y)); c=mix(c,rb*(.85+.3*vnoise(uv*2.)),bd*.8);
  if(type==${e.LIF}){ // 天井里的木窗门面：两层，整开间都是窗，砖垛很窄
   vec3 wd=mix(aQ_wood(r3)*1.25,aQ_door(r4)*1.3,.5); float pi=aPt(uv.x+.22,4.2,0.,.44,f.x); s.alb=wd; vec3 W1=aWin(uv,vec2(.6,99.),vec4(.04,.35,.56,2.75),.07,vec2(1.,3.),.05,f),W2=aWin(vec2(uv.x,uv.y-4.45),vec2(.6,99.),vec4(.04,0.,.56,1.75),.06,vec2(2.,3.),.04,f); float o=aId(uv,vec2(1.2,3.4),seed,2.,f),k=aF(1.2,fm); s.alb=mix(s.alb,mix(vec3(.55,.50,.41),wd*1.2,step(.5,r3)),W2.y); aGlass(s,max(W1.z,W2.z),o,fract(o*11.),warm,.5,.75,night,k); vec3 sp=aBrick(b,uv,seed,f); s.alb=mix(s.alb,sp,max(pi,max(aBx(uv.y,3.3,4.35,f.y),aBx(uv.y,6.45,9.,f.y)*.9))); s.alb=mix(s.alb,tr,aBx(uv.y,4.28,4.42,f.y)*(1.-pi)); aAge(s.alb,uv,seed,.6,1.2,f); s.alb*=col.rgb; return; }
  if(type==${e.LIR}){ // 背面和侧面：每家两列小窗，高低错半层
   aAge(c,uv,seed,.8,1.6,f); s.alb=mix(c,mix(aQ_pla(r3),c,.2),step(.78,hu)*.9); vec2 P=vec2(2.1,3.25); vec2 w=vec2(uv.x,uv.y-.1); float id=hash21(floor(w/P)+seed*23.),sm=step(.62,id); vec4 R=mix(vec4(.55,1.0,1.55,2.5),vec4(.72,1.45,1.38,2.35),sm); float has=step(.14,id); vec3 W=aWin(w,P,R,.08,vec2(2.,3.),.05,f)*has; float li=aPt(w.x,P.x,R.x-.12,R.z+.12,f.x)*(aPt(w.y,P.y,R.y-.13,R.y,f.y)+aPt(w.y,P.y,R.w,R.w+.17,f.y))*has; s.alb=mix(s.alb,tr,li*.85); s.alb=mix(s.alb,aQ_door(r4)*1.5+.03,W.y); aGlass(s,W.z,id,fract(id*13.),warm,.55,.8,night,aF(1.,fm)); s.alb*=1.-.45*aPt(w.y,P.y,R.w-.2,R.w,f.y)*W.x;
   // 落水管
   float dp=aPt(uv.x+.1,4.2,0.,.12,f.x); s.alb=mix(s.alb,vec3(.10,.10,.10),dp*.6); s.alb*=col.rgb; return; }
  if(type==${e.LIG}){ aAge(c,uv,seed,.9,1.6,f); s.alb=mix(c,aQ_pla(r3)*(.75+.4*fbm(uv*.5+seed*9.)),step(.80,r4)*.9); s.alb*=col.rgb; return; }
  if(type==${e.LIGATE}){ // 石库门前墙：清水砖或水泥拉毛，勒脚，压顶
   float cem=step(.60,hash11(seed*83.+floor(un/2.)*.31)); vec3 ce=mix(vec3(.36,.345,.31),vec3(.29,.285,.27),r3)*(.8+.4*vnoise(uv*1.7+seed*9.)); c=mix(c,ce,cem*.85); aAge(c,uv,seed,.95,1.5,f); c=mix(c,tr*.75,aBx(uv.y,-.5,.62,f.y)*.8); c=mix(c,tr*.9,aBx(uv.y,4.15,4.3,f.y)*.7); float dp=aPt(uv.x+.08,4.2,0.,.16,f.x); c*=1.-.25*dp; s.alb=c*col.rgb; return; }
  // 沿街铺面 LISH：a 0 巴洛克水泥，1 木阳台，2 砖
  { vec3 st=A==0?aQ_stucco(r1):A==1?mix(aQ_stucco(r3),c,.35):c; aAge(st,uv,seed,.7,.6,f); s.alb=st; vec2 P=vec2(1.4,3.3); vec2 w=vec2(uv.x,uv.y-4.2); float up=step(4.2,uv.y); if(up>.5&&uv.y<10.6){ vec4 R=vec4(.30,.55,1.10,2.55); vec3 W=aWin(w,P,R,.08,vec2(2.,4.),.05,f); float id=aId(w,P,seed,1.,f),sur=aPt(w.x,P.x,R.x-.13,R.z+.13,f.x)*aPt(w.y,P.y,R.y-.15,R.w+.18,f.y); vec3 t2=A==2?aQ_trim(r4):st*1.18; s.alb=mix(s.alb,t2,sur*.8); s.alb=mix(s.alb,A==1?aQ_wood(r2)*1.2:vec3(.38,.35,.29),W.y); aGlass(s,W.z,id,fract(id*13.),warm,.6,.9,night,aF(1.2,fm)); s.alb*=1.-.4*aPt(w.y,P.y,R.w-.2,R.w,f.y)*W.x; float pl=aPt(uv.x+.24,4.2,0.,.48,f.x); s.alb=mix(s.alb,(A==2?rb:st*1.10),pl*(1.-W.x)*.6); s.alb*=1.-.3*aPt(w.y,P.y,3.12,3.22,f.y); s.alb=mix(s.alb,t2*1.05,aPt(w.y,P.y,3.0,3.12,f.y)); }
   else if(up<.5){ // 店面：招牌、橱窗、排门
    float x=uv.x-un*4.2,sh=hu,op=step(.25,sh); float sb=aBx(uv.y,3.0,3.85,f.y); vec3 sc=aQ_sign(fract(hu*7.3)); float gx=vnoise(vec2(uv.x*3.4,un*5.+seed*77.)); float ch=aPt(uv.x+.2,.62,.09,.50,f.x)*aBx(uv.y,3.2,3.66,f.y)*aBx(x,.9,3.3,f.x)*step(.28,hash21(vec2(floor(uv.x/.62),un)+seed)); vec3 cc=mix(vec3(.72,.56,.22),vec3(.80,.77,.68),step(.5,fract(hu*3.1))); s.alb=mix(st*.8,mix(sc,cc,ch*.85*mix(.6,1.,aF(.5,f.x))),sb); s.emi+=night*sb*mix(sc*.6,cc,ch)*.55*step(.3,sh);
    vec3 W=aWin(vec2(uv.x,uv.y),vec2(4.2,99.),vec4(.32,.42,3.88,2.95),.10,vec2(4.,1.),.10,f); float dg=vnoise(vec2(uv.x*2.2,uv.y*2.6)+seed*41.); vec3 inn=mix(vec3(.03,.028,.025),aQ_cloth(dg)*.45,smoothstep(.42,.7,dg)*aBx(uv.y,.5,1.9,f.y)); vec3 bo=aQ_wood(r3)*(1.-.45*aPt(uv.x,.38,0.,.03,f.x)); float lo=aBx(uv.y,-.4,3.,f.y); s.alb=mix(s.alb,aQ_door(fract(hu*5.))*1.3,W.y*lo); s.alb=mix(s.alb,mix(bo,inn,op),W.z); s.rough=mix(s.rough,.3,W.z*op); s.emi+=night*warm*W.z*op*(.55+.5*dg)*.95; }
   s.alb*=col.rgb; return; }
 }

 // 花园洋房
 if(type==${e.VIL}||type==${e.VILG}){ float k=r2; vec3 b=k<.55?aQ_stucco(r1):k<.8?aQ_red(r1)*1.05:aQ_grey(r1)*1.2; c=k<.55?b*(.86+.28*vnoise(uv*6.)*aF(.2,fm)+.1):aBrick(b,uv,seed,f); aAge(c,uv,seed,.55,1.1,f); vec3 tr=k<.55?vec3(.62,.59,.52):vec3(.60,.56,.47); c=mix(c,vec3(.30,.285,.26),aBx(uv.y,-.5,.55,f.y)*.75); s.alb=c;
  if(type==${e.VILG}){ if(A==1&&r3>.35){ vec3 wh=mix(vec3(.68,.64,.55),aQ_stucco(r1),.3); float bm=max(aPt(uv.x+.09,.8,0.,.17,f.x),aPt(uv.y,1.05,0.,.17,f.y)); vec2 q=vec2(uv.x-floor(uv.x/.8)*.8,uv.y-floor(uv.y/1.05)*1.05); float dg=step(.55,hash21(floor(uv/vec2(.8,1.05))+seed*7.))*(1.-smoothstep(.06,.06+fm,abs(q.y/1.05-q.x/.8)*.6)); s.alb=mix(wh,vec3(.075,.050,.034),max(bm,dg)*.92); } s.alb*=col.rgb; return; }
  vec2 P=vec2(3.,3.15); vec2 w=vec2(uv.x,uv.y-.35); float id=hash21(floor(w/P)+seed*29.); vec4 R=A==2?vec4(.12,.55,2.88,2.55):mix(vec4(.80,.75,2.20,2.40),vec4(.95,.95,2.05,2.40),step(.6,id)); vec3 W=aWin(w,P,R,.09,A==2?vec2(6.,3.):vec2(3.,4.),.05,f); float sur=aPt(w.x,P.x,R.x-.12,R.z+.12,f.x)*aPt(w.y,P.y,R.y-.14,R.w+.14,f.y); float shu=(A==0&&r4>.45)?aPt(w.y,P.y,R.y,R.w,f.y)*(aPt(w.x,P.x,R.x-.55,R.x-.05,f.x)+aPt(w.x,P.x,R.z+.05,R.z+.55,f.x)):0.; vec3 sc=r3<.5?vec3(.045,.11,.075):r3<.8?vec3(.17,.075,.045):vec3(.09,.14,.18); s.alb=mix(s.alb,tr,sur); s.alb=mix(s.alb,sc*(1.-.4*aPt(uv.y,.09,0.,.04,f.y)*aF(.09,f.y)),shu); s.alb=mix(s.alb,vec3(.66,.64,.58),W.y); aGlass(s,W.z,id,fract(id*13.),warm,.6,.95,night,aF(1.3,fm)); s.alb*=1.-.4*aPt(w.y,P.y,R.w-.2,R.w,f.y)*W.x; s.alb*=col.rgb; return; }

 // 外廊式洋行
 if(type==${e.ARC}){ c=aQ_stucco(r1); aAge(c,uv,seed,.6,1.2,f); vec2 P=vec2(3.6,4.5); vec2 w=vec2(uv.x,uv.y-.55); float id=aId(w,P,seed,1.,f);
  if(A==1){ float o=aArch(w,P,vec4(1.05,.05,2.55,3.35),f); vec3 W=aWin(w,P,vec4(1.05,.05,2.55,3.35),.10,vec2(2.,4.),.06,f); s.alb=mix(c,vec3(.52,.50,.44),aArch(w,P,vec4(.88,.0,2.72,3.55),f)); s.alb=mix(s.alb,mix(vec3(.05,.10,.075),vec3(.13,.075,.045),step(.5,r3)),o); aGlass(s,W.z*o,id,fract(id*13.),warm,.55,.85,night,aF(1.5,fm)); }
  else { float o=aArch(w,P,vec4(.42,.0,3.18,3.75),f); float bal=o*aPt(w.y,P.y,0.,.95,f.y)*step(4.5,w.y+0.); s.alb=mix(c,vec3(.055,.05,.045),o*.92); s.alb=mix(s.alb,c*(.95-.45*aPt(uv.x,.3,.08,.22,f.x)),bal); s.emi+=night*warm*o*(1.-bal)*step(.4,id)*.38*(.4+.6*id); s.alb=mix(s.alb,c*1.14,aPt(w.y,P.y,4.02,4.5,f.y)*.7); }
  s.alb*=col.rgb; return; }

 // 西式石面大楼：a 8=屋顶退层（没有底层）9=背街素墙
 if(type==${e.STN}||type==${e.STNB}||type==${e.STNR}||type==${e.CLOCK}||type==${e.TRIM}){ float k=r2; vec3 b=k<.46?aQ_stone(r1):k<.70?aQ_stucco(r1):k<.88?aQ_red(r1)*1.02:aQ_grey(r1)*1.12; bool br=k>=.70; vec3 tr=br?aQ_stone(r3):b*1.10;
  if(type==${e.TRIM}){ c=k<.95?mix(aQ_trim(r3),tr,.6):tr; float g=fbm(uv*vec2(.8,.5)+seed*9.); c*=.80+.30*g; c*=1.-.22*smoothstep(.55,.9,vnoise(vec2(uv.x*2.1+seed*31.,uv.y*.3))); s.alb=c*col.rgb; s.rough=.85; return; }
  if(type==${e.CLOCK}){ // 钟楼：四面大钟
   s.alb=tr*.9; vec2 P=vec2(2.52,99.); float i=floor(uv.x/2.52); vec2 q=vec2(uv.x-i*2.52-1.26,uv.y-34.9-2.1); s.alb=mix(s.alb,vec3(.05),aPt(uv.x,2.52,.5,2.02,f.x)*.7); if(mod(i,2.)<.5){float d=length(q); float cf=1.-smoothstep(1.02,1.02+fm,d); s.alb=mix(s.alb,vec3(.78,.76,.68),cf); s.alb=mix(s.alb,vec3(.04),(smoothstep(.84,.9,d)-smoothstep(.98,1.02,d))*cf); float hd=max(aBx(q.x,-.05,.05,fm)*aBx(q.y,-.05,.74,fm),aBx(q.y,-.05,.05,fm)*aBx(q.x,-.05,.5,fm)); s.alb=mix(s.alb,vec3(.03),hd); s.emi+=night*vec3(1.,.86,.55)*cf*(1.-hd)*1.2; } s.alb*=col.rgb; return; }
  bool rear=type==${e.STNR}; if(rear&&k<.70)b=mix(b,aQ_grey(r3)*1.25,.55); float y=uv.y; bool attic=A==8; float g0=attic?y:y-5.2;
  if(br||rear)c=aBrick(b,uv,seed,f); else { float jy=aPt(y,.5,0.,.035,f.y),jx=aPt(uv.x+.6*mod(floor(y/.5),2.),1.2,0.,.03,f.x); c=b*(1.-.20*max(jy,jx)); c*=.94+.12*aId(vec2(uv.x+.6*mod(floor(y/.5),2.),y),vec2(1.2,.5),seed,5.,f); }
  aAge(c,uv,seed,.62,1.2,f); s.alb=c; if(type==${e.STNB}){s.alb*=col.rgb;return;}
  float fl=floor(g0/4.),id=aId(vec2(uv.x,g0),vec2(3.6,4.),seed,1.,f),kk=aF(1.6,fm);
  if(A==9){s.alb*=col.rgb;return;}
  if(rear){ vec2 P=vec2(1.8,4.); vec4 R=vec4(.42,1.0,1.38,2.9); vec3 W=aWin(vec2(uv.x,g0),P,R,.08,vec2(2.,3.),.05,f); float i2=aId(vec2(uv.x,g0),P,seed,4.,f); s.alb=mix(s.alb,tr*.85,aPt(uv.x,1.8,.3,1.5,f.x)*(aPt(g0,4.,.86,1.,f.y)+aPt(g0,4.,2.9,3.1,f.y))); s.alb=mix(s.alb,vec3(.30,.30,.28),W.y); aGlass(s,W.z,i2,fract(i2*13.),warm,.5,.8,night,kk); s.alb=mix(s.alb,vec3(.10),aPt(uv.x+.1,7.2,0.,.16,f.x)*.6); s.alb*=1.-.4*aPt(g0,4.,2.68,2.9,f.y)*W.x; s.alb*=col.rgb; return; }
  if(g0<0.){ // 底层：粗石、大拱窗
   s.alb=c*(1.-.36*aPt(y,.65,0.,.07,f.y)*aF(.5,f.y)); float ar=step(.5,r4); vec4 R=vec4(.62,.55,2.98,4.25); float o=ar>.5?aArch(vec2(uv.x,y),vec2(3.6,99.),R,f):aPt(uv.x,3.6,R.x,R.z,f.x)*aBx(y,R.y,R.w,f.y); vec3 W=aWin(vec2(uv.x,y),vec2(3.6,99.),R,.12,vec2(3.,3.),.09,f); s.alb=mix(s.alb,tr*1.03,ar>.5?aArch(vec2(uv.x,y),vec2(3.6,99.),R+vec4(-.25,0.,.25,.28),f):aPt(uv.x,3.6,R.x-.2,R.z+.2,f.x)*aBx(y,R.y,R.w+.3,f.y)); s.alb=mix(s.alb,mix(vec3(.07,.06,.05),vec3(.05,.075,.065),r3),o); aGlass(s,W.z*o,id,fract(id*13.),warm,.75,1.15,night,kk); s.alb*=1.-.45*aBx(y,R.w-.35,R.w,f.y)*o; s.alb*=col.rgb; return; }
  vec2 w=vec2(uv.x,g0); float sty=r3; vec3 W; vec4 R; float o,sur; vec2 P=vec2(3.6,4.);
  if(sty<.30){R=vec4(1.02,.85,2.58,3.25);W=aWin(w,P,R,.09,vec2(2.,3.),.07,f);sur=aPt(w.x,P.x,R.x-.22,R.z+.22,f.x)*aPt(w.y,P.y,R.y-.16,R.w+.26,f.y);}
  else if(sty<.58){P=vec2(1.8,4.);R=vec4(.42,.85,1.40,3.15);W=aWin(w,P,R,.08,vec2(2.,3.),.06,f);sur=aPt(w.x,P.x,R.x-.14,R.z+.14,f.x)*aPt(w.y,P.y,R.y-.16,R.w+.22,f.y);id=aId(w,P,seed,1.,f);}
  else if(sty<.80){R=vec4(.95,.85,2.65,3.45);float ao=aArch(w,P,R,f);W=aWin(w,P,R,.09,vec2(2.,4.),.07,f)*ao;W.x=ao;sur=aArch(w,P,R+vec4(-.24,-.1,.24,.26),f);}
  else {R=vec4(.48,.95,3.12,3.10);W=aWin(w,P,R,.08,vec2(4.,3.),.07,f);sur=aPt(w.x,P.x,R.x-.1,R.z+.1,f.x)*aPt(w.y,P.y,R.y-.12,R.w+.12,f.y);}
  // 壁柱、楼层线、窗下墙
  float pl=(sty<.30||sty>=.80)?aPt(w.x+.32,3.6,0.,.64,f.x):0.; s.alb=mix(s.alb,tr*1.02,pl*.75); s.alb*=1.-.30*aPt(w.x-.32,3.6,0.,.14,f.x)*step(.01,pl+.02)*aF(.4,f.x)*step(.5,1.-step(.30,sty)*step(sty,.80)); s.alb=mix(s.alb,tr*1.05,aPt(w.y,4.,-0.+3.72,3.94,f.y)*.8); s.alb*=1.-.30*aPt(w.y,4.,3.52,3.72,f.y)*aF(.3,f.y);
  s.alb=mix(s.alb,tr*1.04,sur*.85); s.alb=mix(s.alb,r4<.5?vec3(.33,.31,.27):vec3(.07,.075,.07),W.y); aGlass(s,W.z,id,fract(id*13.),mix(warm,vec3(1.,.78,.5),r4),.58,1.0,night,kk); s.alb*=1.-.48*aPt(w.y,P.y,R.w-.28,R.w,f.y)*W.x; s.alb*=1.-.22*aPt(w.x,P.x,R.x,R.z,f.x)*aPt(w.y,P.y,R.y-.75,R.y-.16,f.y)*smoothstep(.35,.7,vnoise(vec2(w.x*2.,fl+seed*9.)))*aF(.6,f.y);
  if(attic)s.alb*=1.; s.alb*=col.rgb; return; }

 // 百货公司：底层橱窗 / 上面竖线条
 if(type==${e.SHOP}){ vec3 b=mix(aQ_stone(r1),vec3(.10,.095,.09),step(.6,r2)); aAge(b,uv,seed,.3,.6,f); s.alb=b; vec3 W=aWin(uv,vec2(4.5,99.),vec4(.32,.45,4.18,3.7),.10,vec2(3.,1.),.09,f); float id=aId(uv,vec2(4.5,99.),seed,1.,f),dg=vnoise(vec2(uv.x*1.6,uv.y*1.8)+seed*31.); vec3 show=mix(vec3(.06,.055,.05),aQ_cloth(dg),smoothstep(.40,.66,dg)*.45); s.alb=mix(s.alb,vec3(.28,.24,.15),W.y); s.alb=mix(s.alb,show,W.z); s.rough=mix(.8,.15,W.z); s.emi+=night*W.z*mix(vec3(1.,.72,.40),mix(vec3(1.,.45,.30),vec3(.55,.8,1.),step(.5,id)),.35)*(.7+.8*dg)*1.25; float sg=aBx(uv.y,3.95,5.0,f.y)*aPt(uv.x,4.5,.5,4.,f.x); vec3 sc=aQ_sign(fract(id*7.7)); float ch=aPt(uv.x,.8,.1,.62,f.x)*aBx(uv.y,4.15,4.8,f.y)*step(.3,hash21(vec2(floor(uv.x/.8),seed*9.))); s.alb=mix(s.alb,mix(sc,vec3(.78,.70,.45),ch*.8),sg*step(.35,id)); s.emi+=night*sg*step(.35,id)*mix(sc*.5,vec3(1.,.75,.35),ch)*.9; s.alb*=col.rgb; return; }
 if(type==${e.DECO}){ vec3 b=r2<.6?aQ_stone(r1):r2<.85?aQ_stucco(r1):aQ_red(r1); c=b*(1.-.14*aPt(uv.y,.6,0.,.03,f.y)); aAge(c,uv,seed,.5,.1,f); s.alb=c; vec2 P=vec2(2.4,4.4),w=vec2(uv.x,uv.y-5.6); vec4 R=vec4(.55,1.15,1.85,3.55); vec3 W=aWin(w,P,R,.08,vec2(2.,4.),.06,f); float id=aId(w,P,seed,1.,f); float ch=aPt(w.x,P.x,.40,2.0,f.x); s.alb=mix(s.alb,c*.70,ch*.8); s.alb=mix(s.alb,c*1.16,aPt(w.x+.40,P.x,.55,.70,f.x)*.0+aPt(w.x+.12,P.x,0.,.24,f.x)*.8); s.alb*=1.-.28*ch*aPt(w.y,P.y,3.75,4.4,f.y)*(.5+.5*aPt(w.x,.3,0.,.15,f.x)); s.alb=mix(s.alb,vec3(.10,.115,.10),W.y); aGlass(s,W.z,id,fract(id*13.),mix(warm,vec3(1.,.8,.5),r4),.7,1.05,night,aF(1.6,fm)); s.alb*=1.-.45*aPt(w.y,P.y,R.w-.25,R.w,f.y)*W.x; s.alb*=col.rgb; return; }

 // 工业
 if(type==${e.FAC}||type==${e.FACB}||type==${e.WARE}||type==${e.FCON}){ vec3 b=aQ_ind(r1); bool br=aL(b)<.21; c=br?aBrick(b,uv,seed,f):b*(.85+.3*vnoise(uv*1.3+seed*7.)); aAge(c,uv,seed,1.,1.8,f); vec3 tr=mix(aQ_trim(r3)*.85,b*1.3,.35); s.alb=c; if(type==${e.FACB}){s.alb=mix(s.alb,tr,aBx(uv.y,-.5,.7,f.y)*.5);s.alb*=col.rgb;return;}
  if(type==${e.WARE}){ vec2 P=vec2(4.,3.85); vec2 w=vec2(uv.x,uv.y-.2); vec4 R=vec4(1.35,1.35,2.65,2.85); float id=aId(w,P,seed,1.,f); vec3 W=aWin(w,P,R,.08,vec2(3.,3.),.05,f); float pl=aPt(w.x+.35,4.,0.,.7,f.x); s.alb=mix(s.alb,s.alb*1.16,pl*.7); s.alb*=1.-.25*aPt(w.x-.35,4.,0.,.16,f.x); s.alb=mix(s.alb,tr,aPt(w.y,3.85,3.55,3.8,f.y)*.7); s.alb=mix(s.alb,tr,aPt(w.x,4.,1.2,2.8,f.x)*(aPt(w.y,3.85,1.2,1.35,f.y)+aPt(w.y,3.85,2.85,3.1,f.y))*.9); s.alb=mix(s.alb,vec3(.11,.12,.115),W.y); aGlass(s,W.z,id,.5,warm,.3,.6,night,aF(1.3,fm)); s.alb*=col.rgb; return; }
  // 大钢窗：0 高窗两段，1 办公楼，2 矮披屋，3 大厂房
  vec2 P=vec2(6.,99.); float id=hash21(vec2(floor(uv.x/6.),seed*13.)); vec4 R=A==2?vec4(.7,1.6,5.3,3.6):vec4(.75,1.5,5.25,8.6); if(A==1){P=vec2(3.,3.7);R=vec4(.65,.95,2.35,2.75);} if(A==3)R=vec4(.6,2.2,5.4,8.9); vec2 w=A==1?vec2(uv.x,uv.y-.35):uv; vec2 n=A==1?vec2(3.,4.):A==2?vec2(8.,4.):vec2(8.,12.); vec3 W=aWin(w,P,R,.09,n,.055,f); if(A!=1){float mid=aBx(uv.y,5.2,5.75,f.y)*(A==2?0.:1.);W*=1.-mid;s.alb=mix(s.alb,tr,mid*aPt(uv.x,6.,.75,5.25,f.x)*.5);} float pn=hash21(floor(vec2(uv.x,uv.y)/vec2(.56,.59))+seed*7.); s.alb=mix(s.alb,tr,(aPt(w.x,P.x,R.x-.15,R.z+.15,f.x)*(aPt(w.y,P.y,R.y-.18,R.y,f.y)+aPt(w.y,P.y,R.w,R.w+.25,f.y)))*.85); s.alb=mix(s.alb,vec3(.13,.15,.145),W.y); vec3 a0=s.alb; float ii=A==1?aId(w,P,seed,2.,f):id; aGlass(s,W.z,mix(.6,pn,aF(.56,fm)),.4,vec3(1.,.80,.52),A==1?.5:.72,A==1?.8:.62,night,aF(2.,fm)); s.alb=mix(s.alb,vec3(.24,.26,.245),W.z*(.25+.35*step(.72,pn)*aF(.56,fm))); if(A!=1){s.alb*=1.-.22*aPt(uv.x-.45,6.,0.,.2,f.x);} s.alb*=col.rgb; return; }
 if(type==${e.FMET}||type==${e.TANK}||type==${e.CHIM}||type==${e.MCOAL}||type==${e.STEEL}||type==${e.DARK}||type==${e.WTANK}||type==${e.EQUIP}||type==${e.LOUV}){
  if(type==${e.FMET}){aRoof(${e.RM},uv,seed,col,f,s);s.alb*=1.15*col.rgb;return;}
  if(type==${e.TANK}){ vec3 b=r1<.35?vec3(.30,.335,.33):r1<.62?vec3(.24,.115,.075):r1<.82?vec3(.45,.46,.44):vec3(.16,.21,.20); float g=fbm(uv*vec2(.35,.16)+seed*13.); c=b*(.74+.5*g); if(A!=2){float ru=smoothstep(.5,.8,vnoise(vec2(uv.x*1.1+seed*7.,uv.y*.14)));c=mix(c,vec3(.17,.085,.05),ru*.45);c*=1.-.32*aPt(uv.y,1.6,0.,.07,f.y)-.2*aPt(uv.x+2.*mod(floor(uv.y/1.6),2.),4.,0.,.07,f.x);c*=.93+.14*aId(vec2(uv.x+2.*mod(floor(uv.y/1.6),2.),uv.y),vec2(4.,1.6),seed,3.,f);if(uv.y>8.4&&uv.y<8.9)c*=.6;}else c*=1.-.2*aPt(uv.x,2.8,0.,.08,f.x); s.alb=c*col.rgb;s.rough=.55;s.metal=.1;return;}
  if(type==${e.CHIM}){ vec3 b=mix(aQ_red(r1)*.9,aQ_grey(r1),step(.55,r2)); if(A==1)b=mix(aQ_red(r1)*1.0,vec3(.42,.41,.39),step(.7,r3)); c=aBrick(b,uv,seed,f); if(A==1){c*=1.-.22*smoothstep(24.,41.,uv.y);float bn=aPt(uv.y,4.,0.,2.,f.y)*step(30.,uv.y)*step(.45,r4);c=mix(c,vec3(.62,.60,.56),bn*.8);c=mix(c,vec3(.045),smoothstep(38.8,40.2,uv.y)*.8);c*=1.-.35*aPt(uv.y,3.,0.,.12,f.y);}else c*=.82+.2*vnoise(uv*2.); s.alb=c*col.rgb;return;}
  if(type==${e.MCOAL}){s.alb=vec3(.022,.022,.024)*(.6+1.2*vnoise(uv*4.+seed*9.));return;}
  if(type==${e.STEEL}){vec3 b=r1<.4?vec3(.17,.19,.19):r1<.7?vec3(.22,.12,.085):vec3(.27,.28,.275);s.alb=b*(.75+.5*vnoise(uv*1.7+seed*3.))*col.rgb;s.rough=.55;s.metal=.2;return;}
  if(type==${e.DARK}){s.alb=vec3(.035,.033,.03)*col.rgb;return;}
  if(type==${e.WTANK}){vec3 b=A==2?mix(vec3(.46,.45,.42),vec3(.36,.38,.38),r2):r1<.5?aQ_wood(r2)*1.1:r1<.8?vec3(.36,.37,.36):vec3(.20,.10,.065);s.alb=b*(.75+.4*fbm(uv*.9+seed*7.))*(1.-.4*aPt(uv.y,.8,0.,.07,f.y))*(1.-.25*(A==2?0.:aPt(uv.x,.3,0.,.03,f.x)))*col.rgb;s.rough=.8;return;}
  if(type==${e.LOUV}){vec3 b=mix(vec3(.24,.245,.24),vec3(.30,.20,.14),step(.6,r1));float l=aPt(uv.y,.3,0.,.13,f.y);s.alb=b*(1.-.62*l)*(.8+.4*vnoise(uv*.8+seed*5.))*(1.-.3*aPt(uv.x,1.5,0.,.08,f.x))*col.rgb;s.rough=.7;return;}
  {vec3 b=mix(vec3(.42,.43,.42),vec3(.30,.31,.31),r2);vec2 q=fract(uv/1.2)-.5;float fn=(1.-smoothstep(.34,.34+fm,length(q)))*aF(.8,fm);s.alb=mix(b*(.8+.35*vnoise(uv*2.+seed*9.)),vec3(.07),fn*.8)*col.rgb;s.rough=.6;return;} }
 if(type==${e.DOOR}){ // 0 木板门 1 村院门 2 大宅石框门 3 工厂推拉门 4/5 石库门
  if(A>=4){ vec3 st=mix(vec3(.44,.42,.375),vec3(.34,.325,.30),r2)*(.82+.3*vnoise(uv*3.+seed*9.)); float dr=aBx(uv.x,.34,1.62,f.x)*aBx(uv.y,-.4,2.55,f.y); vec3 lf=mix(vec3(.018,.017,.016),aQ_door(r3)*.7,step(.6,r4)); lf*=1.-.6*aBx(uv.x,.965,.995,f.x); float rg=(1.-smoothstep(.06,.06+f.x,abs(length(vec2(abs(uv.x-.98)-.20,uv.y-1.25))-.08)))*aF(.1,fm); s.alb=mix(st,lf,dr); s.alb=mix(s.alb,vec3(.45,.33,.12),rg*dr); s.alb*=1.-.4*dr*aBx(uv.y,2.3,2.55,f.y); s.alb*=1.-.3*(aBx(uv.x,.28,.34,f.x)+aBx(uv.x,1.62,1.68,f.x)); s.rough=mix(.85,.4,dr); s.emi+=night*warm*.05*(1.-dr)*step(2.6,uv.y); s.alb*=col.rgb; return; }
  if(A==3){ vec3 b=r1<.4?vec3(.10,.17,.15):r1<.7?vec3(.22,.11,.075):vec3(.17,.20,.23); s.alb=b*(1.-.35*aPt(uv.x,.5,0.,.05,f.x))*(1.-.3*aPt(uv.y,1.6,0.,.1,f.y))*(.8+.4*vnoise(uv*1.4+seed*9.))*col.rgb; s.emi+=night*warm*.12*step(.6,r3); return; }
  vec3 wd=A==2?vec3(.022,.020,.018):aQ_door(r3); s.alb=wd*(1.-.4*aPt(uv.x,.3,0.,.03,f.x)); if(A==2){float jb=1.-aBx(uv.x,.38,1.92,f.x)*aBx(uv.y,-.4,2.6,f.y); s.alb=mix(s.alb,vec3(.36,.345,.31),jb);} if(A==1){float cp=(aBx(uv.x,.14,.36,f.x)+aBx(uv.x,1.54,1.76,f.x))*aBx(uv.y,.7,2.2,f.y); s.alb=mix(s.alb,vec3(.42,.045,.025),cp);} s.alb*=col.rgb; return; }

 // 工人新村、学校
 if(type==${e.XCS}||type==${e.XCN}||type==${e.XCE}||type==${e.XCB}){ bool six=(type==${e.XCS}&&A==1)||(type==${e.XCN}&&A>=2)||type==${e.XCB}; vec3 b=six?aQ_xc6(r1):(r2<.72?aQ_xc(r1):aQ_red(r3)*1.05); float H=six?2.8:2.9; c=(!six&&r2>=.72)?aBrick(b,uv,seed,f):b*(.93+.14*vnoise(uv*5.)*aF(.3,fm)); aAge(c,uv,seed,.85,1.5,f); s.alb=c; vec3 tr=mix(vec3(.62,.60,.54),b*1.15,.4);
  if(type==${e.XCE}){ s.alb*=1.-.10*aPt(uv.y,H,0.,.12,f.y); if(A!=9&&r4>.45){vec3 W=aWin(vec2(uv.x,uv.y-.1),vec2(99.,H),vec4(4.4,.95,5.3,2.3),.07,vec2(2.,2.),.05,f)*step(uv.y,H*2.9+.0);float id=aId(uv,vec2(99.,H),seed,1.,f);s.alb=mix(s.alb,vec3(.45,.44,.40),W.y);aGlass(s,W.z,id,.4,warm,.5,.8,night,1.);} s.alb*=col.rgb; return; }
  if(type==${e.XCB}){ // 封起来的阳台：下半墙板、上半玻璃，每家不同
   vec2 P=vec2(3.3,H),w=vec2(uv.x,uv.y-.12); float id=hash21(vec2(floor(w.y/H),float(A)+seed*31.)); float gl=aPt(w.y,H,1.0,2.5,f.y); vec3 pn=mix(b,mix(vec3(.30,.38,.42),vec3(.52,.50,.45),step(.5,id)),step(.4,id)*.7); s.alb=pn*(.85+.25*vnoise(uv*2.+seed)); s.alb=mix(s.alb,tr,aPt(w.y,H,2.5,2.8,f.y)); float mu=max(aPt(w.x,.82,0.,.07,f.x),aPt(w.y-1.,.75,0.,.06,f.y)); s.alb=mix(s.alb,vec3(.40,.41,.40),gl); aGlass(s,gl*(1.-mu),id,fract(id*13.),warm,.55,.8,night,aF(1.5,fm)); s.alb*=col.rgb; return; }
  vec2 P=vec2(3.3,H),w=vec2(uv.x,uv.y-.15); if(type==${e.XCN}&&(A==1||A==3)){w.y+=H*.5;P=vec2(99.,H);} float id=aId(w,P,seed,1.,f),ih=hash21(floor(w/P)+seed*11.); vec4 R; vec2 n=vec2(3.,2.);
  if(type==${e.XCS}){R=A==2?vec4(.2,.9,3.1,2.3):vec4(.85,.92,2.45,2.42);} else if(A==1||A==3){R=vec4(1.0,1.0,2.3,2.2);} else {R=ih<.5?vec4(.45,1.1,1.25,2.35):vec4(.75,1.0,2.35,2.35);n=vec2(2.,2.);}
  vec3 W=aWin(w,P,R,.08,n,.055,f); float sl=aPt(w.x,P.x,R.x-.12,R.z+.12,f.x)*aPt(w.y,P.y,R.y-.12,R.y,f.y); s.alb*=1.-.13*aPt(w.y,H,2.62,2.75,f.y); if(!six)s.alb=mix(s.alb,tr,aPt(w.y,H,2.72,2.88,f.y)*.55); s.alb=mix(s.alb,tr,sl); float hd=aPt(w.x,P.x,R.x-.15,R.z+.15,f.x)*aPt(w.y,P.y,R.w+.04,R.w+.16,f.y); s.alb=mix(s.alb,tr*1.05,hd*.7); vec3 wf=r3<.4?vec3(.075,.13,.10):r3<.7?vec3(.20,.095,.06):vec3(.46,.45,.41); if(six)wf=mix(wf,vec3(.48,.48,.46),step(.5,ih)); s.alb=mix(s.alb,wf,W.y); aGlass(s,W.z,id,fract(id*13.),warm,.6,.85,night,aF(1.4,fm)); s.alb*=1.-.40*aPt(w.y,P.y,R.w-.2,R.w,f.y)*W.x; s.alb*=1.-.26*aPt(w.x,P.x,R.x,R.z,f.x)*aPt(w.y,P.y,R.y-.8,R.y-.12,f.y)*smoothstep(.4,.75,vnoise(vec2(w.x*2.6,floor(w.y/H)+seed*5.)));
  if(type==${e.XCN}){s.alb=mix(s.alb,vec3(.30,.30,.28),aPt(uv.x+.08,6.6,0.,.13,f.x)*.7);} s.alb*=col.rgb; return; }
 if(type==${e.SCH}||type==${e.SCHB}){ vec3 b=r2<.6?aQ_xc6(r1):aQ_xc(r1); c=b*(.94+.1*vnoise(uv*4.)); aAge(c,uv,seed,.6,1.2,f); s.alb=c; float bnd=r3>.4?1.:0.; vec3 ac=r4<.33?aQ_red(r1)*1.1:r4<.66?vec3(.20,.28,.33):vec3(.45,.33,.17); if(type==${e.SCHB}){ if(A==1){vec3 W=aWin(vec2(uv.x-1.3,uv.y-1.),vec2(99.,99.),vec4(1.,1.6,2.4,14.6),.1,vec2(2.,12.),.08,f);s.alb=mix(s.alb,ac,aBx(uv.x,2.05,3.95,f.x)*.35);s.alb=mix(s.alb,vec3(.36),W.y);aGlass(s,W.z,.4,.3,cool,.8,.8,night,1.);} s.alb*=col.rgb; return; }
  vec2 P=vec2(3.6,3.6); vec4 R=A==1?vec4(.25,.9,3.35,2.75):A==3?vec4(.3,.4,3.3,3.9):vec4(.45,.95,3.15,2.8); vec2 w=uv; if(A==3)P.y=99.; float id=aId(w,P,seed,1.,f); vec3 W=aWin(w,P,R,.08,vec2(4.,2.),.06,f); s.alb=mix(s.alb,ac,bnd*aPt(w.y,3.6,3.0,3.55,f.y)*.6*(A==3?0.:1.)); s.alb=mix(s.alb,vec3(.48,.48,.45),W.y); aGlass(s,W.z,id,fract(id*13.),mix(cool,warm,.35),.55,.9,night,aF(1.6,fm)); if(A==1){float dr=aPt(w.x,7.2,.3,1.2,f.x)*aPt(w.y,3.6,0.,2.2,f.y);s.alb=mix(s.alb,ac*.6,dr);s.alb*=.8;} s.alb*=1.-.35*aPt(w.y,P.y,R.w-.2,R.w,f.y)*W.x; s.alb*=col.rgb; return; }

 // 陆家嘴大件：GLS 玻璃幕墙，CST 石材/铝板带窗，POD 裙房，CRN 冠
 if(type==${e.GLS}||type==${e.CST}||type==${e.CRN}||type==${e.POD}||type==${e.RES}){ vec3 b=aQ_cbd(r1);
  if(type==${e.GLS}){ float FH=4.0; vec2 P=vec2(1.5,FH); float o=aId(uv,P,seed,1.,f),o2=aId(uv,vec2(6.,FH),seed,2.,f),fl=floor(uv.y/FH); float sp=aPt(uv.y,FH,0.,.95,f.y),mu=aPt(uv.x,1.5,0.,.075,f.x),mh=max(aPt(uv.y,FH,.92,1.0,f.y),aPt(uv.y,FH,3.96,4.,f.y)),big=aPt(uv.x,9.,0.,.22,f.x);
   vec3 gl=b*(.30+.20*o); s.alb=gl; s.metal=.62; s.rough=.09+.05*o; float bl=step(.80,o)*.5; s.alb=mix(s.alb,vec3(.36,.36,.34),bl*(1.-sp)*.5); s.metal*=1.-bl*.6*(1.-sp); s.alb=mix(s.alb,b*.52,sp*.75); s.rough=mix(s.rough,.32,sp); float fr=max(max(mu,mh),big); s.alb=mix(s.alb,vec3(.42,.44,.46)*(r3<.5?1.:.35),fr*.75); s.metal=mix(s.metal,.4,fr); s.rough=mix(s.rough,.45,fr);
   float dk=step(.93,hash21(vec2(floor(uv.y/(FH*3.)),seed*9.)))*0.; float on=mix(.36,step(.62,o2*.75+o*.25),aF(5.,fm)); vec3 lc=mix(warm,cool,step(.35,fract(o2*7.))); if(A==2){s.metal=.2;s.rough=.12;s.alb=vec3(.07,.075,.08);on=1.;lc=vec3(1.,.82,.58);} s.emi+=night*lc*on*(1.-sp)*(1.-fr)*(.35+.6*o)*.75; if(A==3)s.emi+=night*b*vec3(.8,1.,1.25)*.8*smoothstep(0.,1.,fract(uv.y/60.+.1)); s.alb*=col.rgb; return; }
  if(type==${e.CST}){ float FH=r3<.5?3.6:3.9; vec3 st=aQ_cst(r2); vec2 P=vec2(3.,FH); float o=aId(uv,P,seed,1.,f); vec4 R=(A==4||A==6)?vec4(.95,.85,2.05,FH-.6):vec4(.32,.85,2.68,FH-.35); vec3 W=aWin(uv,P,R,.06,vec2(2.,1.),.06,f); c=st*(1.-.13*max(aPt(uv.x,1.5,0.,.03,f.x),aPt(uv.y,FH/3.,0.,.03,f.y))); c*=.84+.3*fbm(uv*.12+seed*13.); s.alb=c; s.rough=.6; s.alb=mix(s.alb,vec3(.30,.31,.32),W.y); s.alb=mix(s.alb,b*(.26+.2*o),W.z); s.metal=W.z*.5; s.rough=mix(s.rough,.12,W.z); s.alb*=1.-.35*aPt(uv.y,FH,FH-.6,FH-.35,f.y)*W.x; float on=mix(.42,step(.58,o),aF(3.,fm)); s.emi+=night*mix(warm,cool,step(.5,fract(o*7.)))*W.z*on*(.4+.6*o)*.85; s.alb*=col.rgb; return; }
  if(type==${e.CRN}){ s.alb=vec3(.46,.48,.50)*(.8+.2*aPt(uv.x,1.2,0.,.6,f.x)); s.metal=.5; s.rough=.35; s.emi+=night*mix(vec3(1.,.75,.42),vec3(.45,.72,1.),step(.5,r3))*1.1*(.5+.5*aPt(uv.x,1.2,0.,.6,f.x)); s.alb*=col.rgb; return; }
  if(type==${e.RES}){ s.alb=aQ_cst(r2); return; }
  { // 裙房：石材框、大片玻璃、广告
   vec3 st=aQ_cst(r2)*1.04; c=st*(1.-.15*max(aPt(uv.x,1.5,0.,.035,f.x),aPt(uv.y,1.1,0.,.035,f.y))); s.alb=c; s.rough=.55; vec2 P=vec2(6.,5.3); float o=aId(uv,P,seed,float(A),f); float band=step(.42,hash21(vec2(floor(uv.x/24.),float(A)*3.+seed*7.))); vec4 R=uv.y<5.3?vec4(.35,.3,5.65,4.5):band>.5?vec4(.02,1.1,5.98,4.3):vec4(1.1,1.0,4.9,4.4); vec3 W=aWin(uv,P,R,.09,vec2(4.,2.),.07,f); s.alb=mix(s.alb,vec3(.33,.34,.35),W.y); s.alb=mix(s.alb,b*(.24+.18*o),W.z); s.metal=W.z*.45; s.rough=mix(s.rough,.13,W.z); s.alb*=1.-.3*aPt(uv.y,5.3,R.w-.3,R.w,f.y)*W.x; float lo=step(uv.y,5.3); s.emi+=night*mix(vec3(1.,.78,.50),vec3(.9,.92,1.),o*.6)*W.z*mix(.55*step(.35,o),1.15,lo)*(.6+.5*o); s.alb*=col.rgb; return; } }

 // 构件
 if(type==${e.RDG}){ // 屋脊、檐口、压顶：颜色跟屋面走
  if(A==1)c=mix(aQ_trim(r3)*.72,vec3(.33,.32,.30),.5);else if(A==3)c=aQ_wood(r1)*.8;else if(A==4)c=vec3(.21,.215,.21);else if(A==5)c=aQ_thatch(r1)*.62;else if(A==6)c=vec3(.58,.56,.50);else {int rt=A==10?${e.RLI}:A==11?${e.RXC}:A==12?${e.RIN}:A==13?${e.RWS}:A==14?${e.RVI}:${e.RT}; c=aRoofBase(rt,seed)*.80;} c*=.78+.4*vnoise(uv*vec2(1.6,3.)+seed*11.); if(A!=1)c*=1.-.25*aPt(uv.x,.24,0.,.05,f.x)*aF(.24,f.x); s.alb=c*col.rgb; return; }
 if(type==${e.COLR}){ c=A==3?aQ_wood(r1):mix(vec3(.20,.035,.022),vec3(.13,.05,.032),r2); s.alb=c*(.8+.35*vnoise(uv*vec2(4.,1.)))*col.rgb; s.rough=.6; return; }
 if(type==${e.CLOTH}){ vec3 b=A==0?vec3(.13,.18,.27):A==1?vec3(.60,.55,.44):A==2?vec3(.42,.29,.13):A==3?mix(vec3(.55,.50,.42),vec3(.30,.09,.06),aPt(uv.x,.7,0.,.35,f.x)):A==5?mix(vec3(.62,.57,.45),vec3(.12,.04,.03),aBx(uv.x,.25,.65,f.x)*aPt(uv.y,.62,.1,.5,f.y)):A==6?mix(vec3(.55,.54,.50),vec3(.30,.05,.045),aBx(uv.y,.33,.68,f.y)):vec3(.40,.035,.025); if(A<4)b=mix(b,aQ_cloth(aR(seed,float(A)+5.)),.45); s.alb=b*(.78+.4*vnoise(uv*1.6+seed*7.))*col.rgb; s.rough=1.; return; }
 if(type==${e.SIGN}){ vec3 b=aQ_sign(aR(seed,float(A)+6.)); float ve=step(1.4,aL(vec3(1.)))*1.; vec2 q=(A==2||A==3||A==4)?uv.xy:uv.yx; float cw=(A==4||A==3)?1.2:.62,h0=.18*cw; float ch=aPt(q.x,cw,.12*cw,.86*cw,f.x)*step(.12,hash21(vec2(floor(q.x/cw),seed*21.))); float st=mix(.55,step(.42,vnoise(uv*vec2(9.,9.)/cw*.6+seed*5.)),aF(.12,fm)); vec3 cc=mix(vec3(.78,.60,.20),vec3(.82,.79,.70),step(.5,r3)); s.alb=mix(b,cc,ch*st*.9)*col.rgb; s.emi+=night*mix(b,cc,ch*st)*.7; return; }
 if(type==${e.NEON}){ vec3 b=A==1?vec3(.10,.09,.085):vec3(.13,.12,.115); vec3 n1=r1<.35?vec3(1.,.16,.10):r1<.65?vec3(.25,.75,1.):vec3(1.,.55,.12); float cw=A==1?1.7:A==0?2.3:2.; vec2 q=A==1?uv.yx:uv; float ch=aPt(q.x,cw,.14*cw,.86*cw,f.x)*(A==1?aBx(uv.x,.3,1.7,f.x):1.); vec2 g=fract(vec2(q.x/cw*5.,q.y*1.7+seed*3.)); float st=step(.36,vnoise(vec2(floor(q.x/cw*5.)*1.7+seed*9.,floor(q.y*2.3)*1.9))); st=mix(.6,st,aF(.35,fm)); s.alb=mix(b,mix(vec3(.62,.58,.50),n1*.5+.1,.4),ch*st); s.emi+=night*n1*ch*st*2.4+night*n1*.05; s.alb*=col.rgb; return; }
 if(type==${e.GOODS}){ vec2 P=A==99?vec2(.85,.45):vec2(.6,.5); vec2 i=floor(uv/P+vec2(.5*mod(floor(uv.y/P.y),2.),0.)); float h=hash21(i+seed*13.+float(A)); vec3 b=A==99?mix(vec3(.45,.38,.25),vec3(.33,.27,.18),h):mix(aQ_goods(h),aQ_cloth(fract(h*7.+r1)),.35); if(A!=99)b=mix(b,vec3(dot(b,vec3(.3,.6,.1)))*vec3(1.08,1.,.84),.42); float e=max(aPt(uv.x+.5*P.x*mod(floor(uv.y/P.y),2.),P.x,0.,.07,f.x),aPt(uv.y,P.y,0.,.07,f.y)); s.alb=mix(b,b*.42,e)*(.85+.3*vnoise(uv*5.))*col.rgb; return; }
 if(type==${e.PAVE}||type==${e.DECK}){ if(type==${e.DECK}){vec3 b=mix(vec3(.24,.185,.13),vec3(.29,.265,.23),r2);float h=hash21(vec2(floor(uv.y/.28),seed*9.));s.alb=b*(.72+.5*mix(.5,h,aF(.28,f.y)))*(1.-.45*aPt(uv.y,.28,0.,.035,f.y))*(.85+.3*vnoise(uv*.9))*col.rgb;return;} vec3 b=mix(vec3(.33,.315,.285),vec3(.26,.255,.245),r3); float j=max(aPt(uv.y,.6,0.,.03,f.y),aPt(uv.x+.45*mod(floor(uv.y/.6),2.),.9,0.,.03,f.x)); s.alb=b*(1.-.3*j)*(.75+.45*fbm(uv*.6+seed*9.))*col.rgb; return; }
 if(type==${e.BALC}){ vec3 b; if(A==1||A==5){b=A==5?vec3(.20,.045,.03):aQ_wood(r1)*1.2; float g=aPt(uv.x,.18,0.,.09,f.x),t=aPt(uv.y+10.,99.,0.,0.,f.y); s.alb=mix(b*.22,b,mix(.5,g,aF(.18,f.x))); } else if(A==2){b=r2<.5?aQ_trim(r3):vec3(.06,.065,.06); float g=aPt(uv.x,.30,0.,.16,f.x); s.alb=mix(b*.25,b,mix(.55,g,aF(.30,f.x))); } else {b=A==3?aQ_xc6(r3):A==4?aQ_xc(r4)*.95:A==5?vec3(.35,.42,.44):A==6?mix(aQ_xc6(r1),vec3(.30,.40,.42),.6):aQ_trim(r3); s.alb=b*(.80+.3*fbm(uv*1.1+seed*float(A+3)))*(1.-.24*smoothstep(.5,.85,vnoise(vec2(uv.x*3.,.3+seed*7.)))); if(A==4){float g=aPt(uv.x,.35,.08,.24,f.x);s.alb*=1.-.35*g*.6;} } s.alb*=col.rgb; return; }
 if(type==${e.LAUN}){ float i=floor(uv.x/.62+seed*7.),h=hash21(vec2(i,floor(uv.y)*0.+seed*33.)); vec3 b=aQ_laun(h); float e=aPt(uv.x+seed*4.34,.62,0.,.07,f.x); s.alb=mix(b,b*.35,e)*(.85+.3*vnoise(uv*vec2(5.,2.)))*col.rgb; s.rough=1.; return; }
 if(type==${e.VINE}||type==${e.LAWN}||type==${e.HEDGE}){ float g=fbm(uv*1.3+seed*17.),h=vnoise(uv*5.+seed*5.); vec3 b=mix(vec3(.045,.082,.022),vec3(.10,.145,.045),g); if(type==${e.LAWN})b=mix(vec3(.10,.135,.045),vec3(.17,.19,.075),g); s.alb=b*mix(1.,.55+.9*h,aF(.2,fm))*col.rgb; s.rough=1.; s.dn=vec2(h-.5,g-.5)*.8*aF(.3,fm); return; }
 if(type==${e.SOLAR}){ s.alb=mix(vec3(.018,.022,.045),vec3(.32),max(aPt(uv.x,.16,0.,.03,f.x),aPt(uv.y,1.0,0.,.05,f.y))*.5); s.rough=.2; s.metal=.2; return; }

 // —— 车船 ——
 if(type==${e.MHW}){ vec3 b=mix(vec3(.17,.105,.06),vec3(.25,.185,.12),r1); float pl=aPt(uv.y,.24,0.,.035,f.y); c=b*(.72+.5*vnoise(vec2(uv.x*.6,uv.y*5.)+seed*9.))*(1.-.4*pl); c=mix(c,A==1?vec3(.10,.17,.16):vec3(.42,.38,.30),aBx(uv.y,A==1?1.0:1.35,1.7,f.y)*.6); c=mix(c,vec3(.045,.04,.03),smoothstep(.35,-.1,uv.y)*.8); s.alb=c*col.rgb; s.rough=.75; return; }
 if(type==${e.MSAIL}){ vec3 b=r1<.45?vec3(.40,.24,.13):r1<.75?vec3(.52,.44,.31):vec3(.33,.17,.10); float bt=aPt(uv.y,1.15,0.,.10,f.y); float h=hash21(vec2(floor(uv.y/1.15),seed*7.+floor(uv.x/2.3))); c=b*(.80+.28*h)*(.85+.3*vnoise(uv*1.1+seed*5.)); c=mix(c,b*1.35,step(.88,h)*.6); c=mix(c,vec3(.10,.065,.04),bt*.85); s.alb=c*col.rgb; s.rough=1.; return; }
 if(type==${e.MPNT}){ vec3 b=A==0?mix(vec3(.02),vec3(.09,.015,.012),step(.6,r1)):A==1?aP_car[int(min(r1,.999)*10.)]:A==2?vec3(.64,.64,.62):A==3?vec3(.16,.28,.20):vec3(.72,.42,.08); s.alb=b*col.rgb; s.rough=.28; s.metal=.12; return; }
 if(type==${e.MGLS}){ s.alb=vec3(.025,.032,.038)*col.rgb; s.rough=.10; s.metal=.1; float p=aPt(uv.x,1.1,0.,.09,f.x); s.alb=mix(s.alb,vec3(.22),p*.4*float(A==1)); s.emi+=night*vec3(1.,.80,.52)*(A==1?.75*(1.-p):.06); return; }
 if(type==${e.MTIRE}){ s.alb=vec3(.022)*col.rgb; return; }
 if(type==${e.MHST}){ // 钢船壳：水线下红，上面黑/灰/白
  vec3 b=A==2?vec3(.24,.26,.27):A==1?mix(vec3(.66,.66,.63),vec3(.09,.16,.25),step(.6,r1)):mix(vec3(.028,.030,.034),vec3(.05,.09,.13),step(.55,r1)); c=b*(.85+.3*vnoise(vec2(uv.x*.25,uv.y*.8)+seed*7.)); c=mix(c,vec3(.24,.055,.035),aBx(uv.y,-3.,.42,f.y)); c=mix(c,vec3(.60),aBx(uv.y,.42,.56,f.y)*.8); float ru=smoothstep(.62,.9,vnoise(vec2(uv.x*1.2+seed*9.,uv.y*.2))); c=mix(c,vec3(.17,.075,.04),ru*.45*(A==1?.25:1.)); float ph=aPt(uv.x,2.4,.9,1.5,f.x)*aBx(uv.y,1.75,2.3,f.y)*(A==2?0.:1.); c=mix(c,vec3(.02),ph*.8); s.emi+=night*warm*ph*.7; s.alb=c*col.rgb; s.rough=.5; return; }
 if(type==${e.MSUP}){ // 上层建筑：白，成排的窗
  float y=uv.y-floor(uv.y/2.5)*2.5; float w=aPt(uv.x,1.7,.35,1.35,f.x)*aPt(uv.y,2.5,1.0,1.9,f.y); if(A==1)w=aPt(uv.x,2.2,.08,2.12,f.x)*aPt(uv.y,2.5,.8,2.15,f.y); c=vec3(.66,.655,.62)*(.88+.16*vnoise(uv*.8+seed*5.)); if(A==2)c=vec3(.33,.35,.36); float ru=smoothstep(.7,.95,vnoise(vec2(uv.x*1.4+seed*3.,uv.y*.3))); c=mix(c,vec3(.34,.22,.13),ru*.25); c*=1.-.25*aPt(uv.y,2.5,2.35,2.5,f.y); s.alb=mix(c,vec3(.03,.04,.045),w)*col.rgb; s.rough=mix(.6,.2,w); s.emi+=night*vec3(1.,.76,.44)*w*(A==1?1.1:.75)*(A==2?.35:1.); return; }
 if(type==${e.MFUN}){ vec3 b=r2<.4?vec3(.03):r2<.7?vec3(.40,.07,.04):vec3(.55,.40,.12); c=mix(b,vec3(.03),smoothstep(.72,.78,fract(uv.y/60.)*0.+float(A)/255.)); s.alb=c*col.rgb; s.rough=.5; return; }
 if(type==${e.MLIT}){ vec3 b=A==0?vec3(1.,.92,.72):A==1?vec3(1.,.10,.05):A==2?vec3(.15,1.,.35):vec3(1.,.7,.3); s.alb=mix(vec3(.5),b,.6)*.7; s.emi+=night*b*(A==0?5.:3.5); return; }
 if(type==${e.MBUS}||type==${e.MTRAM}||type==${e.MTRN}){ // 公交、电车、地铁侧面：a 0 侧 1 前后
  vec3 b=type==${e.MTRN}?vec3(.60,.61,.62):type==${e.MTRAM}?(r1<.55?vec3(.10,.17,.115):vec3(.42,.36,.24)):(r1<.4?vec3(.46,.06,.04):r1<.7?vec3(.62,.60,.54):vec3(.10,.24,.40)); vec3 b2=type==${e.MTRN}?(r2<.5?vec3(.45,.05,.04):vec3(.08,.28,.18)):type==${e.MTRAM}?vec3(.55,.50,.38):vec3(.60,.57,.50); float y0=type==${e.MTRN}?1.75:1.35,y1=type==${e.MTRN}?2.75:2.35; float w=aBx(uv.y,y0,y1,f.y)*aPt(uv.x,1.25,.09,1.16,f.x); c=mix(b,b2,type==${e.MTRN}?aBx(uv.y,1.2,1.5,f.y):aBx(uv.y,y1,9.,f.y)); s.alb=mix(c,vec3(.03,.036,.04),w)*col.rgb; s.rough=mix(.35,.12,w); s.metal=type==${e.MTRN}?.35*(1.-w):.05; s.emi+=night*vec3(1.,.82,.55)*w*.95; return; }
 if(type==${e.MTARP}){ vec3 b=mix(vec3(.13,.16,.12),vec3(.22,.20,.15),r2); s.alb=b*(.7+.5*fbm(uv*.8+seed*9.))*col.rgb; s.rough=1.; return; }
 if(type==${e.MCANO}){ float n=aF(.2,f.x); s.alb=mix(vec3(.21,.165,.10),vec3(.12,.10,.075),r3)*(.75+.5*vnoise(uv*vec2(4.,1.5)))*(1.-.3*aPt(uv.x,.45,0.,.06,f.x))*col.rgb; return; }
 if(type==${e.MDECK}){ vec3 b=A==1?vec3(.17,.20,.19):mix(vec3(.30,.235,.155),vec3(.24,.205,.16),r1); s.alb=b*(1.-.35*aPt(uv.y,.22,0.,.03,f.y)*(A==1?0.:1.))*(.8+.35*vnoise(uv*.7+seed*3.))*col.rgb; return; }
 if(type==${e.MGREY}){ s.alb=vec3(.23,.25,.26)*(.85+.25*vnoise(uv*.7+seed))*col.rgb; s.rough=.55; return; }
 if(type==${e.MCONT}||type==${e.MTRK}){ vec3 b=type==${e.MTRK}?(r1<.4?vec3(.10,.17,.12):r1<.7?vec3(.10,.18,.33):vec3(.42,.08,.05)):aP_box[int(min(hash21(vec2(float(A),seed*51.)),.999)*6.)]; float n=aF(.28,f.x); s.alb=b*(1.-.28*aPt(uv.x,.28,0.,.12,f.x)*n)*(.82+.3*vnoise(uv*.6+float(A)+seed*7.))*col.rgb; s.rough=.55; return; }
 s.alb=aQ_trim(r3)*col.rgb; }
`.replace("// 一格窗",`const vec3 aP_car[10]=vec3[10](${["0b0c0e","d8d8d4","8f9498","b9bcbd","2a3440","7a1c18","1e3f6e","ecebe6","55504a","c9a03a"].map(s).join(",")});
const vec3 aP_box[6]=vec3[6](${["8a3a2c","2f5a7e","4f7a4a","b98a3a","7d8285","a35a3a"].map(s).join(",")});
// 一格窗`),r=f+`
// 小叶的颜色：树种的底色，逐枝在嫩黄绿和老蓝绿之间差一点
void c_leaf(int A,float r1,float r2,float h,out vec3 c){ vec3 a=A==1?vec3(.084,.104,.040):A==2?vec3(.050,.080,.036):A==3?vec3(.098,.120,.050):A==4?vec3(.076,.106,.040):A==5?vec3(.064,.090,.037):vec3(.056,.082,.035); c=a*mix(.82,1.22,r1)*mix(vec3(.84,.96,1.10),vec3(1.26,1.08,.74),h*.65+r2*.35); }
void surface(int type,vec2 uv,float seed,vec4 col,float px,float night,inout Surf s){
 vec2 fw=vec2(length(vec2(dFdx(uv.x),dFdy(uv.x))),length(vec2(dFdx(uv.y),dFdy(uv.y)))); vec2 f=clamp(fw,vec2(px*.35),vec2(px*3.+1e-3)); float fm=max(f.x,f.y);
 s.rough=.95; s.metal=0.; s.dn=vec2(0.); s.emi=vec3(0.); s.ao=1.; int A=int(col.a*255.+.5); float r1=aR(seed,1.),r2=aR(seed,2.);
 if(type==${e.BARK}){ vec3 b=A==1?mix(vec3(.23,.215,.17),vec3(.13,.125,.09),smoothstep(.4,.62,vnoise(uv*vec2(3.,2.2)+seed*9.))):A==2?vec3(.17,.105,.065):A==4?vec3(.14,.17,.06):vec3(.10,.082,.062); s.alb=b*(.75+.5*vnoise(uv*vec2(7.,1.6)+seed*5.))*col.rgb; return; }
 // a：树种 0 香樟杂木 1 法国梧桐 2 水杉杨树 3 柳 4 竹 5 果树
 vec3 a,b; if(A==1){a=vec3(.088,.122,.034);b=vec3(.150,.172,.056);} else if(A==2){a=vec3(.050,.092,.030);b=vec3(.098,.140,.046);} else if(A==3){a=vec3(.112,.150,.046);b=vec3(.176,.200,.070);} else if(A==4){a=vec3(.082,.128,.034);b=vec3(.140,.172,.058);} else if(A==5){a=vec3(.064,.102,.030);b=vec3(.128,.152,.052);} else {a=vec3(.042,.072,.024);b=vec3(.094,.122,.040);}
 float lfK=1.; if(type==${e.LEAFC}){ // 一枝小叶：uv = 号×4+2+横(-1..1)，竖 0..1（柳条接着往下数）。走近了裁成一片片叶；远了保持整枝的菱形，轮廓由显卡抗锯齿
  vec2 q=uv+vec2(7.,3.); float id=floor(q.x*.25),X=q.x-id*4.-2.,ax=abs(X),sd=step(0.,X),W=A==3?1.:0.,e=fwidth(q.y)+fwidth(ax); float nn=A==3?6.2:A==4?3.6:8.5,jj=.35*sin(q.y*21.+id*2.3+sd*2.),tt=q.y*nn+sd*.5-ax*(A==3?1.9:A==4?1.2:1.5+.5*hash11(id*3.3))+jj,rw=floor(tt),r=hash11(rw*3.1+id*7.7+sd); float k=1.-smoothstep(.09,.30,e); if(k>.01){ float L=.55+.5*r,wd=(.36+.10*r)*pow(sin(3.1416*clamp(ax/L*.86+.10,0.,1.)),.8); wd=mix(.62,wd,k); if(ax>.05&&abs(tt-rw-.5)>wd||ax>mix(1.2,L,k))discard; }
  c_leaf(A,r1,r2,hash11(id*1.7+floor(seed*37.)),s.alb); lfK=mix(1.,.72+.56*r,k)*(.90+.20*hash11(id*5.1)); lfK*=mix(1.,.86+.30*smoothstep(.10,.0,abs(abs(tt-rw-.5)-.02)),k*.5); s.alb*=lfK*col.rgb; s.rough=.72; s.ao=mix(.75,1.,col.r); s.emi=s.alb*vec3(1.05,1.25,.45)*uSunCol*(1.-uNight)*.055*smoothstep(.45,.95,col.r)+s.alb*vec3(1.,.80,.56)*uNight*.30; return; }
 if(type==${e.LEAF}){ float k=aF(.30,fm); if(k>.02){ float ho=vnoise(uv*3.3+seed*23.)*.5+vnoise(uv*7.3+vec2(uv.y,-uv.x)*1.9+seed*11.)*.5; if(ho<(A==2?.33:A==3?.38:.41)*k)discard; } } // 叶缝：真的挖洞，轮廓就碎了，看得见里面的暗团和枝
 vec3 c=mix(a,b,r1); c*=mix(vec3(1.),mix(vec3(1.16,1.02,.72),vec3(.80,.98,1.06),step(.5,r2)),abs(r2-.5)*1.5);
 float g=vnoise(uv*1.15+seed*31.),h=vnoise(uv*3.1+seed*17.),l=vnoise(uv*8.5+seed*7.); float n1=aF(1.0,fm),n2=aF(.36,fm),n3=aF(.13,fm);
 float v=.5+(g-.5)*.8*n1+(h-.5)*.75*n2+(l-.5)*.7*n3; c*=.36+1.28*v; c=mix(c,c*vec3(1.22,1.10,.70),smoothstep(.55,.85,h)*.35*n2);
 if(A==1&&type==${e.LEAF})c=mix(c,c*vec3(1.30,1.12,.78),smoothstep(.62,.9,g)*.4);
 if(type==${e.LEAFD})c*=.46; s.dn=vec2(g-.5,h-.5)*vec2(1.0,.9)*n1; s.ao=mix(.72,1.,smoothstep(.25,.6,v)); c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,.88)*.74; s.alb=c*col.rgb; s.emi=s.alb*vec3(1.,.80,.56)*uNight*.30; }
`;export{o as a,r as b};
