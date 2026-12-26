import{c as fe}from"./chunk-DIRBD4KJ.js";import{$,Ba as ne,I as V,J as B,O as X,P as O,Q as j,U as Y,Ua as oe,V as Z,W as y,X as Q,Z as J,_ as z,b as U,d as D,db as ae,ib as ie,ma as ee,n as A,qa as te,qb as se,ta as re,tb as ce,w as q,x as G}from"./chunk-HUQMR2BE.js";var ve=new URL("../../../assets/stages/tex/",new URL("src/stages/kit/core.js",document.baseURI).href).href,w=j,N=Y,_=(f,v=1)=>{let p=new z(f);return new w(p.r*v,p.g*v,p.b*v)},pe={bark:[.11,.071,.043],burn:[.078,.061,.045],cliff:[.197,.086,.032],cloth:[.409,.267,.138],dirt:[.414,.232,.114],earth:[.111,.057,.018],grass:[.31,.224,.149],grit:[.117,.071,.034],lacquer:[.442,.14,.067],logs:[.068,.044,.032],metal:[.297,.205,.092],mud:[.069,.055,.036],plank:[.112,.069,.041],plaster:[.162,.099,.044],rock:[.201,.127,.073],ruts:[.056,.021,.009],stone:[.049,.028,.013],straw:[.06,.055,.047],wood:[.104,.088,.069]},ke=(f,v,p=1)=>{let u=_(v,p),l=pe[f]||[1,1,1];return new w(u.x/l[0],u.y/l[1],u.z/l[2])},C=6,he=new ae,W=new Map;function E(f,{srgb:v=!1,repeat:p=!0,aniso:u=8,flipY:l=!0}={}){return W.has(f)||W.set(f,he.loadAsync(ve+f).then(h=>(h.colorSpace=v?B:V,p&&(h.wrapS=h.wrapT=A),h.anisotropy=u,h.flipY=l,h))),W.get(f)}var ge=se.lights_fragment_begin.replace("getDirectionalLightInfo( directionalLight, directLight );",`getDirectionalLightInfo( directionalLight, directLight );
#if UNROLLED_LOOP_INDEX == 0
directLight.color *= kVis;
#endif`),xe=`uniform float uT;uniform vec4 uWind;uniform sampler2D kNoise;
float kGust(vec2 p){return textureLod(kNoise,p*.013-uWind.xy*uT*.035*(.6+uWind.z*.4),0.).r;}`;async function be(f,{sets:v=[],files:p=[]}={}){let{q:u,renderer:l}=f,h=f.E||f.engine||window.__E,T=f.rng||Math.random,d=new J;d.name="stage";let m={},F=f.anisotropy||(u?8:4);await Promise.all([E("noise.png").then(t=>m.noise=t),E("cloud.avif").then(t=>m.cloud=t),...v.flatMap(t=>[E(t+"_c.avif",{srgb:!0,aniso:F}).then(n=>m[t+"_c"]=n),E(t+"_n.avif",{aniso:F}).then(n=>m[t+"_n"]=n)]),...p.map(([t,n])=>E(t,n).then(e=>m[t.split(".")[0]]=e))]);let le=performance.now(),b=new te(new Uint8Array([255,255,255,255]),1,1);b.needsUpdate=!0;let k={uT:{value:0},uWind:{value:new N(.94,.34,1,0)},kNoise:{value:m.noise},kSM:{value:b},kSMat:{value:new y},kSOn:{value:0},kSC:{value:new X(0,-2)},kF:{value:Array.from({length:C},()=>new N(0,-99,0,1))},kFC:{value:Array.from({length:C},()=>new w)}},R=new Map,M=new Map,S=[],g=[],o={tReady:le,ctx:f,q:u,E:h,THREE:ce,R:l,rng:T,group:d,T:m,U:k,ups:S,trash:g,mats:R,b:new fe(T),rr:(t,n)=>t+(n-t)*T(),pick:t=>t[Math.floor(T()*t.length)],add(t){return d.add(t),t},onUpdate(t){S.push(t)},tex:E};o.own=t=>(g.push(t),t),o.mat=(t,n,e={})=>{if(R.has(t))return R.get(t);let r=new oe({color:e.tint??"#ffffff",roughness:1,metalness:e.metal??0,vertexColors:e.vc??!0,side:e.two?D:U,envMapIntensity:e.env??1});if(e.em&&(r.emissive.set(e.em[0]),r.emissiveIntensity=e.em[1]),e.to){let s=ke(n,e.to,e.toK??1);r.color.setRGB(s.x,s.y,s.z)}let a=e.dust||["#9c7f5c",0,0,1],c={...k,kC:{value:n?m[n+"_c"]:b},kN:{value:n?m[n+"_n"]:b},kP:{value:new N(1/(e.s||2),e.nrm??1,...e.rm||[1,0])},kM:{value:new N(e.macro??.35,a[1],a[2],a[3]||1)},kDust:{value:_(a[0])},kX:{value:new N(e.layer||0,e.rib||0,e.trans||0,e.baseY||0)},...e.u||{}};r.userData.u=c;let i={};return n&&(i.KSET=1),e.tri&&(i.KTRI=1),e.vc!==!1&&(i.KVC=1),e.detile&&u>0&&(i.KDET=1),e.layer&&(i[e.tamp?"KTAMP":"KLAYER"]=1),e.rib&&(i.KRIB=1),e.trans&&(i.KTRANS=1),e.fires&&(i.KFIRE=C),u===0&&(i.KLOW=1),Object.assign(i,e.def||{}),r.defines={...r.defines,...i},r.onBeforeCompile=s=>{Object.assign(s.uniforms,c),s.vertexShader=s.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vKW;varying vec2 vKU;`+(e.windV?xe:"")+(e.headV||"")).replace("#include <begin_vertex>",`#include <begin_vertex>
 vKU=uv;`+(e.windV||"")).replace("#include <project_vertex>",`#include <project_vertex>
{vec4 kp=vec4(transformed,1.);
#ifdef USE_INSTANCING
kp=instanceMatrix*kp;
#endif
vKW=(modelMatrix*kp).xyz;}`),e.normV&&(s.vertexShader=s.vertexShader.replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
`+e.normV)),s.fragmentShader=s.fragmentShader.replace("#include <common>",`#include <common>
`+we+(e.headF||"")).replace("#include <map_fragment>",ye.replace("//EXTRA",e.colF||"")).replace("#include <roughnessmap_fragment>","float roughnessFactor=clamp(kR,.03,1.);").replace("#include <metalnessmap_fragment>","float metalnessFactor=metalness*kMt;").replace("#include <normal_fragment_maps>","normal=normalize((viewMatrix*vec4(kNw,0.)).xyz);").replace("#include <lights_fragment_begin>",`float kVis=kSunVis(vKW);
`+ge).replace("#include <lights_fragment_end>",Ee+(e.litF||""))},r.customProgramCacheKey=()=>"kit|"+t+"|"+u,R.set(t,r),g.push(r),r},o.put=(t,n,e)=>{let r=M.get(t);if(!r)throw new Error("inst "+t);r.m.push(n),r.c.push(e??1)},o.defInst=(t,n,e,r={})=>(M.has(t)||M.set(t,{geo:n,mat:e,o:r,m:[],c:[]}),t),o.mtx=(t,n,e,r={})=>{let a=new Q(r.rx||0,r.ry||0,r.rz||0,r.ord||"YXZ"),c=r.s??1;return new y().compose(new w(t,n,e),new O().setFromEuler(a),Array.isArray(c)?new w(...c):new w(c,c,c))},o.finish=(t={})=>{for(let e of o.b.finish(r=>{let a=R.get(r.split("@")[0]);if(!a)throw new Error("no mat "+r);return a}))e.castShadow=e.material.userData.cast!==!1,e.receiveShadow=!0,d.add(e),g.push(e.geometry);let n=new z;for(let[e,r]of M){if(!r.m.length)continue;let a=new re(r.geo,r.mat,r.m.length);r.m.forEach((c,i)=>{a.setMatrixAt(i,c);let s=r.c[i];typeof s=="number"?n.setRGB(s,s,s):Array.isArray(s)?n.setRGB(...s):n.set(s),a.setColorAt(i,n)}),a.name=e,a.castShadow=r.o.cast??!0,a.receiveShadow=r.o.receive??!0,a.frustumCulled=r.o.cull??!1,d.add(a),g.push(a,r.geo)}M.clear(),d.traverse(e=>{e.isMesh&&(e.matrixAutoUpdate=!1,e.updateMatrix())})},o.bakeSun=(t,{half:n=80,center:e=[0,0,-40],size:r=u>=2?2048:1024,depth:a=260}={})=>{if(u===0&&!o.forceBake)return;let c=new w(...t).normalize(),i=new ie(-n,n,n,-n,1,a);i.position.set(...e).addScaledVector(c,a*.55),i.lookAt(...e),i.updateMatrixWorld(),i.updateProjectionMatrix();let s=new Z(r,r,{type:q,depthBuffer:!0});s.depthTexture=new ne(r,r,G);let K=new $,I=new ee({colorWrite:!1,side:D}),L=[];d.traverse(x=>{x.isMesh&&(!x.castShadow||x.layers.mask!==1)&&(L.push([x,x.visible]),x.visible=!1)}),K.overrideMaterial=I;let P=d.parent;K.add(d);let ue=l.getRenderTarget(),de=l.shadowMap.autoUpdate;l.shadowMap.autoUpdate=!1,l.setRenderTarget(s),l.clear(),l.render(K,i),l.setRenderTarget(ue),l.shadowMap.autoUpdate=de,K.remove(d),P&&P.add(d);for(let[x,me]of L)x.visible=me;I.dispose(),k.kSM.value=s.depthTexture,k.kSMat.value=new y().makeTranslation(.5,.5,.5).multiply(new y().makeScale(.5,.5,.5)).multiply(i.projectionMatrix).multiply(i.matrixWorldInverse),k.kSOn.value=1/r,g.push(s)},o.far=t=>{let n=o.b,e=n.tag,r=n.nc;n.tag="@far",n.nc=!0;try{t()}finally{n.tag=e,n.nc=r}},o.trimShadows=(t=17)=>{let n=new w,e=new y;d.traverse(r=>{if(!r.isMesh||!r.castShadow||r.name==="flags")return;let a=1e9;if(r.isInstancedMesh)for(let c=0;c<r.count;c++)r.getMatrixAt(c,e),a=Math.min(a,Math.hypot(e.elements[12],e.elements[14]+2));else{let c=r.geometry.attributes.position;if(!c)return;for(let i=0;i<c.count;i+=7)a=Math.min(a,Math.hypot(c.getX(i),c.getZ(i)+2))}a>t&&(r.castShadow=!1)})};let H=[];return o.fireLight=(t,n,e,r,a=14)=>{k.kF.value[t].set(n[0],n[1],n[2],a),H.push({i:t,c:_(e),int:r,ph:T()*9})},o.flick=(t,n=0)=>.8+.14*Math.sin(t*9.1+n*7)+.1*Math.sin(t*15.7+n*3)+.08*Math.sin(t*23.3+n),o.gust=0,o.gustT=0,o.kick=(t=1)=>{o.gustT=Math.min(2.2,o.gustT+t)},o.fireK=1,o.update=(t,n)=>{k.uT.value=n,o.gustT*=Math.exp(-t*1.6),o.gust+=(o.gustT-o.gust)*Math.min(1,t*7),k.uWind.value.w=o.gust;for(let e of H)k.kFC.value[e.i].copy(e.c).multiplyScalar(e.int*o.flick(n,e.ph)*o.fireK);for(let e of S)e(t,n)},o.dispose=()=>{d.removeFromParent();for(let t of g)t.dispose&&t.dispose();for(let t in m)m[t].dispose();b.dispose(),g.length=0},o}var we=`varying vec3 vKW;varying vec2 vKU;uniform sampler2D kC,kN,kNoise;uniform vec4 kP,kM,kX;uniform vec3 kDust;uniform float uT;
uniform highp sampler2D kSM;uniform mat4 kSMat;uniform float kSOn;uniform vec2 kSC;
#ifdef KFIRE
uniform vec4 kF[KFIRE];uniform vec3 kFC[KFIRE];
#endif
float kSunVis(vec3 w){if(kSOn<=0.)return 1.;vec3 p=(kSMat*vec4(w,1.)).xyz;if(any(lessThan(p,vec3(0.)))||any(greaterThan(p,vec3(1.))))return 1.;float s=0.,b=p.z-.0014;
for(int i=0;i<4;i++){vec2 o=vec2(float(i&1)-.5,float(i>>1)-.5)*kSOn*1.6;s+=step(b,texture2D(kSM,p.xy+o).r);}
float a=max(abs(w.x-kSC.x),abs(w.z-kSC.y));return mix(1.,s*.25,smoothstep(8.5,11.5,a));}
vec3 kPert(vec3 N,vec2 uv,vec2 n){vec3 p1=dFdx(vKW),p2=dFdy(vKW);vec2 u1=dFdx(uv),u2=dFdy(uv);vec3 a=cross(p2,N),b=cross(N,p1);vec3 T=a*u1.x+b*u2.x,B=a*u1.y+b*u2.y;float m=inversesqrt(max(dot(T,T),dot(B,B))+1e-14);if(dot(cross(p1,p2),N)<0.)m=-m;return normalize(T*m*n.x+B*m*n.y+N);}
`,ye=`vec3 kGN=normalize(vNormal);
#ifdef DOUBLE_SIDED
kGN*=gl_FrontFacing?1.:-1.;
#endif
kGN=inverseTransformDirection(kGN,viewMatrix);vec3 kNw=kGN;
#ifdef KVC
diffuseColor.rgb*=2.;
#endif
float kR=kP.z*.8+kP.w,kMt=1.;
#ifdef KSET
{
#ifdef KTRI
vec3 w=pow(abs(kGN),vec3(5.));w/=w.x+w.y+w.z;vec3 p=vKW*kP.x;vec3 cx=vec3(0.),nx=vec3(.5,.5,0.),cy=vec3(0.),ny=nx,cz=vec3(0.),nz=nx;
if(w.x>.02){cx=texture2D(kC,p.zy).rgb;nx=texture2D(kN,p.zy).rgb;}if(w.z>.02){cz=texture2D(kC,p.xy+.37).rgb;nz=texture2D(kN,p.xy+.37).rgb;}
if(w.y>.02){cy=texture2D(kC,p.xz).rgb;ny=texture2D(kN,p.xz).rgb;
#ifdef KDET
vec2 q2=mat2(.8,-.6,.6,.8)*p.xz*.43+.7;float dm=smoothstep(.42,.58,texture2D(kNoise,vKW.xz*.071).r);cy=mix(cy,texture2D(kC,q2).rgb,dm);ny=mix(ny,texture2D(kN,q2).rgb,dm);
#endif
}
diffuseColor.rgb*=cx*w.x+cy*w.y+cz*w.z;kR=(nx.z*w.x+ny.z*w.y+nz.z*w.z)*kP.z+kP.w;nx=(nx*2.-1.)*kP.y*w.x;ny=(ny*2.-1.)*kP.y*w.y;nz=(nz*2.-1.)*kP.y*w.z;
kNw=normalize(kGN+vec3(0.,nx.y,nx.x)+vec3(ny.x,0.,ny.y)+vec3(nz.x,nz.y,0.));
#else
vec2 kuv=vKU*kP.x;diffuseColor.rgb*=texture2D(kC,kuv).rgb;vec3 n=texture2D(kN,kuv).rgb;kR=n.z*kP.z+kP.w;kNw=kPert(kGN,kuv,(n.xy*2.-1.)*kP.y);
#endif
}
#endif
#ifdef KRIB
{float x=vKU.x/kX.y,f=fract(x)-.5,d=(abs(dFdx(vKU.x))+abs(dFdy(vKU.x)))/kX.y,k=clamp(1.2-d*1.5,0.,1.);kNw=kPert(kNw,vec2(vKU.x,vKU.y),vec2(sin(f*6.2832)*1.1*k,0.));diffuseColor.rgb*=mix(.8,.42+.75*(cos(f*6.2832)*.5+.5),k);float r=fract(vKU.y/.55);diffuseColor.rgb*=1.-.35*k*smoothstep(.86,1.,r);}
#endif
#ifdef KLAYER
{float wv=texture2D(kNoise,vec2(vKW.x+vKW.z,vKW.y*.3)*.03).r*.35;float y=(vKW.y+wv)/kX.x,f=fract(y),id=floor(y);float h=fract(sin(id*12.99)*4375.5);float ln=smoothstep(.0,.1,f)*smoothstep(1.,.9,f);float a=1.-abs(kGN.y);
diffuseColor.rgb*=mix(1.,(.84+.3*h)*mix(.62,1.,ln),a);kNw=normalize(kNw+vec3(0.,(smoothstep(.12,0.,f)-smoothstep(.88,1.,f))*.55*a,0.));
vec2 g=vec2(vKW.x+vKW.z*1.,vKW.y-.6);vec2 c=floor(g/vec2(2.3,1.25));vec2 o=fract(g/vec2(2.3,1.25))-.5+(fract(sin(c*37.3+c.yx*11.7)*913.)-.5)*.2;float hole=smoothstep(.1,.06,length(o*vec2(2.3,1.25)));diffuseColor.rgb*=1.-.8*hole*a;}
#endif
#ifdef KTAMP
// 夯土:厚薄不一的夯层(软、断断续续)、雨水冲出来的竖沟、塌皮、一排排小方孔;对着 art/ref/things/xicheng_wall.png
{float a=smoothstep(.85,.45,abs(kGN.y));vec2 q=vec2(vKW.x+vKW.z,vKW.y);vec2 w1=texture2D(kNoise,q*vec2(.019,.043)).rg;float wv=(w1.r-.5)*.40+(texture2D(kNoise,q*vec2(.13,.21)).g-.5)*.10;
float y=(q.y+wv)/kX.x;y+=.42*sin(y*1.7)+.27*sin(y*.71+1.3);float fw=fwidth(y),near=clamp(1.35-fw*2.2,0.,1.);float id=floor(y),f=y-id,h=fract(sin(id*12.99)*4375.5);
float y2=(q.y+wv*1.25+(texture2D(kNoise,q*vec2(.41,.6)).r-.5)*.05)/(kX.x*.27),fw2=fwidth(y2),id2=floor(y2),f2=y2-id2,h2=fract(sin(id2*7.31)*931.7),n2=clamp(1.25-fw2*1.7,0.,1.);
float er=smoothstep(.54,.70,texture2D(kNoise,q*vec2(.047,.071)+.31).r),brk=smoothstep(.34,.56,texture2D(kNoise,vec2(q.x*.23,id*.371)).r),brk2=smoothstep(.38,.60,texture2D(kNoise,vec2(q.x*.31,id2*.217)).g);
float gr=smoothstep(.17+fw,.0,f)*brk*(1.-.6*er)*near,gr2=smoothstep(.36+fw2,.0,f2)*brk2*(1.-.5*er)*n2;float tone=mix(1.,.80+.36*h,(1.-.4*er)*clamp(1.6-fw,0.,1.))*mix(1.,.91+.17*h2,n2);
float cn=texture2D(kNoise,vec2(q.x*.037+.11,q.y*.016+.2)).r+(texture2D(kNoise,q*.21).g-.5)*.035,crk=smoothstep(.012,.002,abs(cn-.5))*smoothstep(.44,.60,texture2D(kNoise,q*vec2(.021,.03)+.7).g);
float gl=smoothstep(.62,.80,texture2D(kNoise,vec2(q.x*.23,q.y*.013+.2)).r)*smoothstep(.0,3.,vKW.y);
diffuseColor.rgb*=mix(1.,tone*(1.-.42*gr)*(1.-.24*gr2)*(1.-.55*crk)*(1.-.17*gl)*(1.+.13*er),a);kNw=normalize(kNw+vec3(0.,((smoothstep(.2,.0,f)-.6*smoothstep(.72,1.,f))*.52*near*brk+(smoothstep(.35,.0,f2)-.5*smoothstep(.65,1.,f2))*.24*n2*brk2)*a*(1.-er),0.));
vec2 g=vec2(q.x,vKW.y-1.1),c=floor(g/vec2(1.75,1.5)),o=(fract(g/vec2(1.75,1.5))-.5)*vec2(1.75,1.5)+(fract(sin(c*37.3+c.yx*11.7)*913.)-.5)*vec2(.5,.10);float on=step(.45,fract(sin(dot(c,vec2(17.1,41.7)))*431.7));float hole=smoothstep(.062,.046,max(abs(o.x),abs(o.y)));diffuseColor.rgb*=1.-.85*hole*on*a;}
#endif
{float m=texture2D(kNoise,vKW.xz*.031+vKW.y*.023).r,m2=texture2D(kNoise,vec2(vKW.x+vKW.z,vKW.y*.35)*.19).r;diffuseColor.rgb*=1.+((m-.5)*1.5+(m2-.5)*1.1)*kM.x;
float up=smoothstep(.25,.85,kNw.y+(m2-.5)*.7)*kM.y,lo=exp(-max(vKW.y-kX.w,0.)/kM.w)*kM.z*(.5+m2);float ds=clamp(up+lo,0.,.95);diffuseColor.rgb=mix(diffuseColor.rgb,kDust*(.75+.5*m2),ds);kR=mix(kR,.95,ds);kMt=1.-ds;}
//EXTRA
`,Ee=`#include <lights_fragment_end>
#ifdef KTRANS
#if NUM_DIR_LIGHTS > 0
reflectedLight.directDiffuse+=material.diffuseColor*RECIPROCAL_PI*directionalLights[0].color*kVis*max(dot(-geometryNormal,directionalLights[0].direction),0.)*kX.z;
#endif
#endif
#ifdef KFIRE
for(int i=0;i<KFIRE;i++){vec3 L=kF[i].xyz-vKW;float d2=dot(L,L);float r=kF[i].w;float at=pow(clamp(1.-d2*d2/(r*r*r*r),0.,1.),2.)/(1.+d2*.12);float nl=dot(kNw,L*inversesqrt(d2+1e-4));reflectedLight.directDiffuse+=material.diffuseColor*kFC[i]*at*clamp(nl*.8+.2,0.,1.);}
#endif
`;export{ve as a,_ as b,ke as c,C as d,E as e,xe as f,be as g};
