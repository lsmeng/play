import * as T from './three.core.js'
export function film(r,water,scene,cam){
 const size=new T.Vector2(),post=new T.Scene(),quad=new T.OrthographicCamera(-1,1,1,-1,0,1)
 let mirror=new T.WebGLRenderTarget(crisp.touch?576:1152,crisp.touch?324:648,{type:T.HalfFloatType}),mc=new T.PerspectiveCamera(),rt=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:crisp.touch?2:4})
 const mat=water.material
 mat.onBeforeCompile=sh=>{
 sh.uniforms.ref={value:mirror.texture};sh.uniforms.res={value:size}
 sh.fragmentShader='uniform sampler2D ref;uniform vec2 res;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
 vec2 v=gl_FragCoord.xy/res;
 vec2 rip=(texture2D(map,vMapUv).rg-vec2(.17,.31))*vec2(.022,.12);
 vec3 refl=texture2D(ref,vec2(1.-v.x,v.y)+rip).rgb;
 outgoingLight=outgoingLight*vec3(.24,.38,.46)+refl*vec3(.60,.65,.69);
 #include <opaque_fragment>`)
 }
 let fx=new T.ShaderMaterial({uniforms:{image:{value:rt.texture},res:{value:size}},vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 st;uniform sampler2D image;uniform vec2 res;
 void main(){
 vec3 c=texture2D(image,st).rgb;
 vec3 bloom=vec3(0.);
 for(int i=0;i<16;i++){
 float a=float(i)*2.4;
 vec2 v=vec2(cos(a),sin(a))*float(i)*.00087*vec2(res.y/res.x,1.);
 vec3 blur=texture2D(image,st+v).rgb;
 bloom+=min(vec3(6.),max(vec3(0.),blur-.87));
 }
 c+=bloom*.046;
 vec2 d=st-.5;c*=1.05-.85*dot(d,d);
 c=c*vec3(1.02,.99,1.0)+vec3(.004,.012,.026);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(fract(sin(dot(st*res,vec2(24.312,13.43)))*8414.72)-.5)*.027;
 }`})
 post.add(new T.Mesh(new T.PlaneGeometry(2,2),fx))
 return (frame,target)=>{
 r.getDrawingBufferSize(size);rt.setSize(size.x,size.y)
 if(water.material===mat&&(frame%5===1||frame<10)){
 mc.copy(cam);mc.position.y*=-1;mc.up.y=-1;mc.lookAt(target.x,-target.y,target.z)
 water.visible=false;r.setRenderTarget(mirror);r.render(scene,mc);water.visible=true
 }
 r.setRenderTarget(rt);r.render(scene,cam);r.setRenderTarget(null);r.render(post,quad)
 }
}
