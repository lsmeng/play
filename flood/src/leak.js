// Where did the water get in? Walk upstream from the homes along the current
// to the river, then name the highest sill on the way: that is the gap to shut.
import { W, H, N } from './maps.js'
export function leak(s) {
  const { w, b, qx, qy } = s
  if (w[s.town] < 0.06) return null
  const cost = new Float32Array(N).fill(Infinity),
    from = new Int32Array(N).fill(-1),
    done = new Uint8Array(N),
    open = [s.town],
    river = (i) => w[i] > 0.45 && Math.abs(((i / W) | 0) - s.m.river(i % W)) < 3.6
  cost[s.town] = 0
  let end = -1
  while (open.length) {
    let k = 0
    for (let j = 1; j < open.length; j++) if (cost[open[j]] < cost[open[k]]) k = j
    const i = open.splice(k, 1)[0]
    if (done[i]) continue
    done[i] = 1
    if (river(i)) {
      end = i
      break
    }
    const x = i % W
    for (const [n, q] of [
      [i - 1, x > 0 ? qx[i - 1] : 0],
      [i + 1, x < W - 1 ? -qx[i] : 0],
      [i - W, i >= W ? qy[i - W] : 0],
      [i + W, i < N - W ? -qy[i] : 0],
    ]) {
      if (n < 0 || n >= N || (n === i - 1 && !x) || (n === i + 1 && x === W - 1) || done[n] || w[n] < 0.03) continue
      const c = cost[i] + 0.4 + 0.05 / (Math.max(0, q) + 0.004)
      if (c < cost[n]) {
        cost[n] = c
        from[n] = i
        open.push(n)
      }
    }
  }
  if (end < 0) return null
  const path = [end]
  while (path[path.length - 1] !== s.town) path.push(from[path[path.length - 1]])
  // Stay off the homes themselves, where nothing can be built.
  let k = -1
  for (let j = 0; j < path.length - 3; j++)
    if (!river(path[j]) && Math.abs(((path[j] / W) | 0) - s.m.river(path[j] % W)) > 2.4 && (k < 0 || b[path[j]] > b[path[k]] + 0.02)) k = j
  if (k < 0) k = Math.max(0, path.length - 4)
  // Shut it square to the way the water runs there.
  const at = path[k],
    p = path[Math.max(0, k - 2)],
    n = path[Math.min(path.length - 1, k + 2)],
    along = Math.abs((n % W) - (p % W)) > Math.abs(((n / W) | 0) - ((p / W) | 0)),
    across = along ? W : 1,
    top = b[at] + w[at] + 0.25,
    line = [at]
  for (const side of [-across, across])
    for (let m = 1; m <= 7; m++) {
      const i = at + side * m
      if (i < 0 || i >= N || Math.abs((i % W) - (at % W)) > 7) break
      if (b[i] > top || river(i)) break
      line.push(i)
    }
  return { at, path, line: line.sort((a, c) => a - c) }
}
