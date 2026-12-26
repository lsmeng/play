import{b as i}from"./chunk-P67J3OOB.js";import{O as H,Q as N,Ta as L,U as d,ea as W,ga as C,na as k}from"./chunk-HUQMR2BE.js";function B(l,u){let n=l.q,p=[],x=[],m=[],h=u.y||0;if(u.grid){let t=u.grid,e=n===0?Math.ceil(t.nx/2):t.nx,r=n===0?Math.ceil(t.nz/2):t.nz;for(let a=0;a<=r;a++)for(let s=0;s<=e;s++){let o=t.x0+(t.x1-t.x0)*s/e,f=(t.zf?t.zf(o):0)+t.z0+(t.z1-t.z0)*a/r;p.push(o,h,f),x.push(u.depth?u.depth(o,f):9)}for(let a=0;a<r;a++)for(let s=0;s<e;s++){let o=a*(e+1)+s;m.push(o,o+e+1,o+1,o+1,o+e+1,o+e+2)}}else{let t={r0:3,r1:760,cz:9,span:2.9,...u.polar},e=n===2?120:n===1?80:44,r=n===2?70:n===1?46:26;for(let a=0;a<=r;a++)for(let s=0;s<=e;s++){let o=(s/e-.5)*t.span,f=t.r0*Math.pow(t.r1/t.r0,a/r),F=Math.sin(o)*f,R=t.cz-Math.cos(o)*f;p.push(F,h,R),x.push(u.depth?u.depth(F,R):9)}for(let a=0;a<r;a++)for(let s=0;s<e;s++){let o=a*(e+1)+s;m.push(o,o+1,o+e+1,o+1,o+e+2,o+e+1)}}let v=l.own(new C);v.setAttribute("position",new W(p,3)),v.setAttribute("aD",new W(x,1)),v.setIndex(m);let T=(n===0?[...u.cards||[]].sort((t,e)=>(e.fire?1:0)-(t.fire?1:0)):u.cards||[]).slice(0,n===0?8:20),b=Math.max(1,T.length),w=[],E=[],D=[];for(let t=0;t<b;t++){let e=T[t]||{x:0,z:-9999,w:0,y0:0,y1:0,a:0,c:["#000",0]};w.push(new d(e.x,e.z,e.w,e.y0??h)),E.push(new d(e.y1,e.a??1,e.fire?1:0,e.soft??0)),D.push(i(...e.c))}let y=u.light||{dir:[0,1,-1],c:["#000",0]},z=u.sky,g={uT:l.U.uT,kNoise:l.U.kNoise,uWind:l.U.uWind,uA:{value:w},uB:{value:E},uC:{value:D},uW:{value:new d(u.wave??.16,u.amp??.05,1/(u.scale||1),u.k??1)},uFl:{value:new H(...u.flow||[.4,.15])},uDeep:{value:i(...u.deep||["#1c2a2c",.3])},uBed:{value:i(...u.bed||["#4a4030",.4])},uFoam:{value:i(...u.foam||["#c8d2d2",.5])},uHor:{value:i(...z.hor)},uMid:{value:i(...z.mid)},uTop:{value:i(...z.top)},uLD:{value:new N(...y.dir).normalize()},uLC:{value:i(...y.c)},uLS:{value:y.s??.012},uFire:{value:1},uPh:{value:0},uPhC:{value:i(...u.phase||["#7a160a",.7])}},M=l.own(new L({uniforms:g,toneMapped:!1,defines:{NC:b,...n===0?{LOW:1}:{},...u.depth?{SHORE:1}:{}},vertexShader:`attribute float aD;uniform vec4 uW,uWind;uniform float uT;uniform vec2 uFl;varying vec3 vW;varying float vD;
void main(){vec3 p=position;float r=length(p.xz-cameraPosition.xz),k=uW.y*smoothstep(2.,12.,r)*(1.+uWind.w)*min(1.,aD*.8+.05);vec2 d=normalize(uFl+1e-4);float a=dot(p.xz,d),b=dot(p.xz,vec2(-d.y,d.x));p.y+=k*(sin(a*.9*uW.z+b*.23-uT*1.5)+.6*sin(a*1.7*uW.z-b*.6-uT*2.1)+.5*sin(b*.8*uW.z+a*.4+uT*1.1));vW=p;vD=aD;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,fragmentShader:`uniform sampler2D kNoise;uniform float uT,uLS,uFire,uPh;uniform vec4 uA[NC],uB[NC],uW,uWind;uniform vec3 uC[NC],uDeep,uBed,uFoam,uHor,uMid,uTop,uLD,uLC,uPhC;uniform vec2 uFl;varying vec3 vW;varying float vD;
void main(){vec3 E=cameraPosition-vW;float dist=length(E);vec3 V=E/dist;vec2 d=normalize(uFl+1e-4),q=vec2(dot(vW.xz,d),dot(vW.xz,vec2(-d.y,d.x)))*uW.z;float fs=length(uFl);
vec2 n1=texture2D(kNoise,vec2(q.x*.050-uT*fs*.05,q.y*.021)).rg-.5,n2=texture2D(kNoise,vec2(q.x*.13-uT*fs*.10,q.y*.07+uT*.006)).gr-.5;
#ifdef LOW
vec2 sl=(n1*.8+n2*1.0)*1.25;
#else
vec2 n3=texture2D(kNoise,vec2(q.x*.41-uT*.05,q.y*.27+uT*.02)).rg-.5,n4=texture2D(kNoise,vec2(q.x*1.07+uT*.045,q.y*.83-uT*.06)).gr-.5;vec2 sl=n1*.8+n2*1.0+n3*.85+n4*.6;
#endif
sl*=uW.x*2.2*(1.+uWind.w*.7);sl=d*sl.x+vec2(-d.y,d.x)*sl.y*.75;
float lost=1.-exp(-dist*uW.z/55.);float s2=uW.x*uW.x*(.05+.55*lost);
vec3 N=normalize(vec3(sl.x,1.,sl.y)),R=reflect(-V,N);R.y=abs(R.y)+.004;float nv=max(dot(N,V),0.);float F=.02+.98*pow(1.-nv,5.)/(1.+6.*uW.x*lost);
float y=R.y+sqrt(s2)*.35;vec3 c=mix(uHor,uMid,smoothstep(0.,.24,y));c=mix(c,uTop,smoothstep(.15,.8,y));c=mix(c,uPhC*(.5+y),uPh*.8);
float sp=sqrt(s2);vec3 em=vec3(0.);
for(int i=0;i<NC;i++){vec4 a=uA[i],b=uB[i];float t=(a.y-vW.z)/min(R.z,-1e-3);if(t<=0.)continue;float hx=abs(vW.x+R.x*t-a.x),hy=vW.y+R.y*t;float bx=.12+t*sp*.55+a.z*b.w,by=.12+t*sp*1.6;
 float mx=smoothstep(a.z+bx,a.z-bx*.8,hx);float my=smoothstep(b.x+by,b.x-by*.9,hy)*smoothstep(a.w-by*.6,a.w+by*.2,hy);float m=mx*my*b.y;
 if(b.z>.5){em+=uC[i]*m*(.35+.65*smoothstep(b.x+by,a.w,hy))*uFire*(.82+.18*sin(uT*(6.+float(i))+a.x));}else c=mix(c,uC[i],m);}
vec3 H=normalize(V+uLD);vec2 hs=H.xz/max(H.y,.02)-sl;float gl=exp(-dot(hs,hs)/(uLS+s2*1.1))*(uLS/(uLS+s2*.8));c+=uLC*gl;c+=em;
float body=1.-F;vec3 deep=uDeep*(.7+.9*texture2D(kNoise,vW.xz*.017).r);
#ifdef SHORE
{float n=texture2D(kNoise,vW.xz*.33+uFl*uT*.05).r,dp=max(vD,0.);deep=mix(uBed*(.6+.8*n),deep,1.-exp(-dp*2.6));F*=smoothstep(-.02,.10,vD);}
#endif
vec3 o=deep*(1.-F)+c*F*uW.w;
#ifdef SHORE
{vec2 fp=vW.xz-uFl*uT*.5;float n=texture2D(kNoise,fp*.21).g*.6+texture2D(kNoise,fp*.63+uT*.02).r*.55;float ed=smoothstep(.26,.02,vD+(n-.55)*.35);float st=smoothstep(.70,.83,n)*smoothstep(1.6,.2,vD)*.5;o=mix(o,uFoam,clamp(ed*smoothstep(.42,.62,n)*.8+st,0.,.85));}
#endif
gl_FragColor=vec4(o,1.);}`})),c=new k(v,M);return c.frustumCulled=!1,c.castShadow=!1,c.name="water",l.add(c),{mesh:c,u:g}}export{B as a};
