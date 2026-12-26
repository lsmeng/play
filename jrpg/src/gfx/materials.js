import*as t from"three";import{U as w}from"./uniforms.js";import{PARS as c,NOISE as d,SKY as p,FOG as h,SHADOWS as y,LAMPS as S,VERT_PARS as x,VERT_MAIN as b}from"./glsl.js";const v=(e,u="#ffffff")=>new t.Color(e??u),m=new t.DataTexture(new Uint8Array([255,255,255,255]),1,1);m.colorSpace=t.SRGBColorSpace,m.needsUpdate=!0;const N={plain:0,wood:1,stone:2,cloth:3,leaf:4,roof:5,salt:6,metal:7,glass:8},C=`
uniform sampler2D uBrush;
vec4 brushTri(vec3 p,vec3 n,float s){vec3 w=pow(abs(n),vec3(4.));w/=(w.x+w.y+w.z);p*=s;return texture2D(uBrush,p.zy)*w.x+texture2D(uBrush,p.xz)*w.y+texture2D(uBrush,p.xy)*w.z;}
`;function g(e,u,a,o,l={}){const n=new t.ShaderMaterial({vertexShader:e,fragmentShader:u,side:o.side??t.FrontSide,transparent:!!o.transparent,vertexColors:!!o.vertexColors,defines:l});return n.uniforms={...w,uSway:{value:o.wind||0},uUvM:{value:new t.Matrix3},...a},o.opacity!=null&&o.opacity<1&&(n.transparent=!0),o.depthWrite!=null&&(n.depthWrite=o.depthWrite),o.polygonOffset&&(n.polygonOffset=!0,n.polygonOffsetFactor=o.polygonOffset,n.polygonOffsetUnits=o.polygonOffset),n}const M="uniform sampler2D uMap;uniform float uCut;varying vec2 vUv;void main(){if(uCut>0.&&texture2D(uMap,vUv).a<uCut)discard;gl_FragColor=vec4(1.);}",O=c+x+`varying vec2 vUv;void main(){${b} vUv=(uUvM*vec3(uv,1.)).xy;gl_Position=projectionMatrix*viewMatrix*wp4;}`;function B(e){if(e.userData.depth)return e.userData.depth;const u=e.uniforms||{},a=new t.ShaderMaterial({vertexShader:O,fragmentShader:M,side:t.DoubleSide,colorWrite:!1});return a.uniforms={...w,uSway:u.uSway||{value:0},uUvM:u.uUvM||{value:new t.Matrix3},uMap:u.uMap||{value:e.map||m},uCut:u.uCut||{value:e.alphaTest||0}},e.userData.depth=a}const D=c+x+`
varying vec3 vW,vN,vO,vON,vC;varying vec2 vUv;
void main(){${b}
  vUv=(uUvM*vec3(uv,1.)).xy;vW=wp4.xyz;vN=wn;vO=lp.xyz;vON=ln;vC=vec3(1.);
  #ifdef USE_COLOR
    vC*=color.rgb;
  #endif
  #ifdef USE_INSTANCING_COLOR
    vC*=instanceColor.rgb;
  #endif
  gl_Position=projectionMatrix*viewMatrix*wp4;}`,k=c+d+C+p+h+y+S+`
uniform sampler2D uMap,uNMap,uEMap;uniform vec3 uCol,uEmi,uShadeC;uniform vec4 uP;uniform float uCut,uTri,uRough,uBr,uEmiNight,uEmiTint,uFilt,uOpac;uniform vec2 uGrad;
varying vec3 vW,vN,vO,vON,vC;varying vec2 vUv;
uniform vec4 uPeek;
/* whatever stands between the lens and the leader is dithered away inside a narrow cone; never the ground, never in the mirror pass */
void peek(vec3 w){if(uPeek.w<.01||cameraPosition.y<uWaterY||w.y<uPeek.y-.8)return;vec3 a=uPeek.xyz-cameraPosition,q=w-cameraPosition;float L=length(a);a/=L;float t=dot(q,a);if(t<.05||t>L-.6)return;float R=mix(.3,.85,t/L),k=uPeek.w*(1.-smoothstep(R*.55,R,length(q-a*t)));if(k*1.05>fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))discard;}
vec4 mapAt(vec3 n){
  if(uTri>0.){vec3 w=pow(abs(n),vec3(5.));w/=(w.x+w.y+w.z);vec3 p=vO*uTri;return texture2D(uMap,p.zy)*w.x+texture2D(uMap,p.xz)*w.y+texture2D(uMap,p.xy)*w.z;}
  return texture2D(uMap,vUv);}
void main(){
  vec3 N=normalize(vN),V=normalize(cameraPosition-vW);
  #ifdef DOUBLE_SIDED
    if(!gl_FrontFacing)N=-N;
  #endif
  vec3 oN=normalize(vON);
  vec4 tx=mapAt(oN);if(uCut>0.&&tx.a<uCut)discard;peek(vW);
  #ifdef HAS_NMAP
    vec3 dp1=dFdx(vW),dp2=dFdy(vW);vec2 du1=dFdx(vUv),du2=dFdy(vUv);vec3 q2=cross(dp2,N),q1=cross(N,dp1);
    vec3 T=q2*du1.x+q1*du2.x,B=q2*du1.y+q1*du2.y;float im=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12));
    vec3 tn=texture2D(uNMap,vUv).xyz*2.-1.;N=normalize(mat3(T*im,B*im,N)*tn);
  #endif
  vec4 b1=brushTri(vO,oN,uBr*.22),b2=brushTri(vO+3.7,oN,uBr*.9);
  // gouache body colour: value and temperature drift inside every colour area
  vec3 alb=tx.rgb*uCol*vC;
  float v=(b1.r-.5)*.30+(b2.g-.5)*.20;
  alb*=1.+v;alb=mix(alb,alb*vec3(1.08,.99,.90),smoothstep(.45,.8,b1.b)*.5);alb=mix(alb,alb*vec3(.90,.99,1.10),smoothstep(.55,.25,b1.b)*.5);
  if(uGrad.y>0.)alb*=mix(.72,1.,smoothstep(0.,uGrad.y,vW.y-uGrad.x+(b1.r-.5)*uGrad.y*.8));
  if(uP.x==5.&&N.y>.25&&N.y<.985){vec3 ac=normalize(vec3(N.z,0.,-N.x)),dn=cross(ac,N);float u=dot(vW,ac)*3.1,t=dot(vW,dn)*2.6;float fu=1.-smoothstep(.25,.7,fwidth(u)),ft=1.-smoothstep(.25,.7,fwidth(t));alb*=1.+(abs(fract(u)-.5)*2.-.5)*.42*fu-smoothstep(.72,1.,fract(t))*.22*ft;}
  // light, broken by brush noise at the terminator
  float nd=dot(N,uSunDir),e=(b1.r-.5)*.42+(b2.r-.5)*.26;if(uP.x==6.)e*=2.2;
  float lit=smoothstep(-.02,.20,nd+e*.8),half_=smoothstep(-.35,.95,nd+e*.5);
  float sh=shadowAt(vW,N,b2.r,b1.b);
  float k=lit*sh;
  vec3 amb=mix(uGndAmb,uSkyAmb,smoothstep(-.7,.8,N.y+e*.3));
  vec3 shd=alb*amb*mix(uShade,vec3(1.),.35)*uShadeC*(.86+.22*half_);if(uP.x==6.)shd*=mix(.80,1.20,b2.g);
  vec3 lt=alb*(uSunCol*(.78+.30*half_)+amb*.42);
  if(uP.x==6.){   // salt: three flat values (warm crest, cool flank, lilac shade), broken by slides running down the slope
    vec2 sd=vec2(atan(N.x,N.z)*1.15,vW.y*.42);float sl1=texture2D(uBrush,sd).r-.5,sl2=texture2D(uBrush,sd*vec2(3.1,1.7)+.3).g-.5;float q=nd+sl1*.34+sl2*.16+(b2.r-.5)*.12;
    float crest=smoothstep(.50,.60,q);k=smoothstep(.24,.32,q)*sh;lt*=mix(vec3(.60,.68,.82),vec3(.80,.79,.80),crest)*(.95+.10*b2.g);shd*=vec3(.80,.84,1.04)*(.92+.24*sl2);
  }
  vec3 c=mix(shd,lt,k);
  float band=k*(1.-k)*4.;c=mix(c,satur(c,1.45)*vec3(1.08,.98,.94),band*.55);
  if(uP.x==4.||uP.x==3.){float tr=pow(max(dot(-V,uSunDir),0.),2.)*(1.-lit)*sh;c+=alb*uSunCol*tr*(uP.x==4.?.5:.35);}
  float fr=clamp(1.-dot(N,V),0.,1.);
  vec3 R=reflect(-V,N);float sp=smoothstep(.90,.985,dot(R,uSunDir)+(b2.r-.5)*.10)*sh*(1.-uRough);
  c+=uSunCol*sp*(uP.x==7.?1.:.35)*mix(vec3(1.),alb,uP.x==7.?.6:.0);
  c+=skyBase(normalize(vec3(R.x,abs(R.y)+.05,R.z)))*pow(fr,4.)*(1.-uRough)*.6;
  c+=(uSkyMid*.5+uSunCol*.12*sh)*pow(fr,3.)*uP.y*smoothstep(-.3,.5,N.y+.2);
  vec3 em=texture2D(uEMap,vUv).rgb*uEmi*mix(1.,uLamp,uEmiNight)*mix(vec3(1.),vC,uEmiTint);c+=em;
  c+=alb*lampAt(vW,N,.35);
  c=applyFog(c,vW);
  gl_FragColor=vec4(c,uOpac<1.?uOpac*tx.a:uFilt);
}`;function T(e={}){const u={};e.normalMap&&(u.HAS_NMAP=1),e.map&&(e.map.colorSpace=t.SRGBColorSpace),e.map&&!e.keepWrap&&(e.map.wrapS=e.map.wrapT=t.RepeatWrapping);const a=g(D,k,{uMap:{value:e.map||m},uNMap:{value:e.normalMap||null},uEMap:{value:e.emissiveMap||m},uCol:{value:v(e.color)},uEmi:{value:v(e.emissive,"#000000").multiplyScalar(e.emissiveIntensity??1)},uShadeC:{value:v(e.shade)},uP:{value:new t.Vector4(N[e.kind]??0,e.rim??.35,0,0)},uCut:{value:e.alphaTest||0},uTri:{value:e.triplanar?e.scale||1:0},uRough:{value:e.rough??.85},uBr:{value:e.brush??1},uEmiNight:{value:e.emissiveNight?1:0},uEmiTint:{value:e.emissiveTint?1:0},uFilt:{value:e.filter??1},uOpac:{value:e.opacity??1},uGrad:{value:new t.Vector2(e.groundY??0,e.ground??0)}},e,u);return e.scale&&!e.triplanar&&a.uniforms.uUvM.value.setUvTransform(0,0,e.scale,e.scale,0,0,0),a.userData.p=e,a.map=e.map||null,a.clone=()=>T({...e}),a}const U=c+x+`
varying vec3 vW,vN,vO,vC;varying vec2 vUv;
void main(){${b}
  #ifdef SMOOTHN
    vec3 sn=aSmoothN;
    #ifdef USE_SKINNING
      sn=vec4(skinMatrix*vec4(sn,0.)).xyz;
    #endif
    wn=transpose(inverse(mat3(modelMatrix)))*sn;
  #endif
  vUv=uv;vW=wp4.xyz;vN=wn;vO=position;vC=vec3(1.);
  #ifdef USE_COLOR
    vC*=color.rgb;
  #endif
  gl_Position=projectionMatrix*viewMatrix*wp4;}`,z=c+d+C+p+h+y+S+`
uniform sampler2D uMap,uEMap;uniform vec3 uCol,uEmi,uSkinT;uniform vec4 uHead,uTint;uniform float uCut,uRim,uFace,uHair,uSkin,uOpac,uHit,uDis;
varying vec3 vW,vN,vO,vC;varying vec2 vUv;
void main(){
  vec4 tx=texture2D(uMap,vUv,-.6);if(uCut>0.&&tx.a<uCut)discard;
  vec3 V=normalize(cameraPosition-vW),N=normalize(vN);
  #ifdef DOUBLE_SIDED
    if(!gl_FrontFacing)N=-N;
  #endif
  vec4 bo=brushTri(vO,abs(normalize(vO)+.01),1.7);
  if(uDis>0.){float d=bo.r*.7+bo.g*.3;if(d<uDis)discard;}
  vec3 alb=tx.rgb*uCol*vC;
  // skin mask by hue, so one mesh with one texture still gets warm skin shading
  float mx=max(alb.r,max(alb.g,alb.b)),mn=min(alb.r,min(alb.g,alb.b)),sat=(mx-mn)/max(mx,1e-3);
  float hue=(alb.g-alb.b)/max(mx-mn,1e-3);
  float skin=uSkin*step(alb.b,alb.g)*step(alb.g,alb.r)*smoothstep(.54,.66,sat)*(1.-smoothstep(.86,.95,sat))*smoothstep(.12,.24,hue)*(1.-smoothstep(.62,.78,hue))*smoothstep(.10,.2,mx);
  alb=mix(alb,satur(alb,.78),skin);
  float fm=0.;
  if(uFace>0.){vec3 hd=vW-uHead.xyz;fm=uHead.w>0.?uFace*(1.-smoothstep(uHead.w*.85,uHead.w*1.15,length(hd))):uFace;vec3 sph=uHead.w>0.?normalize(hd*vec3(1.,.55,1.)):normalize(N*vec3(1.,.4,1.));N=normalize(mix(N,sph,fm*.8));}
  float e=(bo.r-.5)*.10*(1.-fm);
  float nd=dot(N,uSunDir)+e;
  float sh=shadowAt(vW,normalize(vN),.5,.2);sh=mix(sh,smoothstep(.0,.6,sh)*.6+.4,fm*.5);
  float a=smoothstep(.02,.075,nd)*sh,b=smoothstep(-.52,-.44,nd+e);
  vec3 amb=mix(uGndAmb,uSkyAmb,N.y*.5+.5)*(1.+uUnder*.9);
  vec3 shT=mix(uShade,vec3(1.),.38);vec3 shC=mix(shT,uSkinT,skin*.5);
  vec3 sc=mix(uSunCol,vec3(lum(uSunCol)),.38);vec3 lt=alb*(sc*.84+amb*.46);
  vec3 s1=satur(alb*amb*shC,mix(1.18,1.02,skin))*1.04,s2=s1*mix(vec3(.74,.74,.86),vec3(.82,.66,.66),skin);
  vec3 c=mix(mix(s2,s1,b),lt,a);
  // saturated warm seam where light turns into shade
  float seam=smoothstep(-.10,.03,nd)*(1.-smoothstep(.05,.17,nd))*sh;
  c=mix(c,satur(c,mix(1.7,1.3,skin))*mix(vec3(1.10,.96,.92),vec3(1.18,.90,.84),skin),seam*.55);
  float ndv=max(dot(N,V),0.),fr=1.-ndv;
  float side=smoothstep(-.35,.55,dot(normalize(vN),normalize(uSunDir-V*dot(uSunDir,V)+1e-4)));
  float rim=smoothstep(.60,.72,fr+e*.5)*(1.-fm*.4);
  c+=rim*uRim*(1.-skin*.6)*(side*sh*uSunCol*.55+uSkyMid*.22+uUnder*vec3(.10,.42,.40))*(alb*.7+.3);
  if(uHair>0.){float dark=1.-smoothstep(.10,.26,lum(alb));vec3 bl=textureLod(uMap,vUv,5.5).rgb*uCol;float hm=uHair*dark*(1.-smoothstep(.45,.62,(bl.r-bl.b)/max(bl.r,1e-3))*smoothstep(.10,.2,bl.r));
    vec3 H=normalize(uSunDir+V);float up=dot(normalize(N),H);float jag=(texture2D(uBrush,vec2(atan(vO.x,vO.z)*2.2,vO.y*.25)).r-.5)*.16;
    float an=smoothstep(.80,.845,up+jag)*(1.-smoothstep(.90,.95,up+jag));c+=hm*an*(uSkyMid*.17+sc*.055)*(.4+.6*sh);}
  c+=texture2D(uEMap,vUv).rgb*uEmi;
  /* dark places only: a soft light from the camera's upper left, in two painted steps, so people stand off the walls */
  if(uFill.x>0.){vec3 fl=normalize(V+vec3(0.,.5,0.)+normalize(cross(V,vec3(0.,1.,0.))+1e-4)*.6);float fd=dot(N,fl)+e;c+=alb*uFill*(smoothstep(.0,.25,fd)*.62+smoothstep(.55,.70,fd)*.38)*(1.-a*.55)+uFill*rim*uRim*(1.-skin*.6)*.16;}
  c=mix(c,uTint.rgb*(lum(c)*.8+.5),uTint.a);
  c=mix(c,vec3(1.6,1.45,1.35),uHit);
  if(uDis>0.){float d=bo.r*.7+bo.g*.3;c+=vec3(.5,1.4,1.5)*smoothstep(uDis+.10,uDis,d);}
  c+=alb*lampAt(vW,N,.5);
  c=applyFog(c,vW);
  gl_FragColor=vec4(c,uOpac);
}`;function F(e={}){e.map&&(e.map.colorSpace=t.SRGBColorSpace);const u={};e.smoothN&&(u.SMOOTHN=1);const a=g(U,z,{uMap:{value:e.map||m},uEMap:{value:e.emissiveMap||m},uCol:{value:v(e.color)},uEmi:{value:v(e.emissive,"#000000").multiplyScalar(e.emissiveIntensity??1)},uSkinT:{value:e.skinTint?v(e.skinTint):v("#f3c9b8")},uSkin:{value:e.skinTint===!1?0:1},uHead:{value:new t.Vector4(0,0,0,0)},uTint:{value:new t.Vector4(1,1,1,0)},uCut:{value:e.alphaTest||0},uRim:{value:e.rim===!0?1:e.rim??1},uFace:{value:e.faceShade===!0?1:e.faceShade||0},uHair:{value:e.hair??.8},uOpac:{value:e.opacity??1},uHit:{value:0},uDis:{value:0}},e,u);return Object.assign(a.userData,{p:e,setHead(o,l=.16){a.uniforms.uHead.value.set(o.x,o.y,o.z,l)},hit(o){a.uniforms.uHit.value=o},dissolve(o){a.uniforms.uDis.value=o},tint(o,l){const n=v(o);a.uniforms.uTint.value.set(n.r,n.g,n.b,l)}}),a.map=e.map||null,a.clone=()=>F({...e}),a}const _=c+x+`
uniform float uWid;varying vec2 vUv;varying vec3 vW,vC;
void main(){${b}
  #ifdef SMOOTHN
    vec3 sn=aSmoothN;
    #ifdef USE_SKINNING
      sn=vec4(skinMatrix*vec4(sn,0.)).xyz;
    #endif
    wn=transpose(inverse(mat3(modelMatrix)))*sn;
  #endif
  vUv=uv;vC=vec3(1.);
  #ifdef USE_COLOR
    vC*=color.rgb;
  #endif
  vec4 vp=viewMatrix*wp4;float z=max(-vp.z,.05);
  float w=uWid*.72*clamp(z*.22,.35,1.6)*(1.-smoothstep(14.,46.,z)*.75);
  vec3 vn=normalize((viewMatrix*vec4(normalize(wn),0.)).xyz);vn.z=min(vn.z,.1);vp.xyz+=normalize(vn)*w;vp.z-=w*.6;
  vW=wp4.xyz;gl_Position=projectionMatrix*vp;}`,W=c+d+p+h+`
uniform sampler2D uMap;uniform vec3 uCol;uniform vec4 uLine;uniform float uCut,uDis,uHit;varying vec2 vUv;varying vec3 vW,vC;
void main(){vec4 t=texture2D(uMap,vUv);if(uCut>0.&&t.a<uCut)discard;if(uDis>.02)discard;
  vec3 a=t.rgb*uCol*vC;a=satur(a,1.05);vec3 c=a*mix(vec3(.20,.18,.26),vec3(.30,.24,.30),smoothstep(.05,.5,lum(a)))*(uSkyAmb*.5+uSunCol*.28+.12);
  c=mix(c,uLine.rgb*(uSkyAmb*.4+uSunCol*.3+.1),uLine.a);c=mix(c,vec3(1.),uHit);
  gl_FragColor=vec4(applyFog(c,vW),1.);}`;function I(e,{width:u=.011,color:a=null,smoothN:o}={}){const l=Array.isArray(e.material)?e.material[0]:e.material,n=l.uniforms||{},f=o??!!e.geometry.attributes.aSmoothN,r=g(_,W,{uMap:n.uMap||{value:l.map||m},uCol:n.uCol||{value:l.color||v()},uWid:{value:u},uLine:{value:new t.Vector4(0,0,0,0)},uCut:n.uCut||{value:0},uDis:n.uDis||{value:0},uHit:n.uHit||{value:0}},{side:t.BackSide,vertexColors:l.vertexColors},f?{SMOOTHN:1}:{});if(a){const s=v(a);r.uniforms.uLine.value.set(s.r,s.g,s.b,1)}let i;return e.isSkinnedMesh?(i=new t.SkinnedMesh(e.geometry,r),i.bind(e.skeleton,e.bindMatrix),i.bindMode=e.bindMode):e.isInstancedMesh?(i=new t.InstancedMesh(e.geometry,r,e.count),i.instanceMatrix=e.instanceMatrix):i=new t.Mesh(e.geometry,r),i.layers.mask=e.layers.mask,i.castShadow=!1,i.frustumCulled=e.frustumCulled,i.name="outline",i.userData.isOutline=!0,i.renderOrder=e.renderOrder+1,e.morphTargetInfluences&&(i.morphTargetInfluences=e.morphTargetInfluences,i.morphTargetDictionary=e.morphTargetDictionary),e.add(i),i}const A=c+x+`varying vec2 vUv;varying vec3 vW;varying vec4 vC;void main(){${b} vUv=(uUvM*vec3(uv,1.)).xy;vW=wp4.xyz;vC=vec4(1.);
  #ifdef USE_COLOR_ALPHA
    vC=color;
  #elif defined(USE_COLOR)
    vC.rgb=color;
  #endif
  #ifdef USE_INSTANCING_COLOR
    vC.rgb*=instanceColor.rgb;
  #endif
  gl_Position=projectionMatrix*viewMatrix*wp4;}`,E=c+d+p+h+`uniform sampler2D uMap;uniform vec3 uCol;uniform float uOpac,uFogOn,uCut;varying vec2 vUv;varying vec3 vW;varying vec4 vC;
void main(){vec4 t=texture2D(uMap,vUv)*vC;t.rgb*=uCol;t.a*=uOpac;if(uCut>0.&&t.a<uCut)discard;vec4 f=fogAt(vW);
  #ifdef ADD
    t.rgb*=1.-f.a*uFogOn;gl_FragColor=vec4(t.rgb*t.a,t.a);
  #else
    t.rgb=mix(t.rgb,f.rgb,f.a*uFogOn);gl_FragColor=t;
  #endif
}`;function P(e={}){e.map&&!e.linear&&(e.map.colorSpace=t.SRGBColorSpace);const u=v(e.color);e.intensity&&u.multiplyScalar(e.intensity);const a=g(A,E,{uMap:{value:e.map||m},uCol:{value:u},uOpac:{value:e.opacity??1},uFogOn:{value:e.fog===!1?0:1},uCut:{value:e.alphaTest||0}},{transparent:e.transparent??!e.alphaTest,depthWrite:e.depthWrite??!1,...e},e.additive?{ADD:1}:{});return e.additive?(a.blending=t.CustomBlending,a.blendSrc=t.OneFactor,a.blendDst=t.OneFactor,a.blendSrcAlpha=t.ZeroFactor,a.blendDstAlpha=t.OneFactor):a.transparent&&(a.blending=t.CustomBlending,a.blendSrc=t.SrcAlphaFactor,a.blendDst=t.OneMinusSrcAlphaFactor,a.blendSrcAlpha=t.ZeroFactor,a.blendDstAlpha=t.OneFactor),a.map=e.map||null,a.clone=()=>P({...e}),a}function L(e,u=1e-4){const a=e.attributes.position,o=e.attributes.normal,l=new Map,n=r=>Math.round(a.getX(r)/u)+","+Math.round(a.getY(r)/u)+","+Math.round(a.getZ(r)/u),f=new Float32Array(a.count*3);for(let r=0;r<a.count;r++){const i=n(r);let s=l.get(i);s||l.set(i,s=[0,0,0]),s[0]+=o.getX(r),s[1]+=o.getY(r),s[2]+=o.getZ(r)}for(let r=0;r<a.count;r++){const i=l.get(n(r)),s=Math.hypot(...i)||1;f[r*3]=i[0]/s,f[r*3+1]=i[1]/s,f[r*3+2]=i[2]/s}return e.setAttribute("aSmoothN",new t.BufferAttribute(f,3)),e}export{C as BRUSH,h as FOG,S as LAMPS,d as NOISE,c as PARS,y as SHADOWS,p as SKY,m as WHITE,B as depthOf,v as linCol,I as outline,T as paint,L as smoothNormals,F as toon,P as unlit};
