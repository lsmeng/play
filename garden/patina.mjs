import * as T from './lib/three.module.min.js'
const loader=new T.TextureLoader()
function tile(name,linear=false){
 let t=loader.load('./art/'+name+'.jpg')
 t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
 if(!linear)t.colorSpace=T.SRGBColorSpace
 return t
}
const moss=tile('moss'),pebble=tile('pebble'),plum=tile('plum'),plaster=tile('plaster',true)
function board(){
 let c=document.createElement('canvas');c.width=c.height=480;return c.getContext('2d')
}
let ao=board(),mask=board(),soft=board()
export const bank=new T.CanvasTexture(ao.canvas)
bank.flipY=false
let prev=''
export function contacts(g,L){
 let hash=g.a.map((c,i)=>c.w+(c.t||'_')+Number(L.road.has(i))).join('')
 if(hash==prev)return
 prev=hash
 mask.fillStyle='#000';mask.fillRect(0,0,480,480)
 mask.fillStyle='#fff'
 g.a.forEach((c,i)=>{if(!c.w)mask.fillRect(i%13*32+32,Math.floor(i/13)*32+32,32,32)})
 // red: diffused shoreline, green: contact shadows, blue: offset shadow
 ao.globalCompositeOperation='source-over';ao.fillStyle='black';ao.fillRect(0,0,480,480)
 function blur(channel,r,x=0,y=0){
  soft.globalCompositeOperation='source-over';soft.filter='blur('+r+'px)';soft.drawImage(mask.canvas,x,y);soft.filter='none'
  soft.globalCompositeOperation='multiply';soft.fillStyle=channel;soft.fillRect(0,0,480,480)
  ao.globalCompositeOperation='lighter';ao.drawImage(soft.canvas,0,0)
 }
 blur('#f00',5);blur('#00f',8,5,3)
 mask.fillStyle='black';mask.fillRect(0,0,480,480)
 g.a.forEach((c,i)=>{
  let x=i%13*32+48,y=Math.floor(i/13)*32+48,r=({b:18,h:25,t:17,r:16,l:6})[c.t]||(L.road.has(i)?11:0)
  if(!r)return
  let grad=mask.createRadialGradient(x,y,0,x,y,r*1.55)
  grad.addColorStop(0,'white');grad.addColorStop(.44,'#888');grad.addColorStop(1,'transparent')
  mask.fillStyle=grad;mask.fillRect(x-r*2,y-r*2,r*4,r*4)
 })
 blur('#0f0',1);bank.needsUpdate=true
}
export function finish(material,grain){
 material.onBeforeCompile=s=>{
  for(let [k,value] of Object.entries({grain,moss,pebble,plum,plaster,bank}))s.uniforms[k]={value}
  s.vertexShader='varying vec3 earth; varying vec2 tag;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nearth=(modelMatrix*vec4(position,1.)).xyz; tag=uv;')
  s.fragmentShader='varying vec3 earth; varying vec2 tag;uniform sampler2D grain,moss,pebble,plum,plaster,bank;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec2 p=earth.xz+earth.y*vec2(.61,.85);
  float n=texture2D(grain,p*.32).r;
  float detail=texture2D(grain,p*2.).r;
  float patina=clamp(1.+(n-.5)*1.38+(detail-.5)*.93,.4,1.53);
  vec3 occ=texture2D(bank,earth.xz/39.+.5).rgb;
  vec2 st=earth.xz;
  if(abs(tag.x+1.)<.25){
   vec3 lawn=texture2D(moss,st*.121).rgb;
   vec3 gravel=texture2D(pebble,st*.27).rgb;
   float edge=texture2D(grain,st*.064).r+(.99-occ.r)*.51+occ.g*.11;
   float track=smoothstep(.57,.66,edge+.58*(n-.5));
   diffuseColor.rgb*=mix(lawn,gravel,track*.89)*(.92+.38*(1.-track))*(1.-.78*occ.g)*patina;
  }else if(abs(tag.x+2.)<.25){
   vec2 u=st/1.3+.5;
   diffuseColor.rgb*=texture2D(plum,u).rgb*patina;
  }else if(abs(tag.x+3.)<.25){
   float h=tag.y;
   vec3 gr=texture2D(plaster,vec2((st.x+st.y)*.158,clamp(h/2.63,.005,.99))).rgb;
   float damp=max(0.,1.-h*.91);
   diffuseColor.rgb*=vec3(1.,.98,.94)*(.99-.65*gr.g-.27*pow(h*.37,6.)-.6*damp*gr.b)*(.93+.14*gr.b)*(.77+.23*patina);
   diffuseColor.rgb*=mix(vec3(1.),vec3(.29,.39,.55),gr.r);
  }else if(abs(tag.x+4.)<.25){
   vec3 rock=texture2D(grain,vec2(st.x+st.y*.65,earth.y*.33)*1.24).rgb;
   diffuseColor.rgb*=patina*mix(.58,1.25,rock.r)*(.53+.47*smoothstep(-.3,.45,earth.y));
  }else if(abs(tag.x+5.)<.25){
   vec2 u=st*.66;
   float seam=abs(fract(u.y)-.5);
   u.x+=floor(u.y)*.5;
   float edge=max(seam,abs(fract(u.x)-.5));
   diffuseColor.rgb*=patina*mix(1.,.48,smoothstep(.48,.5,edge))*(1.-.7*occ.g);
  }else diffuseColor.rgb*=patina;
  `)
 }
}
