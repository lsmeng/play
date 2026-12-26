import*as r from"three";import{U as V}from"./uniforms.js";import{LAYER as W}from"./layers.js";import{PARS as M,NOISE as k,SKY as F,FOG as A,SHADOWS as B,LAMPS as q}from"./glsl.js";import{rng as N}from"../core/g.js";const u={uRefl:{value:null},uReflMat:{value:new r.Matrix4},uRip:{value:null},uRipP:{value:new r.Vector4(0,0,36,1/512)},uWave:{value:null},uCrustT:{value:null},uDeepC:{value:new r.Vector3},uShalC:{value:new r.Vector3},uCrustC:{value:new r.Vector3(1,1,1)},uReflC:{value:new r.Vector3(1,1,1)},uEdgeC:{value:new r.Vector3},uWP:{value:new r.Vector4(.26,1.7,.4,.5)},uWQ:{value:new r.Vector4(.35,1,1,0)},uBounds:{value:new r.Vector4(0,0,130,130)},uBR:{value:60},uTaps:{value:1},uCrustOn:{value:1},uReflOn:{value:1},uWin:{value:new r.Vector4(0,0,1,0)},uPool:{value:Array.from({length:14},()=>new r.Vector4(0,0,1,0))},uPoolN:{value:0}},K=u,_=M+"uniform mat4 uReflMat;varying vec3 vW;varying vec4 vR;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vR=uReflMat*w;gl_Position=projectionMatrix*viewMatrix*w;}",L=M+k+F+A+B+q+`
uniform sampler2D uRefl,uRip,uWave,uCrustT,uBrush;uniform vec4 uRipP,uWP,uWQ,uBounds,uWin;uniform vec3 uDeepC,uShalC,uCrustC,uReflC,uEdgeC;uniform float uBR,uCrustOn,uReflOn;uniform vec4 uPool[14];uniform int uPoolN;varying vec3 vW;varying vec4 vR;
float box(vec2 p){vec2 q=abs(p-uBounds.xy)-uBounds.zw+uBR;return length(max(q,0.))+min(max(q.x,q.y),0.)-uBR;}
// painted crust without visible tiling: two copies at different scale and turn, mixed by large noise
// rgb = paint, a = height of the salt ridges; the higher ridge wins where the two copies meet, so nothing ghosts
vec4 crustAt(vec2 p){vec2 q=mat2(.829,.559,-.559,.829)*p;vec4 a=texture2D(uCrustT,p*.142),b=texture2D(uCrustT,q*.107+.37);return mix(a,b,smoothstep(.45,.55,texture2D(uBrush,p*.013).b+(b.a-a.a)*.12));}
void main(){
  vec3 V=cameraPosition-vW;float D=length(V);V/=D;vec2 P=vW.xz;
  // ---- slopes: wind patches + ripple field
  float gust=smoothstep(.42,.78,texture2D(uBrush,P*.0065+uTime*vec2(.0016,.0009)).b*.65+texture2D(uBrush,P*.021-uTime*vec2(.002,.001)).b*.35);
  vec2 Pw=mat2(.914,.407,-.407,.914)*P,Pv=mat2(.588,-.809,.809,.588)*P,bw=(texture2D(uBrush,P*.11).rg-.5)*.16;vec2 s=texture2D(uWave,Pw*.17+bw+uTime*vec2(.031,.017)).rg+texture2D(uWave,Pv*.31-bw-uTime*vec2(.022,.041)).rg*.8-.9;
  vec2 s2=texture2D(uWave,P*.043+uTime*vec2(.008,.005)).rg-.5;
  float near=1./(1.+D*.045);
  vec2 sl=s*(.016+.075*gust)*uWP.w*near+s2*.010*uWP.w;
  vec2 rc=(P-uRipP.xy)/uRipP.z+.5;float rin=smoothstep(.5,.42,max(abs(rc.x-.5),abs(rc.y-.5)));vec2 rg=vec2(0.);float rh=0.;
  if(rin>0.){float t=uRipP.w;rh=texture2D(uRip,rc).r;rg=vec2(texture2D(uRip,rc+vec2(t,0.)).r-texture2D(uRip,rc-vec2(t,0.)).r,texture2D(uRip,rc+vec2(0.,t)).r-texture2D(uRip,rc-vec2(0.,t)).r)*rin;rg=rg/(1.+length(rg)*2.2);sl-=rg*1.15;}
  float bn=texture2D(uBrush,P*.031).r-.5,bn2=texture2D(uBrush,P*.0043+.2).b;
  float wn=uWin.w>0.?uWin.w*smoothstep(uWin.z,uWin.z*.45,length(P-uWin.xy)+bn*6.):0.;sl*=1.-.78*wn;   // a patch of water so clear and still that only the reflection is left
  vec3 N=normalize(vec3(-sl.x,1.,-sl.y));
  // ---- mirror
  vec2 ruv=vR.xy/vR.w;vec2 rt=normalize(vec2(V.z,-V.x)),fw=-normalize(V.xz);
  vec2 off=vec2(dot(sl,rt),dot(sl,fw))*vec2(.55*mix(.10,1.,smoothstep(.06,.75,V.y)),1.25);off*=min(1.,8./max(D,.1)+.35);
  float dk=smoothstep(4.,120.,D);float str=uWP.z*(.006+.030*dk)*(.45+.9*gust+.25*uWP.w);
  vec3 rf=vec3(0.);
  #ifdef TAPS
    float w=0.;float jit=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
    for(int i=-4;i<9;i++){float f=(float(i)+jit)*.5;float k=exp(-f*f*.10);vec3 q=texture2D(uRefl,ruv+off+vec2(0.,f*str*.42)).rgb;k*=1.+min(lum(q),4.)*uWQ.w;rf+=q*k;w+=k;}rf/=w;
  #else
    rf=texture2D(uRefl,ruv+off).rgb;
  #endif
  if(uReflOn<.5)rf=skyBase(normalize(vec3(-V.x,abs(V.y)+.02,-V.z)+vec3(sl.x,0.,sl.y)));
  rf*=uReflC;
  // ---- what lies under the few centimetres of water
  float sd=box(P);float deep=smoothstep(-9.,15.,sd+bn*13.);
  // holes in the lake bed: the salt stops, the water goes dark, the sky in it goes darker (w 0..1 how plain it is to see, above 1 = just sounded, a bright lip)
  float pl=0.,lip=0.;for(int i=0;i<14;i++){if(i>=uPoolN)break;vec4 q=uPool[i];float e=length(P-q.xy)-q.z+bn*1.7;float k=1.-smoothstep(-1.5,.35,e);pl=max(pl,k*min(q.w,1.));lip=max(lip,max(0.,q.w-1.)*smoothstep(.34,.0,abs(e+.05)));}
  deep=max(deep,pl);
  float cosT=max(V.y,.02);vec2 rp=P-V.xz/cosT*min(.075,.5*cosT)+sl*.35;
  vec4 bb=texture2D(uBrush,P*.33);
  float sh=shadowAt(vec3(rp.x,uWaterY,rp.y),vec3(0.,1.,0.),bb.r,bb.b);if(uSunDir.y>0.)sh=mix(1.,sh,.30+.70*smoothstep(.10,.55,uSunDir.y));   // near sunset the light comes from the whole sky, so shadows on the water stay pale
  vec4 cr=vec4(0.);float rel=0.;vec3 under=uShalC;float cf=uCrustOn*(1.-smoothstep(26.,95.,D));
  if(cf>0.){cr=crustAt(rp);rel=clamp((cr.a-crustAt(rp+uSunDir.xz/max(length(uSunDir.xz),.15)*.035).a)*1.6,-1.,1.);   // relief of the ridges, lit from where the sun is
    vec3 a=cr.rgb*uCrustC*(1.+rel*.34);float cau=0.;
    #ifdef TAPS
      vec2 cp=rp*1.5+sl*3.;float c1=abs(texture2D(uWave,cp*.17+uTime*.017).b-.5),c2=abs(texture2D(uWave,cp*.13-uTime*.021+.4).b-.5);cau=pow(1.-smoothstep(0.,.11,c1+c2*.55),2.)*(1.-smoothstep(5.,16.,D));
    #endif
    vec3 lit=a*mix(uSkyAmb*mix(uShade,vec3(1.),.45),uSunCol*.62+uSkyAmb*.42,sh)+uSunCol*cau*.16*sh;
    under=mix(uShalC*mix(vec3(.74),vec3(1.),sh),lit*mix(uShalC,vec3(1.),.60),cf*.92);}
  under*=mix(vec3(1.),uDeepC*1.9,smoothstep(.55,.85,bn2)*.35+.10);
  under=mix(under,uEdgeC*(.55+.45*bn2),deep);
  // ---- view-dependent mix, biased towards a mirror
  float F=uWP.x+(1.-uWP.x)*pow(1.-clamp(dot(N,V),0.,1.),uWP.y);F=mix(F,min(1.,F*1.12+.06),deep);
  F=mix(F,max(F,.93),wn);
  under+=uShalC*lampAt(vW+vec3(0.,.02,0.),vec3(0.,1.,0.),.6)*.55;
  rf*=1.-.46*pl;vec3 c=mix(under,rf,F);c+=(uSunCol*.5+uSkyMid*.7)*lip;
  // salt that stands above the water: broken ridges, more towards the shallows
  float dry=0.;if(uWQ.x>0.&&cf>0.){float zone=smoothstep(.50,.72,bn2+bn*.18+uWQ.x*.28-.05)*(1.-deep);float hz=cr.a*(.55+.60*zone)+(bb.r-.5)*.10;dry=smoothstep(.34,.48,hz)*zone*smoothstep(34.,14.,D)*(1.-wn);
    vec3 dl=mix(cr.rgb,vec3(.98,.965,.95),.35)*uCrustC*(1.+rel*.42);vec3 dc=mix(dl*uSkyAmb*mix(uShade,vec3(1.),.4)*.95,dl*(uSunCol*.60+uSkyAmb*.34),sh*smoothstep(.0,.25,uSunDir.y+.10));c=mix(c,dc,dry*mix(.74,.30,smoothstep(7.,26.,D)));
    float wet=smoothstep(.10,.26,hz)*zone*(1.-dry)*(1.-wn)*smoothstep(30.,12.,D);c=mix(c,c*vec3(.80,.88,.90),wet*.35);}
  // painted highlights on ripple crests, and sun glints
  float cre=smoothstep(.10,.34,length(rg));c+=(uSunCol*.20+uSkyMid*.24)*cre*smoothstep(-.1,.3,dot(normalize(rg+1e-5),normalize(uSunDir.xz+1e-5)))*(1.-dry);c*=1.-cre*.10;
  vec3 H=reflect(-V,normalize(vec3(-sl.x*2.4,1.,-sl.y*2.4)));float gl=smoothstep(.9965,.9995,dot(H,uSunDir)+(bb.g-.5)*.004);c+=uSunCol*gl*(1.-dry)*(.55+.5*gust)*smoothstep(.50,.66,bb.r)*step(.0,uSunDir.y);
  // distance: water and sky dissolve, a thin cool line keeps the horizon readable
  vec4 fg=fogAt(vW);c=mix(c,fg.rgb,fg.a*.86);float hl=smoothstep(180.,900.,D);c=mix(c,c*mix(vec3(1.),uDeepC*1.6+.25,.30),hl*uWQ.y);
  if(uUnder>.5){ // seen from below: bright cells of surface light, no mirror
    vec2 up=P*.55+sl*4.;float c1=abs(texture2D(uWave,up*.19+uTime*.019).b-.5),c2=abs(texture2D(uWave,up*.11-uTime*.023+.4).b-.5);float net=pow(1.-smoothstep(0.,.16,c1*.8+c2*.8),2.);
    float gl2=exp(-length(P-uFocus.xz)*.045);vec3 u=mix(uDeepC*.8,uShalC*.55,gl2*(.45+.55*bb.b));u+=uShalC*net*(.25+1.1*gl2);u+=vec3(.8,1.,.95)*smoothstep(.10,.30,length(rg))*.8;c=mix(u,skyBase(-V*vec3(1.,-1.,1.)),smoothstep(30.,170.,D));sh=0.;}
  gl_FragColor=vec4(c,mix(.18,.85,smoothstep(25.,140.,D)));
}`,U=`uniform sampler2D uPrev;uniform vec2 uShift;uniform vec3 uDrop[16];uniform int uN;uniform float uT,uWorld;varying vec2 vUv;
void main(){vec2 u=vUv+uShift;vec2 c=texture2D(uPrev,u).rg;float o=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);
  float n=texture2D(uPrev,u+vec2(uT,0.)).r+texture2D(uPrev,u-vec2(uT,0.)).r+texture2D(uPrev,u+vec2(0.,uT)).r+texture2D(uPrev,u-vec2(0.,uT)).r;
  float dg=texture2D(uPrev,u+uT).r+texture2D(uPrev,u-uT).r+texture2D(uPrev,u+vec2(uT,-uT)).r+texture2D(uPrev,u-vec2(uT,-uT)).r;
  float lap=(n*.2+dg*.05)-c.r;float h=c.r+(c.r-c.g)*.984+lap*.34;h*=.9915;
  for(int i=0;i<16;i++){if(i>=uN)break;vec2 d=(vUv-uDrop[i].xy)*uWorld;float r=.10+.10*min(abs(uDrop[i].z),2.);h-=uDrop[i].z*.30*exp(-dot(d,d)/(r*r));}
  float e=max(abs(vUv.x-.5),abs(vUv.y-.5));h*=smoothstep(.5,.46,e);h=clamp(h,-1.5,1.5);gl_FragColor=vec4(vec2(h,c.r)*o,0.,1.);}`;function E(i=256){const e=N(77),s=[];for(let a=0;a<30;a++){const v=e()*6.283,m=2+Math.pow(e(),1.6)*17,w=Math.round(Math.cos(v)*m),g=Math.round(Math.sin(v)*m),y=Math.hypot(w,g)||1;s.push([w,g,e()*6.283,1/Math.pow(y,.75)])}const o=[];for(let a=0;a<16;a++){const v=e()*6.283,m=2+e()*6;o.push([Math.round(Math.cos(v)*m),Math.round(Math.sin(v)*m),e()*6.283])}const t=new Uint8Array(i*i*4),l=new Float32Array(i*i),n=new Float32Array(i*i),c=new Float32Array(i*i);let x=0,f=0;for(let a=0;a<i;a++)for(let v=0;v<i;v++){const m=v/i*6.28318,w=a/i*6.28318;let g=0,y=0,D=0;for(const p of s){const R=Math.cos(m*p[0]+w*p[1]+p[2])*p[3],T=Math.hypot(p[0],p[1])||1;g+=R*p[0]/T,y+=R*p[1]/T}for(const p of o)D+=Math.sin(m*p[0]+w*p[1]+p[2]+Math.sin(m+w*2)*.8);const C=a*i+v;l[C]=g,n[C]=y,c[C]=D,x=Math.max(x,Math.abs(g),Math.abs(y)),f=Math.max(f,Math.abs(D))}for(let a=0;a<i*i;a++)t[a*4]=127.5+l[a]/x*127,t[a*4+1]=127.5+n[a]/x*127,t[a*4+2]=127.5+c[a]/f*127,t[a*4+3]=255;const h=new r.DataTexture(t,i,i);return h.wrapS=h.wrapT=r.RepeatWrapping,h.minFilter=r.LinearMipmapLinearFilter,h.magFilter=r.LinearFilter,h.generateMipmaps=!0,h.anisotropy=4,h.needsUpdate=!0,h}function O(){const i=document.createElement("canvas");i.width=i.height=256;const e=i.getContext("2d");e.fillStyle="#7fa39d",e.fillRect(0,0,256,256);const s=new r.CanvasTexture(i);return s.colorSpace=r.SRGBColorSpace,s.wrapS=s.wrapT=r.RepeatWrapping,s}class J{constructor(e,s,o){this.r=e,this.fsq=o,u.uWave.value=E(),u.uCrustT.value=O(),this.mat=new r.ShaderMaterial({vertexShader:_,fragmentShader:L,defines:{TAPS:1}}),this.mat.uniforms={...V,...u};const t=new r.PlaneGeometry(1,1);t.rotateX(-Math.PI/2),this.mesh=new r.Mesh(t,this.mat),this.mesh.scale.set(4e3,1,4e3),this.mesh.frustumCulled=!1,this.mesh.renderOrder=-10,this.mesh.name="water",this.mesh.raycast=()=>{},this.cam=new r.PerspectiveCamera,this.cam.layers.mask=0;for(const l of[W.ALL,W.TWIN,W.FX])this.cam.layers.enable(l);this.drops=[],this.world=36,this.cx=0,this.cz=0,this.acc=0,this.last=new r.Vector2(1e9,0),this.setSize(512),this.sim=new r.ShaderMaterial({vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:U,depthTest:!1,depthWrite:!1,uniforms:{uPrev:{value:null},uShift:{value:new r.Vector2},uDrop:{value:Array.from({length:16},()=>new r.Vector3)},uN:{value:0},uT:{value:1/512},uWorld:{value:this.world}}}),this.ready=new Promise(l=>new r.TextureLoader().load(s+"crust.webp",n=>{n.colorSpace=r.SRGBColorSpace,n.wrapS=n.wrapT=r.RepeatWrapping,n.anisotropy=8,u.uCrustT.value=n,l()},void 0,l))}setSize(e){if(this.n===e)return;this.n=e,this.a?.dispose(),this.b?.dispose();const s={type:r.HalfFloatType,format:r.RGFormat,depthBuffer:!1,minFilter:r.LinearFilter,magFilter:r.LinearFilter,wrapS:r.ClampToEdgeWrapping,wrapT:r.ClampToEdgeWrapping};this.a=new r.WebGLRenderTarget(e,e,s),this.b=new r.WebGLRenderTarget(e,e,s),u.uRipP.value.w=1/e,this.sim&&(this.sim.uniforms.uT.value=1/e),this.fresh=!0}setRefl(e,s,o){this.rt?.width===e&&this.rt?.height===s||(this.rt?.dispose(),this.rt=new r.WebGLRenderTarget(e,s,{type:r.HalfFloatType,samples:this.samples||0}),u.uRefl.value=this.rt.texture,!!this.mat.defines.TAPS!=!!o&&(o?this.mat.defines.TAPS=1:delete this.mat.defines.TAPS,this.mat.needsUpdate=!0))}ripple(e,s,o=1){this.drops.length<64&&this.drops.push([e,s,o])}step(e,s){this.acc=Math.min(this.acc+e,.05);const o=this.world/this.n;for(;this.acc>=1/60;){this.acc-=1/60;const t=Math.round(s.x/o)*o,l=Math.round(s.z/o)*o,n=this.sim.uniforms;n.uShift.value.set((t-this.cx)/this.world,(l-this.cz)/this.world),this.cx=t,this.cz=l;const c=this.drops.splice(0,16);let x=0;for(const f of c){const h=(f[0]-t)/this.world+.5,a=(f[1]-l)/this.world+.5;h>0&&h<1&&a>0&&a<1&&n.uDrop.value[x++].set(h,a,f[2])}if(n.uN.value=x,this.fresh){for(const f of[this.a,this.b])this.r.setRenderTarget(f),this.r.setClearColor(0,0),this.r.clear();this.fresh=!1}n.uPrev.value=this.a.texture,this.fsq(this.sim,this.b),[this.a,this.b]=[this.b,this.a]}u.uRip.value=this.a.texture,u.uRipP.value.x=this.cx,u.uRipP.value.y=this.cz}apply(e){const s=(o,t)=>o.value.set(t[0],t[1],t[2]);s(u.uDeepC,e.wDeep),s(u.uShalC,e.wShal),s(u.uCrustC,e.wCrust),s(u.uReflC,e.wRefl),s(u.uEdgeC,e.deepCol),u.uWP.value.set(e.fres[0],e.fres[1],e.stretch,e.gust*2),u.uWQ.value.set(e.dry,1,1,e.night*.9)}place(e,s){this.mesh.position.set(Math.round(s.position.x),e.y,Math.round(s.position.z));const o=e.bounds;o?o.r!=null?(u.uBounds.value.set(o.x||0,o.z||0,o.r,o.r),u.uBR.value=o.r):(u.uBounds.value.set((o.x0+o.x1)/2,(o.z0+o.z1)/2,(o.x1-o.x0)/2,(o.z1-o.z0)/2),u.uBR.value=o.round??40):(u.uBounds.value.set(0,0,1e5,1e5),u.uBR.value=0);{const t=e.pools||[];u.uPoolN.value=Math.min(14,t.length);for(let l=0;l<u.uPoolN.value;l++)u.uPool.value[l].set(t[l].x,t[l].z,t[l].r,t[l].a)}{const t=e.window;u.uWin.value.set(t?.x||0,t?.z||0,t?.r||1,t?t.a??1:0)}u.uCrustOn.value=e.crust===!1?0:1,e.dry!=null&&(u.uWQ.value.x*=e.dry)}mirror(e,s,o){const t=this.cam,l=j.set(0,1,0);s.updateMatrixWorld(),S.extractRotation(s.matrixWorld),t.position.set(s.position.x,2*o-s.position.y,s.position.z);const n=Q.set(0,0,-1).applyMatrix4(S);n.y=-n.y,t.up.set(0,1,0).applyMatrix4(S),t.up.y=-t.up.y,t.up.negate(),z.copy(t.position).add(n),t.up.set(0,1,0).applyMatrix4(S).reflect(l),t.lookAt(z),t.near=s.near,t.far=s.far,t.updateMatrixWorld(),t.projectionMatrix.copy(s.projectionMatrix),u.uReflMat.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(t.projectionMatrix).multiply(t.matrixWorldInverse),b.setFromNormalAndCoplanarPoint(l,G.set(0,o-.004,0)).applyMatrix4(t.matrixWorldInverse),d.set(b.normal.x,b.normal.y,b.normal.z,b.constant);const c=t.projectionMatrix.elements;P.x=(Math.sign(d.x)+c[8])/c[0],P.y=(Math.sign(d.y)+c[9])/c[5],P.z=-1,P.w=(1+c[10])/c[14],d.multiplyScalar(2/d.dot(P)),c[2]=d.x,c[6]=d.y,c[10]=d.z+1,c[14]=d.w,t.projectionMatrixInverse.copy(t.projectionMatrix).invert(),this.mesh.visible=!1,this.r.setRenderTarget(this.rt),this.r.setClearColor(0,1),this.r.clear(),this.r.render(e,t),this.mesh.visible=!0}}const j=new r.Vector3,G=new r.Vector3,Q=new r.Vector3,z=new r.Vector3,S=new r.Matrix4,b=new r.Plane,d=new r.Vector4,P=new r.Vector4;export{K as WATERU,J as Water};
