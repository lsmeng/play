import{O as y,Q as M,U as m,Ua as f,_ as z,ba as E,d as g,f as w,i as h,j as b,lb as A,na as N,qb as S,sa as d}from"./chunk-HUQMR2BE.js";var l=t=>new z(t),x=8,K=t=>({uWlN:{value:t.noise},uTime:{value:0},uLampP:{value:Array.from({length:x},()=>new m(0,-9,0,0))},uLampC:{value:l("#ff9a45")}}),L=`uniform sampler2D uWlN;uniform float uTime;uniform vec4 uLampP[${x}];uniform vec3 uLampC;
vec4 tri(vec3 p,vec3 n){vec3 w=pow(abs(n),vec3(5.));w/=(w.x+w.y+w.z);return texture2D(uWlN,p.zy)*w.x+texture2D(uWlN,p.xz+.37)*w.y+texture2D(uWlN,p.xy+.71)*w.z;}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 bumpN(vec3 pos,vec3 n,float h,float fd){vec3 sx=dFdx(pos),sy=dFdy(pos);vec3 r1=cross(sy,n),r2=cross(n,sx);float dt=dot(sx,r1)*fd;vec3 g=sign(dt)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(dt)*n-g);}
`,R=`{vec3 ls=vec3(0.),lg=vec3(0.);for(int i=0;i<${x};i++){vec4 lp=uLampP[i];if(lp.w<=0.)continue;vec3 L=lp.xyz-vWp;float d2=dot(L,L);if(d2>3.2)continue;float at=lp.w/(d2*5.+.10)*pow(max(0.,1.-d2/3.2),2.);vec3 l=normalize((viewMatrix*vec4(L,0.)).xyz);float nl=dot(normal,l);ls+=uLampC*at*max(0.,nl*.8+.2);vec3 hv=normalize(l+geometryViewDir);lg+=uLampC*at*pow(max(0.,dot(normal,hv)),mix(90.,6.,material.roughness))*mix(1.6,.12,material.roughness)*max(0.,nl);}
reflectedLight.directDiffuse+=ls*material.diffuseColor*.32;reflectedLight.directSpecular+=lg*mix(vec3(.05),diffuseColor.rgb+.04,metalnessFactor);}`,P=()=>{let t=S.lights_fragment_begin,r="RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );",o=t.indexOf("( NUM_DIR_LIGHTS > 0 )"),e=t.indexOf(r,o);if(o<0||e<0)throw Error("lights chunk");return t.slice(0,e)+`
#if UNROLLED_LOOP_INDEX == 0
directLight.color*=wSun;
#else
directLight.color*=.35+.65*wAO;
#endif
`+t.slice(e)};function p(t,r,o,{vh:e="",vb:a="",fh:v="",fb:c="",fe:s=""}){return t.onBeforeCompile=i=>{Object.assign(i.uniforms,o),i.vertexShader=`varying vec3 vWp;varying vec3 vNw;
`+e+i.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
`+a+`
{vec4 wp=vec4(transformed,1.);vec3 wn=objectNormal;
#ifdef USE_INSTANCING
wp=instanceMatrix*wp;wn=mat3(instanceMatrix)*wn;
#endif
vWp=(modelMatrix*wp).xyz;vNw=normalize(mat3(modelMatrix)*wn);}`),i.fragmentShader=`varying vec3 vWp;varying vec3 vNw;
`+L+v+i.fragmentShader.replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
float wSun=1.,wAO=1.,wH=0.;vec3 wEm=vec3(0.);
{`+c+"}").replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
normal=bumpN(-vViewPosition,normal,wH,faceDirection);`).replace("#include <lights_fragment_begin>",P()).replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
`+R).replace("#include <aomap_fragment>",`reflectedLight.indirectDiffuse*=wAO;reflectedLight.indirectSpecular*=wAO*wAO;totalEmissiveRadiance+=wEm;
`+s)},t.customProgramCacheKey=()=>"map_"+r,t}var C=[{earth:"#a8814f",earthD:"#6e4a2b",foot:"#94572f",mid:"#4b8f6c",top:"#2f5e94",mica:"#b9b3a2",path:"#c7a673",green:.9,blue:.55,frost:0,water:0},{earth:"#8f6c49",earthD:"#4f3726",foot:"#7a4527",mid:"#47785c",top:"#33506e",mica:"#a7a294",path:"#b59468",green:.62,blue:.5,frost:0,water:0},{earth:"#a48e69",earthD:"#66543c",foot:"#80603f",mid:"#6f8f74",top:"#54758c",mica:"#a9b4b8",path:"#c4b08a",green:.5,blue:.4,frost:.85,water:0},{earth:"#8c7a50",earthD:"#4d4128",foot:"#7f522e",mid:"#2f8a6a",top:"#245a9c",mica:"#1d5a5c",path:"#b89d6b",green:1.1,blue:.85,frost:0,water:1},{earth:"#8d6a45",earthD:"#4a3422",foot:"#8b4a26",mid:"#3d7d62",top:"#2b4c85",mica:"#a69d8a",path:"#b08e60",green:.85,blue:.9,frost:.1,water:0}];function W(t,r,o){let e=C[o],a={...r,uE:{value:l(e.earth)},uED:{value:l(e.earthD)},uFt:{value:l(e.foot)},uMd:{value:l(e.mid)},uTp:{value:l(e.top)},uMi:{value:l(e.mica)},uPa:{value:l(e.path)},uK:{value:new m(e.green,e.blue,e.frost,e.water)},uHm:{value:1.6},uSunV:{value:new M}},v=new f({color:"#fff",roughness:.92,metalness:0});return v.userData.U=a,p(v,"terrain"+(t.q<1?"0":""),a,{vh:`attribute vec4 m1,m2;varying vec4 vA,vB;
`,vb:"vA=m1;vB=m2;",fh:`varying vec4 vA,vB;uniform vec3 uE,uED,uFt,uMd,uTp,uMi,uPa;uniform vec4 uK;uniform float uHm;float gRiv,gWet;
`,fb:`
 vec3 N=normalize(vNw),P=vWp;vec4 a=tri(P*.33,N),b=tri(P*1.35+.2,N),c=tri(P*5.5,N);
 float MT=vB.g,cx=vA.r-.5,slope=1.-N.y,hn=clamp(P.y/uHm,0.,1.);wSun=vB.r;wAO=vA.g*(.55+.45*vA.g);
 float gr=c.b-.5;
 // 夯土细沙:夯层横纹、砂粒
 vec3 col=mix(uED,uE,clamp(a.r*.8+b.r*.55-.1,0.,1.));float st=sin(P.y*118.+b.r*5.+a.r*9.);col*=1.+st*.10*smoothstep(.05,.3,slope)*(1.-MT);col*=.9+.34*gr+.26*(c.r-.5);
 float rake=sin((P.x*.8+P.z*.35+a.r*1.6)*46.)*.5+.5;rake*=(1.-MT)*(1.-vA.a)*smoothstep(.12,.0,slope)*smoothstep(.42,.6,a.r);col*=1.+rake*.10-.05;
 // 山体:赭脚、石绿腰、石青顶,颜料顺坡往下褪
 float up=hn+(b.r-.5)*.30+cx*.7;
 vec3 ft=mix(uFt*.72,uFt*1.18,b.r)*(.86+.4*(c.r-.4));
 float gm=smoothstep(.10,.36,up+(a.r-.5)*.3)*MT*uK.x,bm=smoothstep(.36,.74,up+(a.g-.4)*.16)*MT*uK.y;
 float brush=texture2D(uWlN,vec2((P.x+P.z*.6)*1.7,P.y*.42+a.r*.2)).r;                    // 顺坡的笔丝
 float worn=smoothstep(.34,.56,brush*.65+c.r*.35+cx*.55);
 col=mix(col,ft,smoothstep(.15,.7,MT)*.88);
 col=mix(col,uMd*(.62+.75*c.r)*(1.+cx*1.3),clamp(gm*(.35+.65*worn),0.,.95));
 col=mix(col,uTp*(.62+.8*c.r)*(1.+cx*1.4),clamp(bm*(.3+.7*worn),0.,.94));
 float dry=smoothstep(.16,.42,cx+(c.r-.5)*.5)*MT;col=mix(col,mix(uMd,vec3(.80,.82,.70),.62),dry*.42*clamp(gm+bm,0.,1.));   // 棱上干扫的粉
 float ink=smoothstep(.35,.95,vB.b+max(0.,-cx)*.9)*MT;col*=1.-ink*.42;

 // 路
 float pt=smoothstep(.42,.95,vA.a+(b.r-.5)*.35);col=mix(col,uPa*(.72+.5*c.r+.2*gr),pt*.62*(1.-.4*MT));
 col=mix(col,uPa*(.8+.4*c.r),vB.a*.35);
 // 霜
 float fr=uK.z*smoothstep(.40,.62,a.r*.5+c.r*.35+N.y*.25-pt*.25);col=mix(col,vec3(.80,.85,.88)*(.85+.3*c.r),fr*.72);
 float ro=.93-gm*.12-fr*.2;
 // 河
 float rv=smoothstep(.42,.60,vA.b+(c.r-.5)*.12);gRiv=rv*(1.-uK.w);gWet=rv*uK.w;
 float bank=smoothstep(.02,.45,vA.b)*(1.-rv);col=mix(col,col*vec3(.55,.52,.50),bank*.8);
 float flow=sin((P.x*1.3+(b.r-.5)*1.1+sin(P.z*1.1)*.35)*34.);
 vec3 mic=uMi*(.66+.30*b.r+.055*flow*(.4+b.r)+.5*gr+.22*(a.g-.5));
 vec3 wat=mix(uMi*.55,uMi*1.5+vec3(.0,.02,.02),smoothstep(.35,.7,a.r+b.r*.3-.1));
 float foam=smoothstep(.60,.74,texture2D(uWlN,P.xz*.55+vec2(0.,uTime*.012)).r*.6+b.r*.4)*.35+smoothstep(.30,.52,vA.b)*(1.-smoothstep(.52,.72,vA.b))*.8;wat=mix(wat,vec3(.70,.78,.72),foam*uK.w*.55);
 col=mix(col,mix(mic,wat,uK.w),rv);ro=mix(ro,mix(.52,.10+foam*.4,uK.w),rv);
 diffuseColor.rgb=col;roughnessFactor=clamp(ro,.06,1.);metalnessFactor=gRiv*.25;
 float rip=texture2D(uWlN,P.xz*1.5+vec2(uTime*.021,uTime*.034)).r+texture2D(uWlN,P.xz*2.3-vec2(uTime*.027,-uTime*.018)).r*.6;
 wH=mix((c.r*.010+gr*.0032+b.r*.018*(.4+MT)+st*.0012*smoothstep(.05,.3,slope)*(1.-MT)+rake*.006)*(1.-.4*pt),flow*.0011+gr*.0022,rv*(1.-uK.w));wH=mix(wH,rip*.020,gWet);
`,fe:`
{vec2 g=vWp.xz*vec2(62.,62.);vec2 id=floor(g);float r1=h12(id),r2=h12(id+7.3),r3=h12(id+3.1);vec2 f=fract(g)-.5;float on=step(.86,r3)*smoothstep(.5,.2,length(f));vec3 sn=normalize(vec3(r1-.5,1.1,r2-.5));sn=normalize((viewMatrix*vec4(sn,0.)).xyz);
#if NUM_DIR_LIGHTS > 0
vec3 hv=normalize(directionalLights[0].direction+normalize(vViewPosition));float gl=pow(max(0.,dot(sn,hv)),240.)*on;reflectedLight.directSpecular+=directionalLights[0].color*gl*wSun*(gRiv*3.4+uK.z*.5*(1.-gWet));
#endif
}`})}var u=[["lacB","#1d1512","#5a3a22",.26,0,2.2,.35],["lacR","#9a2a1a","#3a1a10",.3,0,2.2,.4],["wood","#93683e","#4a2e19",.72,0,3,.3],["woodD","#4a3020","#1e130c",.7,0,3,.4],["bronze","#7d5530","#43907a",.36,1,2.6,.5],["gilt","#d09a48","#4a2c16",.28,1,3,.3],["cloth","#ffffff","#ffffff",.86,0,4,.2],["flag","#c8962c","#c8962c",.8,0,4,.2],["earth","#a98457","#6b482b",.95,0,2.2,.2],["stone","#8f8778","#4b443b",.86,0,2.6,.2],["straw","#b0925a","#5b4526",.95,0,5,.2],["tile","#55564f","#2a2b28",.7,0,3,.3],["iron","#5d5a55","#5a2d17",.5,.85,3,.4],["leaf","#ffffff","#26301f",.9,0,4,.2],["ember","#ff7a2a","#ff7a2a",1,0,6,0],["verm","#b8331e","#7a1c10",.78,0,4,.2]],T=Object.fromEntries(u.map((t,r)=>[t[0],r])),D=["#cf9a2a","#3a2f4a","#a5491f","#27406b","#3c5a57"];function _(t,r,o,{inst:e=!0}={}){let a={...r,uMA:{value:u.map(c=>l(c[1]))},uMB:{value:u.map(c=>l(c[2]))},uMK:{value:u.map(c=>new m(c[3],c[4],c[5],c[6]))}};a.uMA.value[T.flag]=l(D[o]),a.uMB.value[T.flag]=l(D[o]).multiplyScalar(.5);let v=new f({color:"#fff",roughness:.7,metalness:0,side:g,envMapIntensity:1.1});return v.userData.U=a,p(v,"model"+(e?"i":"s"),a,{vh:`attribute vec4 aMat;attribute vec4 aCol;${e?"attribute vec4 iState;":"uniform vec4 iState;"}flat varying float vId;varying vec4 vC;varying vec3 vK;varying vec2 vUv2;varying vec4 vS;varying vec3 vLp;uniform float uTime;
`,vb:`vId=floor(aMat.x*255.+.5);vC=vec4(aCol.rgb*2.,1.);vK=aMat.yzw;vUv2=uv;vS=iState;vLp=position;
 if(aMat.y>0.){float ph=uTime*3.1+iState.w*40.+position.y*3.;float w=aMat.y;transformed+=normal*(sin(ph-w*5.5)*.055+sin(ph*1.7-w*9.)*.02)*w;transformed.y-=w*w*.03;}`,fh:`flat varying float vId;varying vec4 vC;varying vec3 vK;varying vec2 vUv2;varying vec4 vS;varying vec3 vLp;uniform vec3 uMA[16],uMB[16];uniform vec4 uMK[16];
`,fb:`
 int id=int(vId+.5);vec3 A=uMA[id],B=uMB[id];vec4 K=uMK[id];vec3 N=normalize(vNw)*(gl_FrontFacing?1.:-1.),P=vLp*K.z+vS.w*7.;vec4 a=tri(P*.4,N),b=tri(P*1.5,N),c=tri(P*5.,N);
 float edge=clamp(dot(vC.rgb,vec3(.333))-1.12,0.,1.)*2.,mt=K.y,ro=K.x;vec3 col;wSun=vS.z;wAO=vK.y;
 if(id<=1){float w=smoothstep(.70-K.w*.3,.80-K.w*.22,a.r*.45+b.r*.4+edge*.4);col=A*(.8+.45*b.r);col=mix(col,B*(.6+.9*c.r),w*.85);ro+=w*.45+(b.r-.5)*.2+edge*.9;wH=-w*.004+b.r*.003;}
 else if(id<=3){float f=texture2D(uWlN,vUv2*vec2(3.2,.35)*1.6).r,g=texture2D(uWlN,vUv2*vec2(12.,.9)).r;col=mix(B,A,clamp(f*.9+g*.5-.15,0.,1.))*(.8+.4*c.r);col=mix(col,A*1.55,edge*.5);wH=g*.006+c.r*.002;}
 else if(id<=5){float g=smoothstep(.60-K.w*.2,.78-K.w*.2,a.r*.5+b.r*.5-edge*.35);if(id==5)g*=.8;col=mix(A*(.7+.6*b.r)*(1.+edge*.5),B*(.6+.8*c.r),g);mt=mix(1.,.12,g);ro+=g*.42+(c.r-.5)*.2;wH=g*c.r*.006+b.r*.003;
  if(id==4&&vK.z>0.){vec3 q=vLp;float ax=abs(q.x),s1=sin(q.z*52.+sin(q.y*19.+1.)*1.7+ax*6.);float bw=fwidth(q.z*52.)*.8+.12;float ln=smoothstep(.62-bw,.62+bw,s1)*smoothstep(.06,.12,q.y)*smoothstep(.36,.32,q.z);float cu=sin(length(vec2(q.z+.235,q.y-.19))*86.);ln=mix(ln,smoothstep(.45,.75,cu),smoothstep(.115,.085,length(vec2(q.z+.235,q.y-.19)))*step(.07,ax));float cs=sin(length(vec2(q.z-.205,q.y-.2))*92.);ln=mix(ln,smoothstep(.45,.75,cs),smoothstep(.095,.07,length(vec2(q.z-.205,q.y-.2)))*step(.07,ax));float hd=smoothstep(.40,.42,q.z);ln=max(ln*(1.-hd),hd*smoothstep(.55,.8,sin(q.y*110.+ax*22.))*step(.40,q.y));ln*=1.-g*.75;col=mix(col*.8,vec3(.86,.55,.20)*(.8+.4*b.r),ln);mt=mix(mt,1.,ln);ro=mix(ro,.24,ln);wH+=ln*.004;}}
 else if(id==6||id==7||id==15){vec2 w=sin(vUv2*420.);float wv=w.x*w.y;col=mix(B,A,.55+.7*(b.r-.2));if(id==6)col=vec3(.92+.35*(b.r-.5));col*=.92+.12*wv+.25*(c.r-.5);float stain=smoothstep(.55,.8,a.r);col*=1.-stain*.25;wH=wv*.0006+b.r*.007;}
 else if(id==8){float st=sin(vLp.y*150.+b.r*3.);col=mix(B,A,clamp(a.r+b.r*.5-.05,0.,1.))*(1.+st*.10)*(.8+.45*c.r);col=mix(col,A*1.35,edge*.5);wH=st*.002+c.r*.008;}
 else if(id==9){float ck=(1.-b.a)*.6;col=mix(B,A,clamp(b.r*.8+c.r*.5,0.,1.))*(1.-.5*ck);col=mix(col,A*1.4,edge*.4);wH=c.r*.008-ck*.006;}
 else if(id==10){float f=texture2D(uWlN,vUv2*vec2(9.,.7)).r;col=mix(B,A,f*1.5-.2)*(.8+.4*c.r);wH=f*.012;}
 else if(id==11){float r=vUv2.x*30.;float cyl=abs(sin(r*3.14159));float row=fract(vUv2.y*22.);col=mix(B,A,cyl*.8+.2*b.r)*(.75+.5*c.r)*(1.-.35*smoothstep(.82,1.,row));col=mix(col,vec3(.30,.32,.20),smoothstep(.55,.75,a.r)*.35);wH=cyl*.012-row*.003;}
 else if(id==12){float r=smoothstep(.5,.7,b.r);col=mix(A*(1.+edge),B,r);mt*=1.-r;ro+=r*.4;wH=c.r*.004;}
 else if(id==13){col=vec3(1.)*(.55+.9*c.r);wH=c.r*.02;}
 else{float p=smoothstep(.35,.7,texture2D(uWlN,vLp.xz*3.+uTime*.05).r);col=vec3(.06,.03,.02);wEm=A*(p*1.8+.25)*vK.z*(1.-vS.x*.8);}
 vec3 tc=min(vC.rgb,vec3(id==6||id==13?2.:1.15));col*=tc;
 if(id!=14&&id!=4&&vK.z>0.)wEm+=vec3(1.,.5,.18)*vK.z*vS.y*1.6;
 // 积灰、压暗:没走到的地方
 float d=vS.x,du=d*(.22+.62*smoothstep(-.1,.75,N.y))*(.65+.6*b.r);float lu=dot(col,vec3(.3,.55,.15));col=mix(col,vec3(lu)*vec3(1.08,.98,.84),d*.34);col=mix(col,vec3(.30,.245,.175)*(.8+.4*c.r),clamp(du,0.,.9)*.72);col*=1.-.30*d;mt*=1.-du*.8;ro=mix(ro,.95,du);
 diffuseColor.rgb=col;roughnessFactor=clamp(ro,.12,1.);metalnessFactor=clamp(mt,0.,1.);wH*=.55;`})}var H=64;function B(t,r){let o={...r,uEdge:{value:new Float32Array(H)},uTrav:{value:new y(-1,0)}},e=new f({color:"#fff",roughness:.8});return e.userData.U=o,p(e,"rope",o,{vh:`attribute vec4 aR;varying vec4 vR;uniform float uEdge[${H}];varying float vE;
`,vb:"vR=aR;vE=uEdge[int(aR.x+.5)];",fh:`varying vec4 vR;varying float vE;uniform vec2 uTrav;
`,fb:`
 float s=vE;vec4 c=texture2D(uWlN,vec2(vR.y*3.,vR.z*2.));float f=texture2D(uWlN,vec2(vR.y*.9+vR.z*1.3,vR.z*6.)).r;
 vec3 hot=vec3(.62,.045,.022),old=vec3(.30,.050,.034),du=vec3(.33,.085,.050);wSun=vR.w;
 vec3 col=s<1.5?mix(du,hot*1.12,clamp(s,0.,1.)):mix(hot,old,clamp(s-2.,0.,1.)*.45);col*=.55+.85*f;col=mix(col,vec3(.26,.20,.14),smoothstep(.2,1.,normalize(vNw).y)*(1.-clamp(s,0.,1.))*.45);
 diffuseColor.rgb=col;roughnessFactor=.86;wH=f*.004;wAO=.8;`})}function k(t,r=24){let o=new A;o.setAttribute("position",new E(new Float32Array([-1,0,0,1,0,0,1,2.6,0,-1,2.6,0]),3)),o.setIndex([0,1,2,0,2,3]);let e=new d(new Float32Array(r*4),4),a=new d(new Float32Array(r*2),2);o.setAttribute("iP",e),o.setAttribute("iS",a),o.instanceCount=0;let v=t.fxMaterial({blending:w,blendSrc:h,blendDst:b,uniforms:{uT:{value:0},uN:{value:t.noise}},vertexShader:"attribute vec4 iP;attribute vec2 iS;varying vec2 v;varying float vz,vs,vk;void main(){v=vec2(position.x,position.y/2.6);vs=iS.x;vk=iS.y;vec4 c=viewMatrix*vec4(iP.xyz,1.);vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);up=normalize(mix(up,vec3(0.,1.,0.),.35));vec3 rt=normalize(cross(up,vec3(0.,0.,1.)));c.xyz+=(rt*position.x+up*(position.y-.25))*iP.w;c.z+=iP.w*.8;vz=c.z;gl_Position=projectionMatrix*c;}",fragmentShader:`uniform float uT;uniform sampler2D uN;varying vec2 v;varying float vz,vs,vk;void main(){float t=uT*.9+vs*13.;vec2 p=v;float n=texture2D(uN,vec2(p.x*.16+vs,p.y*.30-t*.42)).r-.5,n2=texture2D(uN,vec2(p.x*.34-vs,p.y*.6-t*.75)).r-.5;p.x+=(n*1.0+n2*.5)*p.y*1.5;float y=p.y*1.12;float w=.50*pow(max(0.,1.-y),.75)*smoothstep(-.02,.20,y)+.001;float d=abs(p.x)/w;float a=smoothstep(1.,.35,d)*smoothstep(1.,.75,y);float core=smoothstep(.75,.0,d+y*.7);
 vec3 c=mix(vec3(1.7,.34,.05),vec3(3.2,1.55,.42),core);c=mix(c,vec3(.12,.22,.5),smoothstep(.16,.03,y)*.6);float r=length(vec2(v.x,(v.y-.22)*1.7));vec3 halo=vec3(.95,.36,.10)*pow(max(0.,1.-r),2.6)*.20;float s=softFade(vz,.05)*vk;gl_FragColor=vec4((c*a*.95+halo)*s,a*.55*s);}`}),c=new N(o,v);return c.frustumCulled=!1,c.renderOrder=6,t.toFx(c),{mesh:c,set(s){let i=0;for(let n of s){if(i>=r)break;e.setXYZW(i,n.x,n.y,n.z,n.s),a.setXY(i,n.seed??i*.37%1,n.k??1),i++}o.instanceCount=i,e.needsUpdate=a.needsUpdate=!0},tick(s){v.uniforms.uT.value=s},dispose(){o.dispose(),v.dispose()}}}function F(t,r,o){let e={...r,uAt:{value:o}},a=new f({color:"#fff",roughness:.75});return a.userData.U=e,p(a,"plaque",e,{vh:`attribute vec4 iState,iCell;varying vec2 vQ;varying vec4 vCe,vS;varying vec3 vNo,vLq;
`,vb:"vQ=uv;vCe=iCell;vS=iState;vNo=normal;vLq=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),1.)+instanceMatrix[3].xyz*.7;",fh:`varying vec2 vQ;varying vec4 vCe,vS;varying vec3 vNo,vLq;uniform sampler2D uAt;
`,fb:`
 bool wide=vCe.z>vCe.w;vec2 g=wide?vLq.yx:vLq.xy;float f=texture2D(uWlN,g*vec2(2.6,.22)).r,r=texture2D(uWlN,g*vec2(13.,.8)).r;vec4 c=texture2D(uWlN,g*4.);
 vec3 col=mix(vec3(.30,.165,.075),vec3(.66,.45,.24),clamp(f*.9+r*.5-.2,0.,1.))*(.82+.35*c.r);float ed=max(abs(vQ.x-.5),abs(vQ.y-.5));col*=1.-.35*smoothstep(.44,.5,ed);
 float ink=0.;if(vNo.z>.5){ink=texture2D(uAt,vCe.xy+vQ*vCe.zw).r;ink*=.86+.25*c.r;}
 vec3 ic=mix(vec3(.022,.016,.012),vec3(.40,.035,.018),vS.y);col=mix(col,ic,clamp(ink,0.,1.));col=mix(col,vec3(.24,.19,.13),vS.x*.45);diffuseColor.rgb=col;roughnessFactor=.72-ink*.2;wH=r*.003;wSun=vS.z;`})}export{x as a,K as b,W as c,T as d,_ as e,H as f,B as g,k as h,F as i};
