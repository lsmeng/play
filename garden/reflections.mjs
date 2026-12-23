import {bank} from './patina.mjs'
export function reflection(mat){
 mat.uniforms.bank={value:bank};mat.uniforms.rain={value:0}
 mat.vertexShader='varying vec3 at;\n'+mat.vertexShader.replace('vUv =','at=(modelMatrix*vec4(position,1.)).xyz; vUv =')
 mat.fragmentShader=`varying vec3 at;uniform float clock,rain;uniform vec3 tint;uniform sampler2D bank;
 float rand2(vec2 p){return fract(sin(dot(mod(p,78.),vec2(34.53,18.27)))*4321.43);}
 float swell(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(rand2(i),rand2(i+vec2(1,0)),f.x),mix(rand2(i+vec2(0,1)),rand2(i+vec2(1)),f.x),f.y);
 }
 `+mat.fragmentShader.replace(/vec4 base =[^]*?1.0 \);/,`
 vec2 p=at.xz;
 float t=clock*.73;
 vec3 dir=normalize(cameraPosition-at);
 float k=abs(dir.y);
 float a=swell(p*.72-vec2(.22*t,.09*t));
 float b=swell(p*vec2(2.,4.1)+vec2(.52*t,t)+a);
 float c=swell(p*vec2(5.,10.)+vec2(-1.4*t,t*1.2)+b);
 float wave=(a-.5)*.49+(b-.5)*.46+(c-.5)*.25;
 vec2 rp=p*mix(.38,1.04,rain);
 float phase=fract(t*mix(.53,1.68,rain)+rand2(floor(rp)));
 float d=length(fract(rp)-.5)-.44*phase;
 float rings=sin(d*119.)*exp(-abs(d)*28.)*sin(phase*3.14159);
 wave+=rings*.18;
 vec2 screen=vUv.xy/vUv.w;
 vec2 uv=screen+vec2((b-c)*.0032,wave*.022)*(1.-k*.58);
 vec3 base=texture2D(tDiffuse,uv).rgb;
 vec3 shadow=texture2D(bank,p/39.+.5).rgb;
 float shade=1.-min(1.,shadow.r*1.51+shadow.b*.64+shadow.g*.49)*.78;
 vec3 water=mix(tint*(.84+.23*a+.28*wave),min(base,vec3(2.)),.47+.43*pow(1.-k,2.))*shade;
 float sheen=pow(max(0.,dot(reflect(-dir,normalize(vec3(.21*(a-b),1.,wave*.81))),normalize(vec3(-.53,.42,-1.)))),138.);
 water+=tint*(.77*max(rings,0.)+smoothstep(.19,.34,wave)*.21)+vec3(1.,.76,.4)*sheen*(.27+.92*b);
 gl_FragColor=vec4(water,1.);
 `)
}
