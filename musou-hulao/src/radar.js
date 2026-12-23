// Painted terrain on a bronze mirror. The tactical layer uses companies,
// aggregated in world coordinates. Composite the dial at the HUD cadence.
let plate,
  province = -1,
  last = -1
const tau = 2 * Math.PI
function survey(id) {
  const b = document.createElement('canvas')
  b.width = b.height = 500
  const c = b.getContext('2d')
  c.translate(250, 123)
  let seed = 505
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  c.fillStyle = '#34251b'
  c.fillRect(-250, -123, 500, 500)
  const wet = id === 2 || id === 3
  for (const s of [-1, 1]) {
    c.save()
    c.scale(s, 1)
    for (let n = 0; n < 6; n++) {
      c.beginPath()
      for (let j = -15; j < 46; j++) {
        const x = 72 + 4 * Math.sin(j * 0.47) + rand() * 6 + n * 7
        c.lineTo(x, j * 9)
      }
      c.lineTo(250, 402)
      c.lineTo(250, -144)
      c.strokeStyle = '#b0935b69'
      c.stroke()
      c.fillStyle = wet ? '#214046' : '#191710'
      c.fill()
    }
    if (!wet)
      for (let j = 0; j < 122; j++) {
        const x = 86 + rand() * 110,
          y = rand() * 420 - 70,
          h = rand() * 13 + 4
        c.beginPath()
        c.moveTo(x - h, y)
        c.lineTo(x - h * 0.54, y - h * 0.34)
        c.lineTo(x, y - h)
        c.lineTo(x + h * 0.36, y - h * 0.43)
        c.lineTo(x + h * 0.74, y)
        c.fillStyle = id === 4 ? '#425039' : '#66523a'
        c.fill()
        c.strokeStyle = '#caae6a66'
        c.stroke()
      }
    c.restore()
  }
  if (wet) {
    c.fillStyle = '#24444b'
    c.fillRect(-107, -90, 214, 113)
    for (let j = 0; j < 98; j++) {
      c.fillStyle = '#94cbc82e'
      c.fillRect(rand() * 228 - 114, rand() * 94 - 76, rand() * 15, 1)
    }
  }
  const path = [
    0,
    [-0, -17, 11, -9, 19, -18, -22, 15, -10, 9][id] * 1.7,
    [0, 10, -9, -23, 4, 19, 16, -19, 20, -16][id] * 1.7,
    0,
  ]
  for (const w of [12, 9]) {
    c.beginPath()
    c.moveTo(0, 229)
    c.bezierCurveTo(0, 151, path[1], 162, path[1], 131)
    c.bezierCurveTo(path[1], 100, path[2], 100, path[2], 71)
    c.quadraticCurveTo(path[2], 50, 0, 20)
    c.lineWidth = w
    c.strokeStyle = w === 12 ? '#b39557a1' : '#73563b'
    c.stroke()
  }
  c.fillStyle = '#bca270'
  if (id === 0 || id === 3) {
    c.fillRect(-90, 13, 180, 6)
    for (let i = -2; i <= 2; i++) c.fillRect(i * 34 - 6, 10, 12, 13)
  }
  if (id === 2)
    for (let i = -3; i <= 3; i++) {
      c.beginPath()
      c.ellipse(i * 22, 10 + 6 * Math.sin(i), 10, 3, -0.37, 0, tau)
      c.fill()
    }
  if (id === 5 || id === 1)
    for (const s of [-1, 1])
      for (let j = 0; j < 9; j++) {
        const x = s * (58 + rand() * 12),
          y = 24 + 19 * j
        c.beginPath()
        c.moveTo(x - 6, y)
        c.lineTo(x, y - 10)
        c.lineTo(x + 6, y)
        c.fill()
      }
  for (let i = 0; i < 7900; i++) {
    c.fillStyle = i % 2 ? '#fbedaf14' : '#1009001c'
    c.fillRect(rand() * 370 - 185, rand() * 400 - 80, 1 + rand() * 2, 2)
  }
  return b
}
const density = new Uint16Array(16 * 20 * 2)
export function radar(g) {
  const canvas = document.getElementById('radar')
  if (canvas === last && g.time - canvas.t < 0.066 && g.time >= canvas.t) return
  last = canvas
  canvas.t = g.time
  const c = canvas.getContext('2d'),
    p = g.p
  if (province !== g.map) {
    plate = survey(g.map)
    province = g.map
  }
  c.save()
  c.scale(canvas.width / 210, canvas.width / 210)
  c.translate(105, 105)
  c.rotate(-p.yaw)
  const k = 1.7,
    cx = p.x * 0.65,
    cz = Math.min(89, Math.max(43, p.z))
  c.save()
  c.translate(-cx * k, -cz * k)
  c.drawImage(plate, -250, -123)
  density.fill(0)
  for (const m of g.men)
    if (m.hp > 0) {
      const x = Math.floor(m.x / 7) + 8,
        z = Math.floor(m.z / 7)
      if (x >= 0 && x < 16 && z >= 0 && z < 20) density[(m.side ? 320 : 0) + 16 * z + x]++
    }
  // Contiguous, feathered ranks with a few pennants in each front.
  for (let i = 0; i < density.length; i++)
    if (density[i]) {
      const n = Math.min(1, Math.sqrt(density[i] / 11)),
        side = i >= 320
      const x = ((i % 16) - 7.5) * 7 * k + Math.sin(i * 43) * 3,
        y = (Math.floor((i % 320) / 16) + 0.5) * 7 * k + Math.cos(i * 47) * 3
      c.fillStyle = side ? '#40d9c7' : '#b9321e'
      c.globalAlpha = 0.08 + n * 0.138
      c.beginPath()
      c.ellipse(x, y, 3 + n * 4, 2 + n * 3, Math.sin(i * 7) * 0.53, 0, tau)
      c.fill()
    }
  for (let i = 0; i < density.length; i++)
    if (density[i] >= 3 && i % 3 === 1 && ((i >> 4) % 3 === 0 || density[i + 16] === 0)) {
      const x = ((i % 16) - 7.5) * 7 * k,
        y = (Math.floor((i % 320) / 16) + 0.5) * 7 * k
      c.globalAlpha = 0.86
      c.fillStyle = i >= 320 ? '#89ffef' : '#f78d5f'
      c.beginPath()
      c.moveTo(x - 4, y - 3)
      c.lineTo(x, y + 1)
      c.lineTo(x + 5, y - 2)
      c.lineTo(x, y + 4)
      c.fill()
    }
  c.globalAlpha = 1
  for (const q of g.props)
    if (q.hp) {
      c.fillStyle = '#120c07'
      c.fillRect((q.x - q.w) * k, q.z * k - 1.5, q.w * 2 * k, 3)
    }
  const pin = (m, color, r) => {
    c.save()
    c.translate(m.x * k, m.z * k)
    c.rotate(p.yaw)
    c.lineWidth = 1.9
    c.strokeStyle = '#220e06'
    c.fillStyle = color
    c.beginPath()
    c.moveTo(0, -r)
    c.lineTo(r * 0.82, 0)
    c.lineTo(0, r)
    c.lineTo(-r * 0.82, 0)
    c.closePath()
    c.fill()
    c.stroke()
    if (r > 7) {
      c.fillStyle = '#472518'
      c.fillRect(-2, -2, 4, 4)
    }
    c.restore()
  }
  if (g.campaign && !g.boss.live)
    for (const row of g.lines) {
      if (row.broken) continue
      c.fillStyle = ['#d7ad68', '#ff6a40', '#e9dfb7'][row.type]
      c.fillRect(row.x * k - 10, row.z * k - 2, 20, 4)
    }
  if (g.command?.left > 0) pin(g.command.dest, '#40d9c7', 8)
  if (g.posts[0]?.riders) for (const r of g.posts[0].riders) if (r.hp) pin(r, '#ff582e', 8)
  if (g.posts[0]?.lamps)
    g.posts[0].lamps.forEach((q, j) =>
      pin(q, q.lit ? '#75fff5' : j === g.posts[0].lit ? '#ffbb32' : '#f3ebd0', j === g.posts[0].lit ? 13 : 5),
    )
  if (!g.rush && !g.posts[0]?.hide)
    for (const f of g.posts)
      if (f.kind !== 'chase' || !f.taken)
        pin(
          f,
          f.taken ? '#6bf5e7' : f === g.posts[g.phase] ? '#ffe39b' : '#b09262',
          f === g.posts[g.phase] ? 10 : 5,
        )
  if (g.turn?.anchor && !g.turn.done) pin(g.turn.anchor, '#ffa944', 9)
  pin(g.boss, '#ff7651', g.phase === 2 ? 10 : 6)
  c.translate(p.x * k, p.z * k)
  c.rotate(-p.facing)
  c.fillStyle = '#fffbed'
  c.strokeStyle = '#110b08'
  c.lineWidth = 2
  c.beginPath()
  c.moveTo(0, -13)
  c.lineTo(8, 8)
  c.lineTo(0, 4)
  c.lineTo(-8, 8)
  c.closePath()
  c.fill()
  c.stroke()
  c.restore()
  c.fillStyle = '#ffe8b1'
  c.beginPath()
  c.moveTo(-6, -101)
  c.lineTo(0, -89)
  c.lineTo(6, -101)
  c.fill()
  for (let i = 0; i < 32; i++) {
    c.rotate(tau / 32)
    c.fillStyle = i % 4 ? '#cab07a91' : '#f8db93'
    c.fillRect(-0.8, -102, 1.6, i % 4 ? 3 : 6)
  }
  c.restore()
}
