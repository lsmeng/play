export const gpu=!!navigator.gpu&&!new URLSearchParams(location.search).has('gl')&&!!(await navigator.gpu.requestAdapter().catch(()=>null))
export const T=await import(gpu?'./three.webgpu.js':'./three.module.js')
