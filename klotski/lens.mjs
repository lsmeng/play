import * as T from 'three'
export function lens(renderer,camera,scene){
 let target=new T.WebGLRenderTarget(1,1,{samples:4,type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1)})
 target.texture.generateMipmaps=true;target.texture.minFilter=T.LinearMipmapLinearFilter
 let uniforms={t:{value:target.texture},depth:{value:target.depthTexture},pixel:{value:new T.Vector2()},inv:{value:new T.Matrix4()},mode:{value:0},focal:{value:0}}
 let mat=new T.ShaderMaterial({uniforms,depthWrite:false,depthTest:false,vertexShader:`
 varying vec2 st;
 void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`uniform sampler2D t,depth;
 uniform vec2 pixel;
 uniform mat4 inv;
 uniform float mode,focal;
 varying vec2 st;
 void main(){
  float z=texture2D(depth,st).x;
  vec4 world=inv*vec4(st*2.-1.,z*2.-1.,1.);
  vec3 p=world.xyz/world.w;
  float edge=smoothstep(2.4,5.,length(p.xy*.9));
  float k=mode>1.5?1.-smoothstep(1.38,1.75,p.z):mode>.5?min(1.,max(0.,abs(1./world.w-focal)-.9)*.39):edge*.36;
  float radius=k*(mode>1.5?14.:8.)/(pixel.y*1080.);
  vec3 col=textureLod(t,st,0.).rgb;
  if(radius>.65){
   float mip=max(0.,log2(radius)-.68);
   vec2 r=pixel*radius*.44;
   vec3 blur=textureLod(t,st,mip).rgb*4.;
   for(int j=0;j<8;j++){
    float a=float(j)*.785398;
    blur+=textureLod(t,st+r*vec2(cos(a),sin(a)),mip).rgb;
   }
   col=mix(col,blur/12.,smoothstep(.65,2.,radius));
  }
  float shade=1.-.41*edge;
  if(mode>1.5)shade*=1.-k*.72;
  float v=dot(st-.5,st-.5);
  col*=shade*(1.04-v*1.41);
  col=mix(col,vec3(.022,.036,.039),.022);
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb+=.017*(fract(sin(dot(st,vec2(76.113,53.17)))*48191.96)-.5);
 }`})
 let quad=new T.Mesh(new T.PlaneGeometry(2,2),mat);quad.frustumCulled=false
 let ortho=new T.OrthographicCamera(-1,1,1,-1)
 return A=>{
  let {width,height}=renderer.domElement
  if(width!==target.width||height!==target.height){target.setSize(width,height);uniforms.pixel.value.set(1/width,1/height)}
  uniforms.inv.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
  uniforms.mode.value=A.mode==='inspect'?2:A.mode==='home'?1:0
  uniforms.focal.value=camera.position.length()-.24
  renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null)
  renderer.render(quad,ortho)
 }
}
