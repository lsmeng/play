async function t(n,r,a){const s=await r(a+"chars/zhao.glb"),e=(n.h||1.7)/1.66;return{scene:s.scene,k:e,tint:n.col?.[0],parser:{json:{extras:s.parser.json.extras||{}}}}}export{t as mannequin};
