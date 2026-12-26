import*as c from"three";import{U as y}from"./uniforms.js";import{NOISE as D}from"./glsl.js";const T="varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",n=(g,o,e={})=>{const t=new c.ShaderMaterial({vertexShader:T,fragmentShader:g,depthTest:!1,depthWrite:!1,...e});return t.uniforms=o,t},u=(g=null)=>({value:g}),x=(g=0,o=0)=>({value:new c.Vector2(g,o)}),b="uniform vec2 uNF;float linZ(float d){return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x));}",C=`uniform sampler2D tCol;uniform vec2 uPx;varying vec2 vUv;
vec3 T(vec2 o){vec3 c=min(texture2D(tCol,vUv+o*uPx).rgb,vec3(3.));return c/(1.+.35*max(c.r,max(c.g,c.b)));}
void main(){vec3 a=T(vec2(-1,-1)),b=T(vec2(0,-1)),c=T(vec2(1,-1)),d=T(vec2(-1,0)),f=T(vec2(1,0)),g=T(vec2(-1,1)),h=T(vec2(0,1)),i=T(vec2(1,1));
vec3 sx=(c+2.*f+i-a-2.*d-g)*.25,sy=(g+2.*h+i-a-2.*b-c)*.25;gl_FragColor=vec4(dot(sx,sx),dot(sy,sy),dot(sx,sy),1.);}`,F="uniform sampler2D tCol;uniform vec2 uDir;varying vec2 vUv;void main(){vec4 s=texture2D(tCol,vUv)*.204164;s+=(texture2D(tCol,vUv+uDir*1.407333)+texture2D(tCol,vUv-uDir*1.407333))*.304005;s+=(texture2D(tCol,vUv+uDir*3.294215)+texture2D(tCol,vUv-uDir*3.294215))*.093913;gl_FragColor=s;}",k=b+`
uniform sampler2D tCol,tTen;uniform highp sampler2D tDep;uniform vec2 uPx;uniform float uRad;varying vec2 vUv;
void main(){
  vec4 src=texture2D(tCol,vUv);float z=linZ(texture2D(tDep,vUv).r);
  float R=uRad*(.42+.58*smoothstep(5.,85.,z))*clamp(src.a,0.,1.);
  if(R<1.15){gl_FragColor=vec4(src.rgb,1.);return;}
  vec3 t=texture2D(tTen,vUv).xyz;float q=sqrt(max((t.y-t.x)*(t.y-t.x)+4.*t.z*t.z,0.)),l1=.5*(t.x+t.y+q),l2=.5*(t.x+t.y-q);
  vec2 e=vec2(l1-t.x,-t.z);vec2 T=dot(e,e)>1e-14?normalize(e):vec2(0.,1.);float A=l1+l2>1e-7?(l1-l2)/(l1+l2):0.;
  float a=R*clamp(1.+A,.1,2.),b=R*clamp(1./(1.+A),.1,2.);
  mat2 SR=mat2(T.x*.5/a,-T.y*.5/b,T.y*.5/a,T.x*.5/b);
  int mx=int(ceil(sqrt(a*a*T.x*T.x+b*b*T.y*T.y))),my=int(ceil(sqrt(a*a*T.y*T.y+b*b*T.x*T.x)));mx=min(mx,MAXR);my=min(my,MAXR);
  float zeta=2./R,zc=.58,sz=sin(zc),eta=(zeta+cos(zc))/(sz*sz);
  vec4 m[8];vec3 s[8];for(int k=0;k<8;k++){m[k]=vec4(0.);s[k]=vec3(0.);}
  for(int j=-(my/STEP)*STEP;j<=my;j+=STEP)for(int i=-(mx/STEP)*STEP;i<=mx;i+=STEP){
    vec2 p=SR*vec2(float(i),float(j));float r2=dot(p,p);if(r2>.25)continue;
    vec3 c=min(textureLod(tCol,vUv+vec2(float(i),float(j))*uPx,0.).rgb,vec3(3.));
    float w[8];float sum=0.,y;float xx=zeta-eta*p.x*p.x,yy=zeta-eta*p.y*p.y;
    y=max(0.,p.y+xx);w[0]=y*y;y=max(0.,-p.x+yy);w[2]=y*y;y=max(0.,-p.y+xx);w[4]=y*y;y=max(0.,p.x+yy);w[6]=y*y;
    p=.7071068*vec2(p.x-p.y,p.x+p.y);xx=zeta-eta*p.x*p.x;yy=zeta-eta*p.y*p.y;
    y=max(0.,p.y+xx);w[1]=y*y;y=max(0.,-p.x+yy);w[3]=y*y;y=max(0.,-p.y+xx);w[5]=y*y;y=max(0.,p.x+yy);w[7]=y*y;
    for(int k=0;k<8;k++)sum+=w[k];float g=exp(-3.125*r2)/max(sum,1e-5);
    for(int k=0;k<8;k++){float x=w[k]*g;m[k]+=vec4(c*x,x);s[k]+=c*c*x;}
  }
  vec4 o=vec4(0.);for(int k=0;k<8;k++){m[k].rgb/=max(m[k].w,1e-5);s[k]=abs(s[k]/max(m[k].w,1e-5)-m[k].rgb*m[k].rgb);float sg=s[k].r+s[k].g+s[k].b;float w=1./(1.+pow(900.*sg,4.));o+=vec4(m[k].rgb*w,w);}
  vec3 c=o.rgb/max(o.w,1e-24);float mxs=max(src.r,max(src.g,src.b));c=mix(c,src.rgb,smoothstep(1.6,3.2,mxs));
  gl_FragColor=vec4(c,1.);
}`,U="uniform sampler2D tCol;uniform highp sampler2D tDep;varying vec2 vUv;void main(){gl_FragColor=vec4(texture2D(tCol,vUv).rgb,1.);gl_FragDepth=texture2D(tDep,vUv).r;}",P=b+"uniform sampler2D tCol;uniform highp sampler2D tDep;uniform vec3 uDof;varying vec2 vUv;void main(){float z=linZ(texture2D(tDep,vUv).r);float c=(z-uDof.x)/max(z,.05)*uDof.y;c=clamp(sign(c)*max(abs(c)-uDof.z,0.),-1.,1.);gl_FragColor=vec4(min(texture2D(tCol,vUv).rgb,vec3(8.)),c);}",S=`uniform sampler2D tCol;uniform vec2 uPx;uniform float uMax;varying vec2 vUv;void main(){vec4 s=texture2D(tCol,vUv);vec3 c=s.rgb;float W=1.,near=0.;float a=0.;
for(int i=1;i<44;i++){float r=sqrt(float(i)/44.);a+=2.39996323;vec2 o=vec2(cos(a),sin(a))*r;vec4 t=texture2D(tCol,vUv+o*uPx*uMax);float k=t.a<0.?-t.a:min(t.a,abs(s.a)+max(0.,t.a-s.a)*0.+.02);float w=smoothstep(r-.10,r+.02,k);w*=1.+min(dot(t.rgb,vec3(.33)),3.)*.35;c+=t.rgb*w;W+=w;near=max(near,t.a<0.?smoothstep(r-.1,r+.02,-t.a)*min(1.,-t.a*2.):0.);}
gl_FragColor=vec4(c/W,max(near,smoothstep(.02,.22,abs(s.a))));}`,q=`uniform sampler2D tCol;uniform vec2 uPx;uniform float uTh,uFirst;varying vec2 vUv;
vec3 S(vec2 o){vec3 c=texture2D(tCol,vUv+o*uPx).rgb;if(uFirst>.5){c=min(c,vec3(7.));float l=max(c.r,max(c.g,c.b));c*=max(0.,l-uTh)/max(l,1e-3);c/=1.+l*.18;}return c;}
void main(){vec3 c=S(vec2(0.))*.125;c+=(S(vec2(-1,-1))+S(vec2(1,-1))+S(vec2(-1,1))+S(vec2(1,1)))*.125;c+=(S(vec2(-2,-2))+S(vec2(2,-2))+S(vec2(-2,2))+S(vec2(2,2)))*.03125;c+=(S(vec2(-2,0))+S(vec2(2,0))+S(vec2(0,-2))+S(vec2(0,2)))*.0625;gl_FragColor=vec4(c,1.);}`,A="uniform sampler2D tCol,tLow;uniform vec2 uPx;uniform float uMix;varying vec2 vUv;void main(){vec3 c=texture2D(tLow,vUv).rgb*4.;vec2 p=uPx;c+=(texture2D(tLow,vUv+vec2(p.x,0.)).rgb+texture2D(tLow,vUv-vec2(p.x,0.)).rgb+texture2D(tLow,vUv+vec2(0.,p.y)).rgb+texture2D(tLow,vUv-vec2(0.,p.y)).rgb)*2.;c+=texture2D(tLow,vUv+p).rgb+texture2D(tLow,vUv-p).rgb+texture2D(tLow,vUv+vec2(p.x,-p.y)).rgb+texture2D(tLow,vUv-vec2(p.x,-p.y)).rgb;gl_FragColor=vec4(texture2D(tCol,vUv).rgb+c/16.*uMix,1.);}",z=`uniform sampler2D tCol;uniform highp sampler2D tDep;uniform vec3 uSunS;uniform float uPass;uniform vec2 uAsp;varying vec2 vUv;
void main(){vec2 d=uSunS.xy-vUv;float L=length(d*uAsp);vec3 s=vec3(0.);float W=0.;float st=uPass<.5?.052:.0075;for(int i=0;i<12;i++){float f=float(i);vec2 u=vUv+d*f*st;float w=1.-f/14.;vec3 c=texture2D(tCol,u).rgb;if(uPass<.5){float z=texture2D(tDep,u).r;float r=length((uSunS.xy-u)*uAsp);c=min(c,vec3(3.))*step(.9999,z)*exp(-r*r*7.)*smoothstep(.35,1.4,max(c.r,c.g));}s+=c*w;W+=w;}gl_FragColor=vec4(s/W*(uPass<.5?1.:1.),1.);}`,w="uniform float uF;float lineY(float x){float k=smoothstep(0.,1.,uF);return mix(-.22,1.22,k)+sin(x*5.1+uTime*2.3)*.022+sin(x*13.-uTime*3.7)*.009+(vn(vec2(x*7.,uTime*1.4))-.5)*.05;}",L=D+"uniform float uTime;uniform sampler2D tA,tB,uBrush;uniform float uAsp;varying vec2 vUv;"+w+`
vec3 disp(sampler2D t,vec2 u,vec2 d,float k){u=clamp(u,.001,.999);return vec3(texture2D(t,clamp(u+d*k,.001,.999)).r,texture2D(t,u).g,texture2D(t,clamp(u-d*k,.001,.999)).b);}
float bub(vec2 p,float n,float sp,out vec2 q){p*=n;p.y-=uTime*sp;vec2 i=floor(p),r=h22(i+n);float R=.10+.26*r.x*r.x;q=(fract(p)-.5-(r-.5)*(1.-2.*R))/R;float on=step(.60,h21(i+3.1));return on*(1.-smoothstep(.92,1.,length(q)));}
void main(){
  vec2 u=vUv;float ly=lineY(u.x*uAsp),d=u.y-ly,k=4.*uF*(1.-uF);
  vec2 n=vec2(vn(u*vec2(uAsp,1.)*5.+vec2(0.,uTime*1.3))-.5,vn(u*vec2(uAsp,1.)*5.+vec2(7.,-uTime*1.1))-.5)+.5*vec2(vn(u*vec2(uAsp,1.)*13.-uTime)-.5,vn(u*vec2(uAsp,1.)*13.+uTime+9.)-.5);
  vec3 c;
  if(d>0.){ // still above: a film of water drags on the glass just over the line
    float film=exp(-d*9.)*k;vec2 o=n*(.012*k+.055*film);o.y-=film*.05;c=disp(tA,u+o,normalize(u-.5+1e-3),.0008*k+.002*film);c*=1.-.12*film;}
  else{
    float w=exp(d*7.)*k;vec2 o=n*(.018*k+.04*w);vec2 m=vec2(u.x,1.-u.y);c=disp(tB,m+o,normalize(u-.5+1e-3),.0013*k+.002*w);
    float b=0.;vec2 q;for(int i=0;i<3;i++){float s=float(i);float a=bub(u*vec2(uAsp,1.)+vec2(s*.37+n.x*.05,s*.11),7.+s*8.,.9+s*.55,q);float ring=smoothstep(.55,.95,length(q)),hi=smoothstep(.35,.0,length(q-vec2(-.35,.4)));b+=a*(ring*.55+hi*.9)*(1.-s*.22);}
    float veil=(.35+.65*smoothstep(-.6,-.05,d));c+=vec3(.55,.95,.92)*b*k*veil*.85;c+=vec3(.10,.42,.42)*w*.6;}
  // meniscus: a thick bright lip, darker just under it
  float lip=smoothstep(.016,.0,abs(d+.004));c=mix(c,c*.45+vec3(.75,1.05,1.02)*(.55+.45*texture2D(uBrush,vec2(u.x*1.5,d*5.+uTime*.1)).g),lip*min(1.,k*3.));c*=1.-.35*smoothstep(.05,.0,abs(d+.035))*step(d,0.)*k;
  gl_FragColor=vec4(c,1.);
}`,R=D+`
uniform float uTime;uniform sampler2D tCol,tBloom,tGod,tDof,uBrush;uniform vec2 uPx,uPunchC;uniform vec4 uG[2],uH[2];uniform vec3 uLo[2],uHi[2],uFade3;uniform vec4 uFlash;uniform float uMir,uAsp,uPunch,uFade,uDofOn,uGodK,uWob;varying vec2 vUv;`+w+`
vec3 look(vec3 c,int i){
  vec4 g=uG[i],h=uH[i];c*=g.x;                       // exposure
  float m=max(c.r,max(c.g,c.b));float t=m<.72?m:.72+.28*(1.-exp(-(m-.72)/.42));c*=t/max(m,1e-4);c=mix(c,vec3(t),smoothstep(1.3,5.,m)*.7);
  float l=lum(c);vec3 lo=uLo[i]/max(lum(uLo[i]),.05),hi=uHi[i]/max(lum(uHi[i]),.05);
  c*=mix(vec3(1.),lo,h.x*(1.-smoothstep(.0,.30,l)));c*=mix(vec3(1.),hi,h.x*smoothstep(.25,.9,l));
  c=satur(c,g.z);
  c=pow(max(c,0.),vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),(g.y-1.)*2.5);          // contrast as an s-curve in display space
  return clamp(c,0.,1.);
}
void main(){
  vec2 u=vUv,s=u;float k=0.;
  if(uWob>0.){s+=vec2(sin(u.y*17.+uTime*1.1)+sin(u.y*41.-uTime*1.7)*.4,cos(u.x*13.+uTime*.9))*.0011*uWob;}
  if(uMir>.5)s.y=1.-s.y;
  vec3 c;
  if(uPunch>.001){vec2 pc=uPunchC;if(uMir>.5)pc.y=1.-pc.y;vec2 d=s-pc;float r=length(d*vec2(uAsp,1.));float a=uPunch*smoothstep(.08,.75,r);c=vec3(0.);for(int i=0;i<10;i++){float f=float(i)/9.;vec2 q=pc+d*(1.-a*.16*f);c+=vec3(texture2D(tCol,q+d*a*.010).r,texture2D(tCol,q).g,texture2D(tCol,q-d*a*.010).b);}c/=10.;}
  else c=texture2D(tCol,s).rgb;
  if(uDofOn>.5){vec4 b=texture2D(tDof,s);c=mix(c,b.rgb,b.a);}
  c+=texture2D(tBloom,s).rgb*uH[0].y;if(uGodK>0.)c+=texture2D(tGod,s).rgb*uGodK;
  vec3 o;
  if(uF>0.&&uF<1.){float m=smoothstep(.004,-.004,u.y-lineY(u.x*uAsp));o=mix(look(c,0),look(c,1),m);}else o=look(c,uMir>.5?1:0);
  int gi=uMir>.5?1:0;vec2 q=(u-.5)*vec2(1.,.92);float vg=smoothstep(.38,.98,length(q)*1.32);o*=mix(vec3(1.),vec3(.62,.64,.74),vg*uH[gi].z*1.6);
  // paper tooth and gouache grain, stronger in the mid tones
  vec2 pp=gl_FragCoord.xy/512.;float pa=texture2D(uBrush,pp).a-.5,pb=texture2D(uBrush,pp*.31).g-.5;float md=1.-abs(lum(o)-.5)*1.3;o*=1.+(pa*.085+pb*.030)*uH[gi].w*2.*md;
  o=mix(o,uFlash.rgb,uFlash.a);o=mix(o,uFade3,uFade);
  o+=(h21(gl_FragCoord.xy+fract(uTime)*61.)-.5)/255.;
  gl_FragColor=vec4(o,1.);
}`;class G{constructor(o,e){this.r=o,this.fsq=e;const t=this.nf=x(.1,2e3);this.mTen=n(C,{tCol:u(),uPx:x()}),this.mBlur=n(F,{tCol:u(),uDir:x()}),this.mKuwa=n(k,{tCol:u(),tTen:u(),tDep:u(),uPx:x(),uRad:u(6),uNF:t},{defines:{MAXR:14,STEP:1}}),this.mCopy=n(U,{tCol:u(),tDep:u()},{depthTest:!0,depthWrite:!0,depthFunc:c.AlwaysDepth}),this.mCoc=n(P,{tCol:u(),tDep:u(),uDof:{value:new c.Vector3},uNF:t}),this.mGather=n(S,{tCol:u(),uPx:x(),uMax:u(10)}),this.mDown=n(q,{tCol:u(),uPx:x(),uTh:u(1),uFirst:u(0)}),this.mUp=n(A,{tCol:u(),tLow:u(),uPx:x(),uMix:u(1)}),this.mGod=n(z,{tCol:u(),tDep:u(),uSunS:{value:new c.Vector3},uPass:u(0),uAsp:x(1,1)}),this.uF=u(0),this.asp=u(1),this.mMerge=n(L,{tA:u(),tB:u(),uBrush:y.uBrush,uTime:y.uTime,uF:this.uF,uAsp:this.asp});const r=s=>({value:[s(),s()]});this.mFinal=n(R,{tCol:u(),tBloom:u(),tGod:u(),tDof:u(),uBrush:y.uBrush,uTime:y.uTime,uPx:x(),uPunchC:x(.5,.5),uG:r(()=>new c.Vector4(1,1,1,0)),uH:r(()=>new c.Vector4(.1,.3,.2,.5)),uLo:r(()=>new c.Vector3(1,1,1)),uHi:r(()=>new c.Vector3(1,1,1)),uFade3:{value:new c.Vector3(.018,.045,.06)},uFlash:{value:new c.Vector4(1,1,1,0)},uMir:u(0),uAsp:this.asp,uPunch:u(0),uFade:u(0),uDofOn:u(0),uGodK:u(0),uWob:u(0),uF:this.uF}),this.t={}}rt(o,e,t,r={}){e=Math.max(1,e|0),t=Math.max(1,t|0);const s=this.t[o];if(s&&s.width===e&&s.height===t)return s;s?.dispose(),s?.depthTexture?.dispose();const{depth:v,samples:a=0,type:m=c.HalfFloatType,format:p=c.RGBAFormat,wrap:i}=r,f=new c.WebGLRenderTarget(e,t,{type:m,format:p,samples:a,depthBuffer:!!v,minFilter:c.LinearFilter,magFilter:c.LinearFilter});if(v){const l=f.depthTexture=new c.DepthTexture(e,t,c.FloatType);l.minFilter=l.magFilter=c.NearestFilter}return this.t[o]=f}drop(...o){for(const e of o){const t=this.t[e];t&&(t.depthTexture?.dispose(),t.dispose(),delete this.t[e])}}setSize(o,e,t){this.w=o,this.h=e,this.q=t;for(const s of Object.keys(this.t))this.drop(s);this.asp.value=o/e;const r=t.kuwaStep||1;this.mKuwa.defines.STEP!==r&&(this.mKuwa.defines.STEP=r,this.mKuwa.needsUpdate=!0)}scene(o){return this.rt(o,this.w,this.h,{depth:!0,samples:this.q.msaa})}paintInto(o,e){const{w:t,h:r}=this,s=t>>1,v=r>>1,a=this.rt("ten",s,v),m=this.rt("ten2",s,v),p=this.rt("kuwa",t,r);let i=this.mTen.uniforms;i.tCol.value=o.texture,i.uPx.value.set(1.5/t,1.5/r),this.fsq(this.mTen,a),i=this.mBlur.uniforms,i.tCol.value=a.texture,i.uDir.value.set(1.2/s,0),this.fsq(this.mBlur,m),i.tCol.value=m.texture,i.uDir.value.set(0,1.2/v),this.fsq(this.mBlur,a),i=this.mKuwa.uniforms,i.tCol.value=o.texture,i.tTen.value=a.texture,i.tDep.value=o.depthTexture,i.uPx.value.set(1/t,1/r),i.uRad.value=this.q.kuwa*r/1080,this.fsq(this.mKuwa,p),i=this.mCopy.uniforms,i.tCol.value=p.texture,i.tDep.value=o.depthTexture,this.r.setRenderTarget(e),this.r.clear(!0,!0,!1),this.fsq(this.mCopy,e,!0)}merge(o,e){const t=this.rt("merge",this.w,this.h),r=this.mMerge.uniforms;return r.tA.value=o.texture,r.tB.value=e.texture,this.fsq(this.mMerge,t),t}bloom(o,e){const t=this.q.bloom,r=this.q.bloomDiv;let s=this.w/r|0,v=this.h/r|0,a=o,m=this.w,p=this.h;const i=[];for(let l=0;l<t;l++){const d=this.rt("bd"+l,s,v),h=this.mDown.uniforms;if(h.tCol.value=a,h.uPx.value.set(1/m*(l?1:r/2),1/p*(l?1:r/2)),h.uTh.value=e,h.uFirst.value=l?0:1,this.fsq(this.mDown,d),i.push(d),a=d.texture,m=s,p=v,s>>=1,v>>=1,v<4)break}let f=i[i.length-1];for(let l=i.length-2;l>=0;l--){const d=this.rt("bu"+l,i[l].width,i[l].height),h=this.mUp.uniforms;h.tCol.value=i[l].texture,h.tLow.value=f.texture,h.uPx.value.set(1/f.width,1/f.height),h.uMix.value=.95,this.fsq(this.mUp,d),f=d}return f.texture}god(o,e){const t=this.w>>2,r=this.h>>2,s=this.rt("ga",t,r),v=this.rt("gb",t,r),a=this.mGod.uniforms;return a.uSunS.value.copy(e),a.uAsp.value.set(this.w/this.h,1),a.tDep.value=o.depthTexture,a.tCol.value=o.texture,a.uPass.value=0,this.fsq(this.mGod,s),a.tCol.value=s.texture,a.uPass.value=1,this.fsq(this.mGod,v),v.texture}dof(o,e,t){const r=this.w>>1,s=this.h>>1,v=this.rt("coc",r,s),a=this.rt("dof",r,s);let m=this.mCoc.uniforms;return m.tCol.value=o.texture,m.tDep.value=o.depthTexture,m.uDof.value.set(e,t*1.35,.1),this.fsq(this.mCoc,v),m=this.mGather.uniforms,m.tCol.value=v.texture,m.uPx.value.set(1/r,1/s),m.uMax.value=12.5*s/540,this.fsq(this.mGather,a),a.texture}grade(o,e){const t=this.mFinal.uniforms;t.uG.value[o].set(e.exp,e.con,e.sat,e.warm),t.uH.value[o].set(e.split,e.bloom,e.vig,e.grain),t.uLo.value[o].set(...e.lo),t.uHi.value[o].set(...e.hi)}}export{G as Post};
