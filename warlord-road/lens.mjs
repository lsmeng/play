import * as T from './res/three.core.js'
// A shallow lens with soft highlights, contact darkening and a stable fine grain.
export function lens(renderer,scene,camera){
 const target=new T.RenderTarget(1,1,{type:T.HalfFloatType,samples:crisp.touch?2:4,depthTexture:new T.DepthTexture(1,1)})
 const uniforms={paint:{value:target.texture},zBuffer:{value:target.depthTexture},pix:{value:new T.Vector2},focus:{value:5}}
 const material=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,vertexShader:`
 varying vec2 v;
 void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}
 `,fragmentShader:`
 varying vec2 v;
 uniform sampler2D paint,zBuffer;
 uniform vec2 pix;
 uniform float focus;
 float distanceAt(vec2 p){return 9./(150.-149.94*texture2D(zBuffer,p).r);}
 void main(){
 float z=distanceAt(v);
 float blur=smoothstep(1.25,6.,z-focus);
 vec3 src=texture2D(paint,v).rgb;
 vec3 bloom=vec3(0.);
 vec3 soft=src;
 float ao=0.;
 vec2 dp=pix*1.6;
 vec2 dir=vec2(1.,0.);
 for(int i=0;i<10;i++){
  dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
  vec2 off=dp*dir*sqrt(float(i)+.4);
  vec3 s=texture2D(paint,v+off*(.3+.64*blur)).rgb;
  soft+=s;
  float dz=z-distanceAt(v+off*2.);
  ao+=smoothstep(.02,.12,dz)*(1.-smoothstep(.14,.61,dz));
  vec3 light=texture2D(paint,v+off*2.6).rgb;
  bloom+=clamp(light-vec3(1.1),vec3(0.),vec3(4.));
 }
 vec3 c=mix(src,soft/11.,blur*.97);
 c*=1.-.048*ao;
 c+=.006*bloom;
 c=mix(vec3(dot(c,vec3(.23,.68,.09))),c,1.1);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))));
 gl_FragColor.rgb=clamp((gl_FragColor.rgb-.42)*1.048+.42+(.5-grain)*.018,0.,1.);
 }`})
 let post=new T.Scene,cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 post.add(new T.Mesh(new T.PlaneGeometry(2,2),material))
 return focus=>{
 let {width:w,height:h}=renderer.domElement
 if(w!==target.width||h!==target.height){target.setSize(w,h);let k=renderer.getPixelRatio()/Math.min(1.5,devicePixelRatio);uniforms.pix.value.set(k/w,k/h)}
 uniforms.focus.value=focus
 renderer.setRenderTarget(target);renderer.render(scene,camera)
 renderer.setRenderTarget(null);renderer.render(post,cam)
 }
}
