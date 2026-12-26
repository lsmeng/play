import{U as W,Ua as b,Va as f,_ as p}from"./chunk-HUQMR2BE.js";var h=`
uniform sampler2D uWlN;uniform vec4 uWlK;uniform vec3 uWlA,uWlB,uWlC;varying vec3 vWlP;varying vec3 vWlNo;float wlH=0.;
vec4 wlTri(vec3 p){vec3 w=pow(abs(vWlNo),vec3(5.));w/=(w.x+w.y+w.z);return texture2D(uWlN,p.zy)*w.x+texture2D(uWlN,p.xz+.37)*w.y+texture2D(uWlN,p.xy+.71)*w.z;}
vec3 wlBump(vec3 pos,vec3 n,float h,float fd){vec3 sx=dFdx(pos),sy=dFdy(pos);vec3 r1=cross(sy,n),r2=cross(n,sx);float dt=dot(sx,r1)*fd;vec3 g=sign(dt)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(dt)*n-g);}
`,d=`varying vec3 vWlP;varying vec3 vWlNo;
`,v=`
{mat4 wlm=modelMatrix;vec3 sc=vec3(length(wlm[0].xyz),length(wlm[1].xyz),length(wlm[2].xyz));vec3 wp=position;vec3 wn=objectNormal;
#ifdef USE_INSTANCING
vec3 isc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));sc*=isc;wp+=vec3(dot(instanceMatrix[3].xyz,vec3(.37,.11,.71)))/max(isc,vec3(1e-4));
#endif
vWlP=wp*sc;vWlNo=normalize(wn/max(sc,vec3(1e-4)));}
`;function n(l,o,r,{a:e="#888",b:c="#444",c:t="#222",k:a=[1,1,1,1],physical:u=!1,vc:m=!1,...w}={}){let g=u&&l.q>=1?f:b;if(!(u&&l.q>=1))for(let s of["clearcoat","clearcoatRoughness","sheen","sheenRoughness","sheenColor"])delete w[s];let i=new g({color:"#fff",vertexColors:m,...w}),x={uWlN:{value:l.noise},uWlK:{value:new W(...a)},uWlA:{value:new p(e)},uWlB:{value:new p(c)},uWlC:{value:new p(t)}};i.userData.wl=x;let y=i.onBeforeCompile;return i.onBeforeCompile=(s,K)=>{Object.assign(s.uniforms,x),s.vertexShader=d+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>"+v),!/objectNormal/.test(s.vertexShader.split("#include <begin_vertex>")[0])&&!/beginnormal_vertex/.test(s.vertexShader)&&(s.vertexShader=s.vertexShader.replace(v,v.replace("objectNormal","normal"))),s.fragmentShader=h+s.fragmentShader.replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
{`+r+"}").replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
normal=wlBump(-vViewPosition,normal,wlH,faceDirection);`)},i.customProgramCacheKey=()=>"wl_"+o+(m?"v":""),i}var z=(l,{color:o="#8a2318",under:r="#2a1a10",wear:e=.35,scale:c=1,rough:t=.3,...a}={})=>n(l,"lacquer",`
 vec3 p=vWlP*uWlK.x;vec4 a=wlTri(p*.9),b=wlTri(p*4.1),c=wlTri(p*2.2+.3);
 float m=a.r*.65+b.r*.35;vec3 col=uWlA*(.8+.42*m);col=mix(col,col*vec3(1.12,.94,.86),smoothstep(.45,.8,b.r));
 float w=smoothstep(.70-uWlK.y*.24,.78-uWlK.y*.2,a.r*.55+b.r*.45)*smoothstep(.3,.62,c.b*.35+b.g*.8);
 float cr=1.-c.a;cr*=smoothstep(.35,.6,a.r);
 vec3 un=uWlB*(.7+.7*b.r);col=mix(col,un,w*.85);col*=1.-cr*.42;
 float dust=smoothstep(.2,1.,vWlNo.y)*(.35+.65*a.r);col=mix(col,vec3(.36,.30,.23),dust*.1);
 diffuseColor.rgb*=col;roughnessFactor=clamp(uWlK.w+(b.r-.5)*.22+w*.4+cr*.2+dust*.12,.08,1.);metalnessFactor=0.;
 wlH=(b.r*.0012+a.r*.0016-w*.0012-cr*.0009)/uWlK.x;`,{a:o,b:r,k:[c,e,1,t],physical:!0,clearcoat:.55,clearcoatRoughness:.24,...a}),C=(l,{color:o="#7a4d27",patina:r="#3f8a6e",patina2:e="#1f3b34",amount:c=.45,scale:t=1,rough:a=.34,...u}={})=>n(l,"bronze",`
 vec3 p=vWlP*uWlK.x;vec4 a=wlTri(p*.8+.2),b=wlTri(p*3.4),c=wlTri(p*9.);
 float n=a.r*.6+b.r*.4;float g=smoothstep(.66-uWlK.y*.38,.80-uWlK.y*.28,n+(.5-b.g)*.22+max(0.,-vWlNo.y)*.08);float pw=g*smoothstep(.45,.75,b.r*.6+c.r*.4);
 vec3 mt=uWlA*(.72+.6*b.r);mt=mix(mt,mt*vec3(.45,.38,.36),smoothstep(.5,.2,a.r));
 vec3 pt=mix(uWlC,uWlB,clamp(b.r*1.5-.25,0.,1.));pt=mix(pt,uWlB*1.55+.05,pw*.55);
 diffuseColor.rgb*=mix(mt,pt,g);metalnessFactor=mix(.96,.12,g);roughnessFactor=clamp(uWlK.w+(c.r-.5)*.25+g*.45,.12,1.);
 wlH=(g*.0018*c.r+b.r*.0014+a.r*.001-(1.-b.a)*.0008*g)/uWlK.x;`,{a:o,b:r,c:e,k:[t,c,1,a],...u}),F=(l,{color:o="#d39a45",under:r="#3a2416",wear:e=.35,scale:c=1,rough:t=.26,...a}={})=>n(l,"gilt",`
 vec3 p=vWlP*uWlK.x;vec4 a=wlTri(p*1.3+.6),b=wlTri(p*5.2),c=wlTri(p*11.);
 float w=smoothstep(.70-uWlK.y*.3,.80-uWlK.y*.26,a.r*.55+b.r*.45);vec3 g=uWlA*(.78+.4*b.r);g=mix(g,g*vec3(1.05,.86,.66),smoothstep(.4,.75,a.r));
 diffuseColor.rgb*=mix(g,uWlB*(.7+.6*c.r),w);metalnessFactor=mix(1.,.35,w);roughnessFactor=clamp(uWlK.w+(c.r-.5)*.22+w*.35+(1.-b.a)*.12,.1,1.);wlH=(b.r*.0009-w*.0008+c.r*.0003)/uWlK.x;`,{a:o,b:r,k:[c,e,1,t],...a}),H=(l,{color:o="#7b5534",dark:r="#2f1d11",axis:e="y",scale:c=1,rough:t=.72,wear:a=.4,...u}={})=>n(l,"wood"+e,`
 vec3 q=vWlP*uWlK.x;vec3 p=${e==="x"?"q.yxz":e==="z"?"q.xzy":"q"};vec3 s=vec3(p.x,p.y*.07,p.z);
 vec4 a=wlTri(${e==="x"?"s.yxz":e==="z"?"s.xzy":"s"}*1.7),b=wlTri(${e==="x"?"s.yxz":e==="z"?"s.xzy":"s"}*7.),c=wlTri(q*1.2+.4);
 float ring=abs(fract(a.r*7.+b.r*.7)-.5)*2.;float fib=b.r*.6+b.b*.15;vec3 col=mix(uWlB,uWlA,clamp(.25+.55*ring+.5*(fib-.4),0.,1.));col*=.72+.6*c.r;col=mix(col,vec3(dot(col,vec3(.33)))*1.15,.18*uWlK.y);
 float crk=smoothstep(.36,.30,b.r)*smoothstep(.4,.6,c.r);col*=1.-.6*crk;
 diffuseColor.rgb*=col;roughnessFactor=clamp(uWlK.w+(ring-.5)*.14,.2,1.);metalnessFactor=0.;wlH=(ring*.0009+fib*.0016-crk*.004)/uWlK.x;`,{a:o,b:r,k:[c,a,1,t],...u});var N=(l,{color:o="#7c2a20",color2:r="#a3563a",scale:e=1,rough:c=.62,...t}={})=>n(l,"silk",`
 vec3 p=vWlP*uWlK.x;vec4 a=wlTri(p*1.1),b=wlTri(p*5.);vec3 w=pow(abs(vWlNo),vec3(4.));vec2 uv=w.x>w.y&&w.x>w.z?p.zy:w.y>w.z?p.xz:p.xy;vec2 th=sin(uv*2600.);float fade=clamp(1.-length(fwidth(uv))*700.,0.,1.);
 float wv=(th.x*.5+.5)*(th.y*.5+.5)*fade+.25*(1.-fade);vec3 col=mix(uWlA,uWlB,smoothstep(.35,.75,a.r)*.5);col*=.72+.35*wv+.3*(b.r-.5);diffuseColor.rgb*=col;roughnessFactor=clamp(uWlK.w+(b.r-.5)*.2,.2,1.);metalnessFactor=0.;wlH=(wv*.00012+b.r*.001)/uWlK.x;`,{a:o,b:r,k:[e,1,1,c],physical:!0,sheen:.6,sheenRoughness:.45,sheenColor:new p(r),...t}),E=(l,{color:o="#4a2a18",dark:r="#1d100a",scale:e=1,rough:c=.55,wear:t=.4,...a}={})=>n(l,"leather",`
 vec3 p=vWlP*uWlK.x;vec4 a=wlTri(p*1.4),b=wlTri(p*9.),c=wlTri(p*22.);float pore=b.g;vec3 col=mix(uWlB,uWlA,clamp(a.r*1.3-.1,0.,1.));col*=.7+.55*pore;float w=smoothstep(.62,.75,a.r*.6+c.r*.4)*uWlK.y;col=mix(col,uWlA*1.9+.03,w*.5);
 diffuseColor.rgb*=col;roughnessFactor=clamp(uWlK.w+(.5-pore)*.35+w*.2,.2,1.);metalnessFactor=0.;wlH=(pore*.0009+a.r*.001)/uWlK.x;`,{a:o,b:r,k:[e,t,1,c],...a}),k=(l,{color:o="#5b5a58",rust:r="#5a2d17",amount:e=.4,scale:c=1,rough:t=.42,...a}={})=>n(l,"iron",`
 vec3 p=vWlP*uWlK.x;vec4 a=wlTri(p*1.2),b=wlTri(p*5.),c=wlTri(p*14.);float r=smoothstep(.62-uWlK.y*.3,.74-uWlK.y*.2,a.r*.6+b.r*.4);vec3 col=uWlA*(.7+.5*b.r);diffuseColor.rgb*=mix(col,uWlB*(.6+.9*c.r),r);metalnessFactor=mix(.92,.1,r);roughnessFactor=clamp(uWlK.w+(c.r-.5)*.3+r*.45,.14,1.);wlH=(r*c.r*.0016+b.r*.0012)/uWlK.x;`,{a:o,b:r,k:[c,e,1,t],...a});export{n as a,z as b,C as c,F as d,H as e,N as f,E as g,k as h};
