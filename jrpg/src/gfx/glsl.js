const e=`
uniform float uTime,uFlip,uNight,uWaterY,uUnder,uSkyFlip;
uniform vec3 uSunDir,uSunCol,uSkyAmb,uGndAmb,uShade,uFill,uSkyTop,uSkyMid,uSkyHor,uSkyGlow,uWind,uFocus;
uniform vec4 uSkyP,uFogP,uFogTint;
uniform vec4 uLampP[8];uniform vec3 uLampC[8];uniform float uLamp;
`,t=`
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec3 satur(vec3 c,float s){return max(mix(vec3(lum(c)),c,s),0.);}
`,c=`
vec3 skyBase(vec3 d){
  d.y=mix(d.y,-d.y,uSkyFlip); float h=max(d.y,0.);
  float a=smoothstep(0.,uSkyP.y,h),b=smoothstep(uSkyP.y*.45,uSkyP.x,h);
  vec3 c=mix(mix(uSkyHor,uSkyMid,a),uSkyTop,b);
  float s=max(dot(d,uSunDir),0.),low=exp(-h*5.);
  c+=uSkyGlow*(pow(s,uSkyP.z)*uSkyP.w*(.35+.65*low)+pow(s,uSkyP.z*9.)*.6);
  return c;
}
`,r=`
vec3 lampAt(vec3 p,vec3 N,float wrap){vec3 s=vec3(0.);if(uLamp<=0.)return s;for(int i=0;i<8;i++){vec4 l=uLampP[i];if(l.w<=0.)continue;vec3 d=l.xyz-p;float r=length(d),f=max(1.-r/l.w,0.);f*=f;f*=1./(.9+r*.45);s+=uLampC[i]*f*max((dot(N,d/max(r,1e-3))+wrap)/(1.+wrap),0.);}s*=uLamp;return s/(1.+max(s.r,max(s.g,s.b))*.42);}
`,a=`
vec4 fogAt(vec3 wp){
  vec3 d=wp-cameraPosition;float L=length(d);vec3 v=d/max(L,1e-4);
  float hh=exp(-max(wp.y-uWaterY,0.)*uFogP.y);
  float f=1.-exp(-max(L-uFogP.z,0.)*uFogP.x*mix(.45,1.,hh));
  vec3 c=skyBase(normalize(vec3(v.x,.015+max(v.y,0.)*.6,v.z)));
  c=mix(c,uFogTint.rgb,uFogTint.a);
  return vec4(c,min(f,uFogP.w));
}
vec3 applyFog(vec3 c,vec3 wp){vec4 f=fogAt(wp);return mix(c,f.rgb,f.a);}
`,o=`
uniform highp sampler2D uShNear,uShFar;uniform mat4 uShMatN,uShMatF;uniform vec4 uShP;uniform vec2 uShSize;
float shTap(highp sampler2D m,vec3 c,float r){
  float s=0.;
  s+=step(c.z,texture2D(m,c.xy).r)*1.4;
  s+=step(c.z,texture2D(m,c.xy+vec2(.94,.34)*r).r);s+=step(c.z,texture2D(m,c.xy+vec2(-.34,.94)*r).r);
  s+=step(c.z,texture2D(m,c.xy+vec2(-.94,-.34)*r).r);s+=step(c.z,texture2D(m,c.xy+vec2(.34,-.94)*r).r);
  s+=step(c.z,texture2D(m,c.xy+vec2(.42,-.31)*r).r);s+=step(c.z,texture2D(m,c.xy+vec2(.31,.42)*r).r);
  s+=step(c.z,texture2D(m,c.xy+vec2(-.42,.31)*r).r);s+=step(c.z,texture2D(m,c.xy+vec2(-.31,-.42)*r).r);
  return s/9.4;
}
// n1,n2: brush noise in 0..1. n1 pushes the edge, n2 alternates soft and hard stretches.
float shadowAt(vec3 wp,vec3 N,float n1,float n2){
  if(uShP.x<.5)return 1.;
  vec3 T=normalize(cross(uSunDir,vec3(.13,.31,.94)));vec3 B=cross(uSunDir,T);
  float k=(n1-.5);
  vec3 p=wp+N*uShP.w;
  vec3 c=(uShMatN*vec4(p+(T*k+B*(n2-.5))*.14,1.)).xyz;vec2 e=abs(c.xy-.5);float m=max(e.x,e.y);
  float s=1.;
  if(m<.49&&c.z<1.){float soft=mix(1.2,5.5,smoothstep(.35,.75,n2));s=shTap(uShNear,vec3(c.xy,c.z-.0012),uShP.y*soft);float w=smoothstep(.42,.49,m);
    if(w>0.){vec3 f=(uShMatF*vec4(p+N*.12,1.)).xyz;s=mix(s,shTap(uShFar,vec3(f.xy,f.z-.002),uShP.z*1.6),w);}}
  else{vec3 f=(uShMatF*vec4(p+N*.12+(T*k+B*(n2-.5))*.5,1.)).xyz;vec2 g=abs(f.xy-.5);if(max(g.x,g.y)<.49&&f.z<1.)s=mix(shTap(uShFar,vec3(f.xy,f.z-.002),uShP.z*1.8),1.,smoothstep(.42,.49,max(g.x,g.y)));}
  return smoothstep(.12,.88,s);
}
`,u=`
#include <common>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
uniform float uSway;uniform mat3 uUvM;
#ifdef SMOOTHN
attribute vec3 aSmoothN;
#endif
`,i=`
  #include <beginnormal_vertex>
  #include <morphnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <morphtarget_vertex>
  #include <skinning_vertex>
  vec4 lp=vec4(transformed,1.);vec3 ln=objectNormal;
  #ifdef USE_INSTANCING
    lp=instanceMatrix*lp;mat3 im=mat3(instanceMatrix);ln=im*(ln/vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2])));
  #endif
  vec4 wp4=modelMatrix*lp;vec3 wn=transpose(inverse(mat3(modelMatrix)))*ln;
  if(uSway>0.){
    #ifdef USE_INSTANCING
      vec3 bp=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;
    #else
      vec3 bp=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;
    #endif
    float hgt=max(wp4.y-bp.y,0.);float ph=dot(bp.xz,vec2(.31,.23));
    float g=sin(uTime*1.1+ph)*.6+sin(uTime*2.7+ph*2.3+wp4.x*.6)*.25+.35;
    wp4.xyz+=uWind*g*uSway*hgt*hgt*.12;
  }
`;export{a as FOG,r as LAMPS,t as NOISE,e as PARS,o as SHADOWS,c as SKY,i as VERT_MAIN,u as VERT_PARS};
