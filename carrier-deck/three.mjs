export const gpu=!!navigator.gpu&&!new URLSearchParams(location.search).has('gl')/*again+*/&&new URLSearchParams(location.search).has('gpu')/*again-*/&&!!(await navigator.gpu.requestAdapter().catch(()=>null))
export const T=await /*again*/__again(()=>import(gpu?'./three.webgpu.js':'./three.module.js')/*again*/)
