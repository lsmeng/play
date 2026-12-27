import * as T from './three.module.js'
export async function optics(){
 let gpu=false,renderer
 if(!location.search.includes('gl=1')&&navigator.gpu)try{
 let mod=await /*again*/__again(()=>import('./three.webgpu.js')/*again*/)
 renderer=new mod.WebGPURenderer({antialias:true});await renderer.init();gpu=true
 }catch(e){console.warn('Using GL',e)}
 renderer??=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
 document.body.prepend(renderer.domElement)
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.34
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 let rt,post,cam,uniforms
 if(!gpu){
 rt=new T.WebGLRenderTarget(4,4,{samples:2,depthTexture:new T.DepthTexture(4,4),type:T.HalfFloatType})
 post=new T.Scene();cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 uniforms={col:{value:rt.texture},dep:{value:rt.depthTexture},focus:{value:6},px:{value:new T.Vector2()},amount:{value:1}}
 post.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`
 uniform sampler2D col,dep;
 uniform float focus,amount;
 uniform vec2 px;
 varying vec2 v;
 void main(){
 float d=12./(120.-texture2D(dep,v).r*119.9);
 float coc=clamp((abs(d-focus)-.65)/max(1.,d)*amount,0.,13.);
 vec3 rgb=texture2D(col,v).rgb;
 if(coc>.5){
 vec2 delta=vec2(1.,0.);float count=1.;
 for(int i=1;i<=22;i++){
 delta=mat2(-.737,.676,-.676,-.737)*delta;
 vec3 t=texture2D(col,v+delta*sqrt(float(i)/22.)*coc*px).rgb;
 float w=1.+min(1.5,max(t.r,t.g)*.15);rgb+=t*w;count+=w;
 }
 rgb/=count;
 }
 vec2 xy=v-.5;rgb*=1.03-dot(xy,xy)*.83;
 gl_FragColor=vec4(rgb,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`})))
 }
 let quality=1
 return {renderer,resize(q){
 quality=q;let old=Math.min(q===2?1.45:q===1?1:.74,devicePixelRatio),ratio=q/*ps+*/||self.__ps/*ps-*/?crisp.ratio(old):old
 renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight)
 let w=renderer.domElement.width,h=renderer.domElement.height
 if(rt){rt.samples=q===2/*ps+*/||self.__ps&&__ps.aa/*ps-*/||q===1&&!crisp.touch?4:0;rt.setSize(w,h);uniforms.px.value.set(ratio/old/w,ratio/old/h)}
 },draw(scene,camera,amount,focus){
 if(!rt||!quality)return renderer.render(scene,camera)
 uniforms.amount.value=amount;uniforms.focus.value=focus
 renderer.setRenderTarget(rt);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(post,cam)
 }}
}
