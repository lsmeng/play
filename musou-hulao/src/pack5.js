// Reader for build_v5/common/pack5.py: one gzipped file, many BufferGeometries.
import { THREE, bytes } from './lib.js'
const KIND = { f4: Float32Array, i1: Int8Array, u1: Uint8Array, u2: Uint16Array, u4: Uint32Array }
export async function unpack(url) {
  const r = await fetch(url)
  if (!r.ok) throw new Error(url + ' ' + r.status)
  let buf = await r.arrayBuffer()
  bytes.n += buf.byteLength
  const m = new Uint8Array(buf, 0, 2)
  if (m[0] === 31 && m[1] === 139)
    buf = await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const n = new DataView(buf).getUint32(0, true),
    head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))),
    base = 4 + n,
    out = { meta: head.meta }
  for (const [name, d] of Object.entries(head.meshes)) {
    const g = new THREE.BufferGeometry()
    for (const [k, a] of Object.entries(d.attrs)) {
      const v = new KIND[a.t](buf, base + a.o, d.n * a.s)
      g.setAttribute(k, new THREE.BufferAttribute(v, a.s, a.n))
    }
    g.setIndex(new THREE.BufferAttribute(new KIND[d.i.t](buf, base + d.i.o, d.ni), 1))
    g.boundingBox = new THREE.Box3(new THREE.Vector3(...d.lo), new THREE.Vector3(...d.hi))
    g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere())
    out[name] = g
  }
  return out
}
