import * as T from './vendor/three.webgpu.js'
// Draw rigid subassemblies once per material. Moving joints stay independent.
export function rigid(parent){
 const batches=new Map()
 for(let obj of parent.children.slice()){
  if(!obj.isMesh||obj.material.transparent)continue
  if(!batches.has(obj.material))batches.set(obj.material,[])
  batches.get(obj.material).push(obj)
 }
 for(let [mat,group] of batches){
  if(group.length<2)continue
  let hasUV=group.every(o=>o.geometry.attributes.uv)
  let pos=[],norm=[],uv=[],index=[]
  for(let o of group){
   o.updateMatrix()
   let geo=o.geometry
   geo.applyMatrix4(o.matrix)
   let base=pos.length/3
   for(let a of geo.attributes.position.array)pos.push(a)
   for(let a of geo.attributes.normal.array)norm.push(a)
   if(hasUV)for(let a of geo.attributes.uv.array)uv.push(a)
   if(geo.index)for(let j of geo.index.array)index.push(j+base)
   else for(let j=0;j<geo.attributes.position.count;j++)index.push(j+base)
   parent.remove(o);geo.dispose()
  }
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
  if(hasUV)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index);parent.add(new T.Mesh(g,mat))
 }
}
